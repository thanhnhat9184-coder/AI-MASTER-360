/**
 * AI MASTER 360 - Real Hybrid Resource Storage Engine
 * 1. Validates file extensions & size strictly before accepting uploads.
 * 2. Uploads real binaries to Supabase Storage ('learning-resources' bucket) with real XHR progress
 *    when Supabase is configured & user is signed in.
 * 3. Persists real File Blobs in browser IndexedDB ('AI_MASTER_360_FILES_DB') for offline/local
 *    reliability & instant preview (PDF, Image, Video, Audio, sandboxed HTML, TXT/CSV/JSON).
 * 4. Honestly reports cloud vs local storage status and monitors storage quota (>= 80% warning).
 */
import { ALLOWED_RESOURCE_EXTENSIONS } from '../data/resourceTaxonomy.js';
import { supabaseService } from './supabaseClient.js';

const DB_NAME = 'AI_MASTER_360_FILES_DB';
const DB_VERSION = 1;
const STORE_NAME = 'files';
const BUCKET_NAME = 'learning-resources';
const MAX_FILE_BYTES = 50 * 1024 * 1024; // 50 MB limit (Supabase Free Tier safe cap)

function openDb() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('Trình duyệt không hỗ trợ IndexedDB để lưu tệp cục bộ.'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('Không thể mở kho lưu trữ tệp cục bộ.'));
  });
}

