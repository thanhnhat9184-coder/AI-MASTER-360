/**
 * AI MASTER 360 - Portal Cover Media Helper (External Links, Scannable QR Codes & Multi-Platform Guide Videos)
 * Supports: YouTube (watch/shorts/youtu.be), TikTok (video/short link), Facebook (Videos/Reels/Watch/fb.watch),
 * Google Drive Video, Direct MP4/WebM URLs, AND Uploaded Video Files (Supabase Storage + IndexedDB).
 */
import { renderQRSvg } from './qr.js';
import { escapeHtml, openModal, copyToClipboard, showToast } from './ui.js';
import { iconSvg } from './icons.js';
import { resourceStorage } from '../services/resourceStorage.js';

/**
 * Smart URL cleaner & extractor:
 * - Accepts raw pasted text from Zalo / Facebook / TikTok / Chrome (even with Vietnamese caption before/after the URL)
 * - Auto-extracts the first http(s)://... link or auto-prepends https:// for bare domains (e.g. canva.com/..., drive.google.com/...)
 */
export function extractCleanUrl(raw = '') {
  const s = String(raw || '').trim();
  if (!s) return '';
  const httpMatch = s.match(/https?:\/\/[^\s<>"'`]+/i);
  if (httpMatch) {
    return httpMatch[0].replace(/[),.;!?]+$/, '');
  }
  const bareMatch = s.match(/(?:www\.)?[a-z0-9-]+(?:\.[a-z0-9-]+)+(?:\/[^\s<>"'`]*)?/i);
  if (bareMatch && /\.[a-z]{2,}/i.test(bareMatch[0])) {
    return `https://${bareMatch[0].replace(/[),.;!?]+$/, '')}`;
  }
  return s;
}

/**
 * Wires a 1-click "📋 Dán" button to read the clipboard and fill a link input cleanly,
 * plus enhances normal Ctrl+V pasting when the clipboard contains caption + link text.
 */
export function wirePasteLinkInput(inputEl, pasteBtnEl = null, onAfterPaste = null) {
  if (!inputEl) return;

  // Smart clean ONLY if pasted text contains extra caption around an http(s) URL (never blocks standard Ctrl+V)
  inputEl.addEventListener('paste', (e) => {
    const text = e.clipboardData?.getData('text/plain') || '';
    if (!text) return;
    const cleaned = extractCleanUrl(text);
    if (cleaned && cleaned !== text.trim() && /^https?:\/\//i.test(cleaned)) {
      e.preventDefault();
      inputEl.value = cleaned;
      inputEl.dispatchEvent(new Event('input', { bubbles: true }));
      if (typeof onAfterPaste === 'function') onAfterPaste(cleaned);
      showToast('Đã tự động lọc & dán đường dẫn chuẩn!', 'success', 2400);
    }
  });

  if (!pasteBtnEl) return;
  pasteBtnEl.addEventListener('click', async () => {
    inputEl.focus();
    try {
      if (navigator.clipboard && typeof navigator.clipboard.readText === 'function') {
        const clip = await navigator.clipboard.readText();
        const cleaned = extractCleanUrl(clip);
        if (!cleaned) {
          showToast('Bộ nhớ tạm đang trống. Hãy sao chép link trước rồi bấm Dán (hoặc nhấn Ctrl+V).', 'warning', 3600);
          return;
        }
        inputEl.value = cleaned;
        inputEl.dispatchEvent(new Event('input', { bubbles: true }));
        if (typeof onAfterPaste === 'function') onAfterPaste(cleaned);
        showToast('✓ Đã dán đường dẫn thành công!', 'success', 2400);
        return;
      }
    } catch {
      // Browser blocked Clipboard readText permission — guide user cleanly
    }
    inputEl.select();
    showToast('Trình duyệt chưa cấp quyền đọc clipboard tự động. Nhấn Ctrl+V (hoặc chạm giữ vào ô → chọn Dán).', 'info', 4200);
  });
}

export function getPrimaryExternalLink(item = {}) {
  const candidates = [
    item.websiteUrl,
    item.aiStudioUrl,
    item.driveUrl,
    item.url,
    item.externalUrl,
    item.youtubeUrl,
    item.videoUrl
  ];
  for (const c of candidates) {
    const v = String(c || '').trim();
    if (/^https?:\/\//i.test(v)) return v;
  }
  return '';
}

export function getItemVideoUrl(item = {}) {
  const direct = String(item.youtubeUrl || item.videoUrl || item.videoFileMeta?.publicUrl || '').trim();
  if (/^https?:\/\//i.test(direct)) return direct;
  const fallback = String(item.url || item.websiteUrl || '').trim();
  if (/youtu\.?be|tiktok\.com|fb\.watch|facebook\.com\/(?:.*videos|reel|watch|share\/[vr])|vimeo\.com|\.mp4(\?|$)|\.webm(\?|$)/i.test(fallback)) {
    return fallback;
  }
  return '';
}

export function hasItemGuideVideo(item = {}) {
  return Boolean(getItemVideoUrl(item) || item?.videoFileMeta?.id || item?.videoFileMeta?.publicUrl);
}

export function getItemAudioUrl(item = {}) {
  const direct = String(item.audioUrl || item.audioFileMeta?.publicUrl || '').trim();
  if (/^https?:\/\//i.test(direct)) return direct;
  return '';
}

export function hasItemAudio(item = {}) {
  return Boolean(getItemAudioUrl(item) || item?.audioFileMeta?.id || item?.audioFileMeta?.publicUrl);
}

export function openAudioModal({ title = 'Âm thanh & Nhạc nền', audioUrl = '', audioFileMeta = null, desc = '', loop = false }) {
  const cleanUrl = String(audioUrl || audioFileMeta?.publicUrl || '').trim();
  const isDrive = /drive\.google\.com\/file\/d\/([A-Za-z0-9_-]+)/i.exec(cleanUrl);
  const needsIdb = !cleanUrl && Boolean(audioFileMeta?.id);

  if (!cleanUrl && !needsIdb) {
    showToast('Chưa có tệp hoặc đường dẫn âm thanh hợp lệ.', 'warning');
    return;
  }

  let playerHtml = '';
  if (isDrive) {
    playerHtml = `
      <iframe src="https://drive.google.com/file/d/${escapeHtml(isDrive[1])}/preview" title="${escapeHtml(title)}" style="width:100%;height:120px;border:2px solid var(--border-orange);border-radius:14px;background:#FFF7ED;" allow="autoplay"></iframe>
    `;
  } else if (needsIdb) {
    playerHtml = `
      <div id="portal-idb-audio-wrap" class="card-soft text-center" style="border:2px solid var(--border-orange);padding:18px;">
        Đang tải tệp âm thanh từ bộ nhớ...
      </div>
    `;
  } else {
    playerHtml = `
      <div class="card-soft" style="border:2px solid var(--border-orange);background:#FFF7ED;padding:16px;">
        <audio id="portal-audio-player" controls ${loop ? 'loop' : ''} style="width:100%;">
          <source src="${escapeHtml(cleanUrl)}" />
        </audio>
        <div class="flex items-center justify-between flex-wrap gap-2 mt-2" style="font-size:14px;">
          <label class="flex items-center gap-1" style="cursor:pointer;">
            <input type="checkbox" id="portal-audio-loop" ${loop ? 'checked' : ''} />
            <span>🔁 Lặp lại liên tục (Nhạc nền)</span>
          </label>
          <span class="badge badge-featured">${iconSvg('volume2', 13)} ${escapeHtml(audioFileMeta?.name || 'Âm thanh trực tuyến')}</span>
        </div>
      </div>
    `;
  }

  openModal({
    title: `🔊 Âm thanh – ${title}`,
    size: 'md',
    bodyHtml: `
      ${desc ? `<p class="text-muted mb-2">${escapeHtml(desc)}</p>` : ''}
      ${playerHtml}
      <div class="flex flex-wrap gap-2 justify-end mt-3">
        ${cleanUrl ? `<a href="${escapeHtml(cleanUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">${iconSvg('external', 14)} Mở nguồn gốc</a>` : ''}
        ${cleanUrl ? `<button type="button" class="btn btn-secondary btn-sm" id="portal-aud-copy">${iconSvg('copy', 14)} Sao chép Link</button>` : ''}
      </div>
    `,
    onMount: (root) => {
      root.querySelector('#portal-aud-copy')?.addEventListener('click', () => {
        copyToClipboard(cleanUrl, 'Đã sao chép đường dẫn âm thanh!');
      });
      const audEl = root.querySelector('#portal-audio-player');
      root.querySelector('#portal-audio-loop')?.addEventListener('change', (e) => {
        if (audEl) audEl.loop = e.target.checked;
      });
      if (needsIdb && audioFileMeta) {
        const wrap = root.querySelector('#portal-idb-audio-wrap');
        resourceStorage.loadFileBlob(audioFileMeta).then((loaded) => {
          if (!wrap) return;
          if (!loaded?.objectUrl) {
            wrap.innerHTML = `<div class="notice notice-warning" style="margin:0;">Không tìm thấy tệp âm thanh cục bộ trên thiết bị này. Admin hãy cấu hình Supabase Storage Bucket <code>learning-resources</code> hoặc dán link MP3/Google Drive để nghe trên mọi thiết bị.</div>`;
            return;
          }
          wrap.innerHTML = `
            <audio id="portal-audio-player-idb" controls ${loop ? 'loop' : ''} style="width:100%;" src="${escapeHtml(loaded.objectUrl)}"></audio>
            <div class="text-muted mt-1" style="font-size:13.5px;">✓ Tệp âm thanh: <strong>${escapeHtml(audioFileMeta.name || 'audio')}</strong></div>
          `;
        }).catch((err) => {
          if (wrap) wrap.innerHTML = `<div class="notice notice-warning" style="margin:0;">Lỗi tải âm thanh: ${escapeHtml(err?.message || 'Không xác định')}</div>`;
        });
      }
    }
  });
}

export function getVideoEmbedInfo(rawUrl = '', videoFileMeta = null) {
  // 1. Uploaded video file (Supabase public URL or local IndexedDB Blob)
  if (videoFileMeta && (videoFileMeta.publicUrl || videoFileMeta.id)) {
    if (videoFileMeta.publicUrl && /^https?:\/\//i.test(videoFileMeta.publicUrl)) {
      return {
        type: 'video',
        src: videoFileMeta.publicUrl,
        label: 'Video hướng dẫn tải lên',
        platform: 'upload',
        fileMeta: videoFileMeta
      };
    }
    return {
      type: 'idb-video',
      src: '',
      label: 'Video hướng dẫn tải lên (Cục bộ)',
      platform: 'upload',
      fileMeta: videoFileMeta
    };
  }

  const url = String(rawUrl || '').trim();
  if (!/^https?:\/\//i.test(url)) return null;

  // 2. YouTube (watch?v=, youtu.be/, shorts/, embed/)
  const ytMatch = url.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
  if (ytMatch) {
    const isShort = /youtube\.com\/shorts\//i.test(url);
    return {
      type: 'iframe',
      src: `https://www.youtube.com/embed/${ytMatch[1]}?rel=0`,
      label: isShort ? 'YouTube Shorts' : 'Video YouTube',
      platform: 'youtube',
      portrait: isShort
    };
  }

  // 3. TikTok (full video URL or short link vt.tiktok.com / vm.tiktok.com)
  if (/tiktok\.com/i.test(url)) {
    const ttMatch = url.match(/\/video\/(\d{8,25})/);
    if (ttMatch) {
      return {
        type: 'iframe',
        src: `https://www.tiktok.com/embed/v2/${ttMatch[1]}`,
        label: 'Video TikTok',
        platform: 'tiktok',
        portrait: true,
        note: 'Nếu trình duyệt chặn khung nhúng TikTok, bấm nút "Mở Video trên trang gốc" bên dưới để xem ngay.'
      };
    }
    return {
      type: 'link',
      src: url,
      label: 'Video TikTok',
      platform: 'tiktok',
      note: 'Đường dẫn rút gọn TikTok (vt.tiktok.com) không hỗ trợ nhúng trực tiếp. Bấm nút bên dưới để mở xem ngay trên TikTok (hoặc dán link đầy đủ dạng tiktok.com/@ten/video/... để phát trực tiếp trong web).'
    };
  }

  // 4. Facebook Video / Reels / Watch / fb.watch
  if (/(?:facebook\.com|fb\.watch|fb\.com)/i.test(url)) {
    const isShortShare = /fb\.watch|facebook\.com\/share\//i.test(url);
    const isReel = /facebook\.com\/reel\//i.test(url);
    if (!isShortShare && /facebook\.com\/(?:.*videos|reel|watch)/i.test(url)) {
      return {
        type: 'iframe',
        src: `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(url)}&show_text=false&t=0`,
        label: isReel ? 'Facebook Reels' : 'Video Facebook',
        platform: 'facebook',
        portrait: isReel,
        note: 'Nếu video Facebook đặt chế độ riêng tư hoặc bị trình duyệt chặn nhúng, bấm nút "Mở Video trên trang gốc" bên dưới để xem ngay.'
      };
    }
    return {
      type: 'link',
      src: url,
      label: 'Video Facebook',
      platform: 'facebook',
      note: 'Đường dẫn chia sẻ Facebook — bấm nút bên dưới để mở xem trực tiếp trên Facebook.'
    };
  }

  // 5. Google Drive file preview
  const gdMatch = url.match(/drive\.google\.com\/file\/d\/([A-Za-z0-9_-]+)/);
  if (gdMatch) {
    return {
      type: 'iframe',
      src: `https://drive.google.com/file/d/${gdMatch[1]}/preview`,
      label: 'Google Drive Video',
      platform: 'drive',
      portrait: false
    };
  }

  // 6. Direct MP4 / WebM / MOV / OGG video
  if (/\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(url)) {
    return { type: 'video', src: url, label: 'Video trực tiếp', platform: 'direct' };
  }

  return { type: 'link', src: url, label: 'Video hướng dẫn ngoài', platform: 'other' };
}

export function buildQrVisualHtml(url = '', qrImageUrl = '', size = 220) {
  const customImg = String(qrImageUrl || '').trim();
  if (customImg) {
    return `<img src="${escapeHtml(customImg)}" alt="Mã QR" style="width:${size}px;max-width:100%;height:auto;border-radius:12px;border:2px solid var(--border-orange);background:#FFFFFF;padding:6px;display:block;margin:0 auto;" />`;
  }
  const cleanUrl = String(url || '').trim();
  if (!cleanUrl) {
    return `<div class="notice notice-info" style="margin:0;">Chưa gắn đường dẫn ngoài cho mục này.</div>`;
  }
  try {
    return `<div style="display:inline-block;padding:10px;background:#FFFFFF;border:2px solid var(--border-orange);border-radius:14px;">${renderQRSvg(cleanUrl, '#1F1610', '#FFFFFF', size)}</div>`;
  } catch {
    const trimmed = cleanUrl.split('?')[0];
    try {
      return `
        <div style="display:inline-block;padding:10px;background:#FFFFFF;border:2px solid var(--border-orange);border-radius:14px;">${renderQRSvg(trimmed, '#1F1610', '#FFFFFF', size)}</div>
        <div class="text-muted mt-1" style="font-size:13.5px;">Mã QR tự rút gọn bỏ tham số phụ để quét nhanh hơn.</div>
      `;
    } catch {
      return `
        <div class="notice notice-warning" style="margin:0;text-align:left;">
          Đường dẫn hơi dài (>130 ký tự) để tự tạo mã QR nhanh. Bạn có thể dán link rút gọn (bit.ly / tinyurl) hoặc tải ảnh Mã QR riêng trong <strong>Cổng Admin</strong>, hoặc nhấn <strong>Mở Link ngay</strong> bên dưới.
        </div>
      `;
    }
  }
}

export function openQrModal({ title = 'Mã QR truy cập nhanh', url = '', qrImageUrl = '', desc = '' }) {
  const targetUrl = String(url || '').trim();
  const qrHtml = buildQrVisualHtml(targetUrl, qrImageUrl, 236);

  openModal({
    title: `Mã QR – ${title}`,
    size: 'md',
    bodyHtml: `
      <div class="text-center">
        <div class="badge badge-featured" style="margin-bottom:10px;font-size:14.5px;padding:6px 12px;">${iconSvg('qrCode', 15)} Quét bằng Camera điện thoại hoặc Zalo</div>
        ${desc ? `<p class="text-muted mb-2" style="font-size:15.5px;">${escapeHtml(desc)}</p>` : ''}
        <div id="portal-qr-stage" class="mb-3">${qrHtml}</div>
        ${targetUrl ? `
          <div class="card-soft mb-3" style="padding:10px;font-size:14px;word-break:break-all;background:#FFF7ED;">
            <a href="${escapeHtml(targetUrl)}" target="_blank" rel="noopener noreferrer" style="color:var(--orange-700);font-weight:700;">${escapeHtml(targetUrl)}</a>
          </div>
        ` : ''}
        <div class="flex flex-wrap gap-2 justify-center">
          ${targetUrl ? `<a href="${escapeHtml(targetUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">${iconSvg('external', 15)} Mở Link ngay</a>` : ''}
          ${targetUrl ? `<button type="button" class="btn btn-gold btn-sm" id="portal-qr-copy">${iconSvg('copy', 15)} Sao chép Link</button>` : ''}
          <button type="button" class="btn btn-secondary btn-sm" id="portal-qr-dl">${iconSvg('download', 15)} Tải ảnh Mã QR</button>
        </div>
      </div>
    `,
    onMount: (root) => {
      root.querySelector('#portal-qr-copy')?.addEventListener('click', () => {
        copyToClipboard(targetUrl, 'Đã sao chép đường dẫn!');
      });
      root.querySelector('#portal-qr-dl')?.addEventListener('click', () => {
        const svgEl = root.querySelector('#portal-qr-stage svg');
        const imgEl = root.querySelector('#portal-qr-stage img');
        const slug = String(title || 'qr-ai-master-360').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40);
        if (svgEl) {
          const blob = new Blob([svgEl.outerHTML], { type: 'image/svg+xml;charset=utf-8' });
          const a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = `QR-${slug}.svg`;
          a.click();
          setTimeout(() => URL.revokeObjectURL(a.href), 1500);
          showToast('Đã tải tệp Mã QR (.svg)!', 'success');
        } else if (imgEl) {
          const a = document.createElement('a');
          a.href = imgEl.src;
          a.download = `QR-${slug}.png`;
          a.click();
          showToast('Đã tải ảnh Mã QR!', 'success');
        } else {
          showToast('Không có hình Mã QR để tải xuống.', 'warning');
        }
      });
    }
  });
}

export function openVideoModal({ title = 'Video hướng dẫn sử dụng', videoUrl = '', videoFileMeta = null, desc = '' }) {
  const info = getVideoEmbedInfo(videoUrl, videoFileMeta);
  if (!info) {
    showToast('Chưa gắn Video hoặc đường dẫn Video hướng dẫn hợp lệ.', 'warning');
    return;
  }

  let playerHtml = '';
  if (info.type === 'iframe') {
    if (info.portrait) {
      playerHtml = `
        <div style="max-width:360px;height:600px;max-height:68vh;margin:0 auto;overflow:hidden;border-radius:16px;border:2px solid var(--border-orange);background:#1C1917;">
          <iframe src="${escapeHtml(info.src)}" title="${escapeHtml(title)}" style="width:100%;height:100%;border:0;" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>
        </div>
      `;
    } else {
      playerHtml = `
        <div style="position:relative;padding-bottom:56.25%;height:0;overflow:hidden;border-radius:14px;border:2px solid var(--border-orange);background:#1C1917;">
          <iframe src="${escapeHtml(info.src)}" title="${escapeHtml(title)}" style="position:absolute;top:0;left:0;width:100%;height:100%;border:0;" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>
        </div>
      `;
    }
  } else if (info.type === 'video') {
    playerHtml = `
      <video controls playsinline style="width:100%;max-height:66vh;border-radius:14px;border:2px solid var(--border-orange);background:#000;">
        <source src="${escapeHtml(info.src)}" />
      </video>
    `;
  } else if (info.type === 'idb-video') {
    playerHtml = `
      <div id="portal-idb-video-wrap" style="text-align:center;padding:22px;border-radius:14px;border:2px solid var(--border-orange);background:#FFF7ED;">
        Đang tải tệp video hướng dẫn...
      </div>
    `;
  } else {
    playerHtml = `
      <div class="notice notice-info">
        <strong>${escapeHtml(info.label)}:</strong> ${escapeHtml(info.note || `Video nằm trên nền tảng ngoài (${videoUrl}). Nhấn nút bên dưới để mở xem trực tiếp.`)}
      </div>
    `;
  }

  const externalTarget = videoUrl || videoFileMeta?.publicUrl || '';

  openModal({
    title: `Video hướng dẫn – ${title}`,
    size: 'xl',
    bodyHtml: `
      ${desc ? `<p class="text-muted mb-2">${escapeHtml(desc)}</p>` : ''}
      ${playerHtml}
      ${info.note && info.type === 'iframe' ? `<div class="text-muted mt-2" style="font-size:13.5px;">💡 ${escapeHtml(info.note)}</div>` : ''}
      <div class="flex flex-wrap gap-2 justify-between items-center mt-3">
        <span class="badge badge-featured">${iconSvg('video', 14)} ${escapeHtml(info.label)}${videoFileMeta?.name ? ` · ${escapeHtml(videoFileMeta.name)}` : ''}</span>
        <div class="flex flex-wrap gap-2">
          ${externalTarget ? `<a href="${escapeHtml(externalTarget)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">${iconSvg('external', 15)} Mở Video trên trang gốc</a>` : ''}
          ${externalTarget ? `<button type="button" class="btn btn-secondary btn-sm" id="portal-vid-copy">${iconSvg('copy', 15)} Sao chép Link Video</button>` : ''}
        </div>
      </div>
    `,
    onMount: (root) => {
      root.querySelector('#portal-vid-copy')?.addEventListener('click', () => {
        copyToClipboard(externalTarget, 'Đã sao chép đường dẫn Video hướng dẫn!');
      });

      if (info.type === 'idb-video' && info.fileMeta) {
        const wrap = root.querySelector('#portal-idb-video-wrap');
        resourceStorage.loadFileBlob(info.fileMeta).then((loaded) => {
          if (!wrap) return;
          if (!loaded?.objectUrl) {
            wrap.innerHTML = `<div class="notice notice-warning" style="margin:0;">Không tìm thấy tệp video cục bộ trên thiết bị này. Quản trị viên nên tạo Storage Bucket <code>learning-resources</code> trên Supabase hoặc dán link YouTube / TikTok / Facebook / Google Drive để xem được trên mọi máy.</div>`;
            return;
          }
          wrap.style.padding = '0';
          wrap.style.background = '#000';
          wrap.innerHTML = `<video controls playsinline style="width:100%;max-height:66vh;display:block;border-radius:12px;" src="${escapeHtml(loaded.objectUrl)}"></video>`;
        }).catch((err) => {
          if (wrap) wrap.innerHTML = `<div class="notice notice-warning" style="margin:0;">Không thể phát tệp video: ${escapeHtml(err?.message || 'Lỗi không xác định')}</div>`;
        });
      }
    }
  });
}