export function formatFileSize(bytes) {
  const n = Number(bytes || 0);
  if (n <= 0) return '0 B';
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(2)} MB`;
}

export function getFileExtension(filename = '') {
  const parts = String(filename).toLowerCase().split('.');
  return parts.length > 1 ? parts.pop().trim() : '';
}

export function validateResourceFile(file) {
  if (!file) return { ok: false, error: 'Không có tệp hợp lệ.' };
  const ext = getFileExtension(file.name);
  if (!ALLOWED_RESOURCE_EXTENSIONS.includes(ext)) {
    return {
      ok: false,
      ext,
      error: `Định dạng ".${ext || 'không xác định'}" không được hỗ trợ. Chỉ chấp nhận: ${ALLOWED_RESOURCE_EXTENSIONS.map((x) => x.toUpperCase()).join(', ')}.`
    };
  }
  if (file.size > MAX_FILE_BYTES) {
    return {
      ok: false,
      ext,
      error: `Tệp "${file.name}" (${formatFileSize(file.size)}) vượt quá giới hạn 50 MB. Với tệp lớn hơn, vui lòng tải lên Google Drive và dán đường dẫn chia sẻ.`
    };
  }
  return { ok: true, ext };
}

async function saveBlobToIdb(record) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(record);
    tx.oncomplete = () => resolve(record);
    tx.onerror = () => reject(tx.error || new Error('Lỗi ghi tệp vào IndexedDB.'));
  });
}

async function readBlobFromIdb(id) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const req = tx.objectStore(STORE_NAME).get(id);
    req.onsuccess = () => resolve(req.result || null);
    req.onerror = () => reject(req.error || new Error('Lỗi đọc tệp từ IndexedDB.'));
  });
}

async function deleteBlobFromIdb(id) {
  const db = await openDb();
  return new Promise((resolve) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(id);
    tx.oncomplete = () => resolve(true);
    tx.onerror = () => resolve(false);
  });
}

function uploadBlobToSupabaseStorage(file, objectPath, onProgress) {
  return new Promise((resolve, reject) => {
    const { url, anonKey, enabled } = supabaseService.getConfig();
    const session = supabaseService.getSession();
    if (!enabled || !session?.access_token) {
      reject(new Error('NOT_CONFIGURED'));
      return;
    }

    const xhr = new XMLHttpRequest();
    xhr.open('POST', `${url}/storage/v1/object/${BUCKET_NAME}/${objectPath}`, true);
    xhr.setRequestHeader('apikey', anonKey);
    xhr.setRequestHeader('Authorization', `Bearer ${session.access_token}`);
    xhr.setRequestHeader('x-upsert', 'true');
    if (file.type) xhr.setRequestHeader('Content-Type', file.type);

    xhr.upload.onprogress = (ev) => {
      if (ev.lengthComputable && typeof onProgress === 'function') {
        const pct = Math.min(99, Math.round((ev.loaded / ev.total) * 100));
        onProgress(pct);
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        if (typeof onProgress === 'function') onProgress(100);
        const publicUrl = `${url}/storage/v1/object/public/${BUCKET_NAME}/${objectPath}`;
        resolve({ publicUrl, objectPath });
      } else {
        let msg = `Supabase Storage HTTP ${xhr.status}`;
        try {
          const parsed = JSON.parse(xhr.responseText);
          msg = parsed?.message || parsed?.error || msg;
        } catch { /* ignore */ }
        reject(new Error(msg));
      }
    };

    xhr.onerror = () => reject(new Error('Lỗi kết nối mạng khi tải tệp lên Supabase Storage.'));
    xhr.ontimeout = () => reject(new Error('Quá thời gian chờ tải tệp lên Supabase Storage.'));
    xhr.timeout = 60000;
    xhr.send(file);
  });
}

export const resourceStorage = {
  BUCKET_NAME,
  MAX_FILE_BYTES,

  validateFile: validateResourceFile,
  formatFileSize,
  getFileExtension,

  /**
   * Uploads a validated file:
   * - Tries Supabase Storage first when configured & signed in (real XHR progress).
   * - Always stores real Blob in IndexedDB so local preview & reload persistence work reliably.
   * - Returns honest metadata indicating storage: 'supabase' | 'indexeddb' + cloudWarning if bucket missing.
   */
  async storeFile(file, onProgress) {
    const check = validateResourceFile(file);
    if (!check.ok) throw new Error(check.error);

    const id = `file-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const objectPath = `uploads/${Date.now()}-${safeName}`;
    const ext = check.ext;
    const mime = file.type || 'application/octet-stream';

    if (typeof onProgress === 'function') onProgress(12);

    // Always persist real binary locally in IndexedDB first (fails honestly if quota exceeded!)
    await saveBlobToIdb({
      id,
      name: file.name,
      ext,
      mime,
      size: file.size,
      blob: file,
      savedAt: new Date().toISOString()
    });

    if (typeof onProgress === 'function') onProgress(45);

    // Attempt real Supabase Storage upload if connected & authenticated
    let storage = 'indexeddb';
    let publicUrl = '';
    let cloudWarning = '';

    if (supabaseService.isConfigured() && supabaseService.getSession()?.access_token) {
      try {
        const up = await uploadBlobToSupabaseStorage(file, objectPath, (p) => {
          if (typeof onProgress === 'function') onProgress(Math.max(45, p));
        });
        storage = 'supabase';
        publicUrl = up.publicUrl;
      } catch (err) {
        cloudWarning = `Tệp đã lưu thực tế vào IndexedDB trên máy này, nhưng chưa đẩy lên Supabase Storage (${err.message}). Hãy tạo Storage Bucket công khai tên "${BUCKET_NAME}" trên Supabase hoặc dùng đường dẫn Google Drive để chia sẻ đa thiết bị.`;
      }
    }

    if (typeof onProgress === 'function') onProgress(100);

    return {
      id,
      name: file.name,
      ext,
      mime,
      size: file.size,
      sizeLabel: formatFileSize(file.size),
      storage,
      objectPath: storage === 'supabase' ? objectPath : '',
      publicUrl,
      cloudWarning,
      uploadedAt: new Date().toISOString()
    };
  },

  /**
   * Resolves a real Blob + ObjectURL for previewing or downloading a stored file.
   */
  async loadFileBlob(fileMeta) {
    if (!fileMeta) return null;
    if (fileMeta.id) {
      try {
        const rec = await readBlobFromIdb(fileMeta.id);
        if (rec?.blob) {
          return { blob: rec.blob, objectUrl: URL.createObjectURL(rec.blob), source: 'indexeddb' };
        }
      } catch { /* fall through to cloud URL */ }
    }
    if (fileMeta.publicUrl && /^https?:\/\//i.test(fileMeta.publicUrl)) {
      const res = await fetch(fileMeta.publicUrl);
      if (!res.ok) throw new Error(`Không thể tải tệp từ đám mây (HTTP ${res.status}).`);
      const blob = await res.blob();
      return { blob, objectUrl: URL.createObjectURL(blob), source: 'supabase' };
    }
    return null;
  },

  async removeFile(fileMeta) {
    if (!fileMeta) return;
    if (fileMeta.id) await deleteBlobFromIdb(fileMeta.id);
    if (fileMeta.storage === 'supabase' && fileMeta.objectPath && supabaseService.isConfigured() && supabaseService.getSession()?.access_token) {
      try {
        const { url, anonKey } = supabaseService.getConfig();
        const session = supabaseService.getSession();
        await fetch(`${url}/storage/v1/object/${BUCKET_NAME}/${fileMeta.objectPath}`, {
          method: 'DELETE',
          headers: { apikey: anonKey, Authorization: `Bearer ${session.access_token}` }
        });
      } catch { /* ignore remote delete errors */ }
    }
  },

  async getQuotaStatus() {
    let idbCount = 0;
    let idbBytes = 0;
    try {
      const db = await openDb();
      await new Promise((resolve) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const req = tx.objectStore(STORE_NAME).getAll();
        req.onsuccess = () => {
          const all = req.result || [];
          idbCount = all.length;
          idbBytes = all.reduce((sum, item) => sum + Number(item.size || item.blob?.size || 0), 0);
          resolve();
        };
        req.onerror = () => resolve();
      });
    } catch { /* ignore */ }

    let usageBytes = idbBytes;
    let quotaBytes = 500 * 1024 * 1024;
    try {
      if (navigator.storage?.estimate) {
        const est = await navigator.storage.estimate();
        if (est.usage) usageBytes = Math.max(est.usage, idbBytes);
        if (est.quota) quotaBytes = est.quota;
      }
    } catch { /* ignore */ }

    const percent = quotaBytes > 0 ? Math.min(100, Math.round((usageBytes / quotaBytes) * 100)) : 0;
    return {
      idbCount,
      idbBytes,
      idbLabel: formatFileSize(idbBytes),
      usageBytes,
      quotaBytes,
      usageLabel: formatFileSize(usageBytes),
      quotaLabel: formatFileSize(quotaBytes),
      percent,
      nearLimit: percent >= 80 || idbBytes >= 400 * 1024 * 1024
    };
  }
};
