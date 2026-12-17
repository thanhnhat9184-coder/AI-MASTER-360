/**
 * AI MASTER 360 - KHO HỌC LIỆU SỐ: Upload, Edit, Replace File, Move Folder, Real Preview & Download Modals
 * - Strictly validates file formats (22 allowed) & size (<= 50MB)
 * - Real IndexedDB + Supabase Storage upload with live progress % (never fakes upload success!)
 * - Real multi-file & multi-link support with cascading Level -> Grade/Age -> Subject dropdowns
 * - Honest real previews (PDF, Image+Fullscreen, Video, Audio+Volume, Sandboxed HTML, TXT/CSV/JSON, Google Docs/Drive embed)
 */
import { store } from '../store.js';
import {
  DEFAULT_RESOURCE_TAXONOMY,
  RESOURCE_TYPES,
  BOOK_SERIES_OPTIONS,
  SEMESTER_OPTIONS,
  WEEK_OPTIONS,
  ALLOWED_RESOURCE_EXTENSIONS,
  EXTERNAL_LINK_PLATFORMS,
  getLevelMeta
} from '../data/resourceTaxonomy.js';
import { resourceStorage } from '../services/resourceStorage.js';
import { supabaseService } from '../services/supabaseClient.js';
import { escapeHtml, openModal, showToast, copyToClipboard, toggleFullscreen, formatCurrency } from '../utils/ui.js';
import { iconSvg } from '../utils/icons.js';
import { getVideoEmbedInfo, openQrModal, extractCleanUrl, wirePasteLinkInput } from '../utils/portalMedia.js';

export function isResourceAdmin() {
  const s = store.getState();
  const u = s.user || {};
  if (supabaseService.isConfigured()) {
    return u.signedIn && u.authSource === 'supabase' && u.role === 'admin';
  }
  return u.signedIn && u.role === 'admin';
}

export function canSubmitResource() {
  if (isResourceAdmin()) return { allowed: true, mode: 'admin' };
  const s = store.getState();
  const allowMember = s.siteConfig?.resourceHubConfig?.allowMemberSubmissions !== false;
  if (allowMember && s.user?.signedIn) return { allowed: true, mode: 'member' };
  if (allowMember && !supabaseService.isConfigured()) return { allowed: true, mode: 'member' };
  return { allowed: false, mode: 'denied' };
}

function getGoogleEmbedPreviewUrl(rawUrl = '') {
  const u = String(rawUrl || '').trim();
  if (!/^https?:\/\//i.test(u)) return '';
  const gd = u.match(/drive\.google\.com\/file\/d\/([A-Za-z0-9_-]+)/);
  if (gd) return `https://drive.google.com/file/d/${gd[1]}/preview`;
  const gdoc = u.match(/docs\.google\.com\/(document|spreadsheets|presentation)\/d\/([A-Za-z0-9_-]+)/);
  if (gdoc) return `https://docs.google.com/${gdoc[1]}/d/${gdoc[2]}/preview`;
  if (/canva\.com\/design\//i.test(u)) return u.includes('?') ? `${u}&embed` : `${u}?embed`;
  return '';
}

export async function downloadResourceFileOrLink(res, fileIndex = 0) {
  if (!res) return;
  const files = Array.isArray(res.files) ? res.files : [];
  const links = Array.isArray(res.links) ? res.links : [];
  const chosenFile = files[fileIndex] || files[0];

  if (chosenFile) {
    try {
      const loaded = await resourceStorage.loadFileBlob(chosenFile);
      if (loaded?.objectUrl) {
        const a = document.createElement('a');
        a.href = loaded.objectUrl;
        a.download = chosenFile.name || `${res.title}.${chosenFile.ext || 'bin'}`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(loaded.objectUrl), 4000);
        store.incrementResourceDownload(res.id);
        showToast(`Đang tải xuống tệp "${chosenFile.name}" (${chosenFile.sizeLabel || ''})!`, 'success');
        return true;
      }
    } catch (err) {
      showToast(`Không thể tải tệp: ${err.message}`, 'error');
      return false;
    }
  }

  const targetUrl = links[0]?.url || res.url || '';
  if (/^https?:\/\//i.test(targetUrl)) {
    store.incrementResourceDownload(res.id);
    window.open(targetUrl, '_blank', 'noopener,noreferrer');
    showToast(`Đã mở đường dẫn học liệu "${res.title}" trong thẻ mới.`, 'info');
    return true;
  }

  if (targetUrl && targetUrl.startsWith('#')) {
    store.incrementResourceDownload(res.id);
    window.location.hash = targetUrl;
    return true;
  }

  showToast('Học liệu này chưa có tệp đính kèm hoặc đường dẫn tải xuống.', 'warning');
  return false;
}

/**
 * REAL HONEST RESOURCE PREVIEW MODAL (Section X)
 * Never fakes previews for unsupported local Office formats!
 */
export function openResourcePreviewModal(res, onUpdated) {
  if (!res) return;
  store.incrementResourceView(res.id);
  if (typeof onUpdated === 'function') onUpdated();

  const files = Array.isArray(res.files) ? res.files : [];
  const links = Array.isArray(res.links) && res.links.length
    ? res.links
    : (/^https?:\/\//i.test(res.url || '') ? [{ platform: 'Liên kết chính', label: 'Đường dẫn học liệu', url: res.url }] : []);
  if (res.videoUrl && /^https?:\/\//i.test(res.videoUrl) && !links.some((l) => l.url === res.videoUrl)) {
    links.push({ platform: 'YouTube / Video', label: 'Video học liệu', url: res.videoUrl });
  }

  let activeFileIdx = 0;
  let activeLinkIdx = 0;
  let createdBlobUrls = [];

  openModal({
    title: `Xem trước: ${res.title}`,
    size: 'xl',
    bodyHtml: `
      <div class="flex flex-wrap gap-1 mb-2 items-center">
        <span class="badge badge-featured">${escapeHtml(res.level || 'Dùng chung')}${res.grade ? ` · ${escapeHtml(res.grade)}` : ''}</span>
        <span class="badge badge-free">${escapeHtml(res.subject || 'Tổng hợp')}</span>
        <span class="badge" style="background:var(--surface-alt);border:1px solid var(--border-subtle);">${escapeHtml(res.resourceType || res.format || 'Học liệu')}</span>
        ${res.bookSeries ? `<span class="badge" style="background:#FEF3C7;color:#92400E;">${escapeHtml(res.bookSeries)}</span>` : ''}
        <span class="badge ${res.isPaid ? 'badge-pro' : 'badge-free'}">${res.isPaid ? (Number(res.price || 0) > 0 ? `Trả phí (${formatCurrency(res.price)})` : 'Trả phí') : 'Miễn phí'}</span>
      </div>

      ${res.detailIntro || res.desc ? `
        <div class="card-soft mb-2" style="background:#FFF7ED;padding:12px 14px;font-size:15.5px;">
          <div><strong>Mô tả:</strong> ${escapeHtml(res.desc || '')}</div>
          ${res.detailIntro ? `<div style="margin-top:6px;white-space:pre-wrap;">${escapeHtml(res.detailIntro)}</div>` : ''}
          <div class="text-muted mt-1" style="font-size:14px;">
            Tác giả: <strong>${escapeHtml(res.author || 'AI MASTER 360')}</strong>
            ${res.source ? ` · Nguồn: ${escapeHtml(res.source)}` : ''}
            ${res.semester ? ` · ${escapeHtml(res.semester)}` : ''}
            ${res.weekNo && res.weekNo !== 'Tất cả tuần' ? ` · ${escapeHtml(res.weekNo)}` : ''}
            ${res.lessonName ? ` · Bài: ${escapeHtml(res.lessonName)}` : ''}
          </div>
        </div>
      ` : ''}

      ${files.length > 1 ? `
        <div class="flex flex-wrap gap-1 mb-2" id="rp-file-tabs">
          ${files.map((f, i) => `<button type="button" class="btn ${i === 0 ? 'btn-primary' : 'btn-secondary'} btn-sm rp-ftab" data-idx="${i}">📄 ${escapeHtml(f.name)} (${escapeHtml(f.sizeLabel || '')})</button>`).join('')}
        </div>
      ` : ''}

      <div id="rp-stage" style="min-height:240px;border:2px solid var(--border-orange);border-radius:16px;background:#FFFFFF;padding:14px;overflow:hidden;">
        <div class="text-center text-muted" style="padding:40px 10px;">Đang nạp bản xem trước thực tế...</div>
      </div>

      ${links.length ? `
        <div class="mt-3">
          <div style="font-weight:700;color:var(--orange-700);margin-bottom:6px;">Đường dẫn học liệu đính kèm (${links.length}):</div>
          <div class="flex flex-wrap gap-2">
            ${links.map((l, idx) => `
              <button type="button" class="btn btn-gold btn-sm rp-preview-link" data-lidx="${idx}">${iconSvg('eye', 14)} Xem ${escapeHtml(l.label || l.platform || `Link ${idx + 1}`)}</button>
              <a href="${escapeHtml(l.url)}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">${iconSvg('external', 14)} Mở ngoài</a>
            `).join('')}
          </div>
        </div>
      ` : ''}

      <div class="flex flex-wrap gap-2 justify-between items-center mt-3" style="padding-top:12px;border-top:1.5px dashed var(--border-subtle);">
        <div class="text-muted" style="font-size:14.5px;">
          👁 Lượt xem: <strong>${Number(res.views || 0)}</strong> · 📥 Lượt tải: <strong>${Number(res.downloads || 0)}</strong>
        </div>
        <div class="flex flex-wrap gap-2">
          <button type="button" class="btn btn-primary btn-sm" id="rp-dl-btn">${iconSvg('download', 15)} Tải xuống tệp / Mở học liệu</button>
          <button type="button" class="btn btn-gold btn-sm" id="rp-qr-btn">${iconSvg('qrCode', 15)} Mã QR &amp; Chia sẻ</button>
          <button type="button" class="btn btn-secondary btn-sm" id="rp-fs-btn">⛶ Toàn màn hình</button>
        </div>
      </div>
    `,
    onMount: (root) => {
      const stage = root.querySelector('#rp-stage');

      const renderFilePreview = async (idx) => {
        activeFileIdx = idx;
        root.querySelectorAll('.rp-ftab').forEach((b) => {
          const on = Number(b.dataset.idx) === idx;
          b.classList.toggle('btn-primary', on);
          b.classList.toggle('btn-secondary', !on);
        });
        const fileMeta = files[idx];
        if (!fileMeta) {
          if (links.length) {
            renderLinkPreview(0);
          } else {
            stage.innerHTML = `<div class="notice notice-info" style="margin:0;">Học liệu này chưa có tệp nhị phân hoặc đường dẫn trực tiếp để xem trước.</div>`;
          }
          return;
        }

        stage.innerHTML = `<div class="text-center text-muted" style="padding:36px;">Đang mở tệp <strong>${escapeHtml(fileMeta.name)}</strong>...</div>`;
        let loaded = null;
        try {
          loaded = await resourceStorage.loadFileBlob(fileMeta);
        } catch (err) {
          stage.innerHTML = `<div class="notice notice-warning">Không thể đọc tệp "${escapeHtml(fileMeta.name)}": ${escapeHtml(err.message)}.</div>`;
          return;
        }
        if (!loaded?.blob) {
          stage.innerHTML = `
            <div class="notice notice-warning">
              Không tìm thấy bản lưu cục bộ của tệp <strong>${escapeHtml(fileMeta.name)}</strong> trên trình duyệt này (tệp chỉ được lưu trên thiết bị gốc hoặc chưa đồng bộ lên Supabase Storage).
              ${fileMeta.publicUrl ? `<div class="mt-2"><a href="${escapeHtml(fileMeta.publicUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">Mở liên kết đám mây</a></div>` : ''}
            </div>`;
          return;
        }

        createdBlobUrls.push(loaded.objectUrl);
        const ext = (fileMeta.ext || '').toLowerCase();

        if (ext === 'pdf') {
          stage.innerHTML = `
            <div class="text-muted mb-1" style="font-size:14px;">Xem trước trực tiếp tệp PDF: <strong>${escapeHtml(fileMeta.name)}</strong> (${escapeHtml(fileMeta.sizeLabel || '')})</div>
            <iframe src="${loaded.objectUrl}" title="${escapeHtml(fileMeta.name)}" style="width:100%;height:62vh;border:1px solid var(--border-subtle);border-radius:10px;"></iframe>
          `;
        } else if (['png', 'jpg', 'jpeg', 'webp'].includes(ext)) {
          stage.innerHTML = `
            <div class="text-center">
              <img id="rp-preview-img" src="${loaded.objectUrl}" alt="${escapeHtml(fileMeta.name)}" style="max-width:100%;max-height:62vh;border-radius:12px;border:1.5px solid var(--border-orange);cursor:zoom-in;" />
              <div class="text-muted mt-1" style="font-size:14px;">Nhấn vào ảnh hoặc nút <strong>Toàn màn hình</strong> để phóng to chi tiết.</div>
            </div>
          `;
          stage.querySelector('#rp-preview-img')?.addEventListener('click', (e) => toggleFullscreen(e.currentTarget));
        } else if (['mp4', 'webm'].includes(ext)) {
          stage.innerHTML = `
            <video controls style="width:100%;max-height:62vh;border-radius:12px;background:#000;">
              <source src="${loaded.objectUrl}" type="${escapeHtml(fileMeta.mime || 'video/mp4')}" />
            </video>
          `;
        } else if (['mp3', 'wav'].includes(ext)) {
          stage.innerHTML = `
            <div class="card-soft text-center" style="background:#FFF7ED;padding:24px;">
              <div style="font-size:20px;font-weight:700;color:var(--orange-700);margin-bottom:10px;">🎧 ${escapeHtml(fileMeta.name)}</div>
              <audio id="rp-audio" controls src="${loaded.objectUrl}" style="width:100%;max-width:520px;"></audio>
              <div class="flex justify-center items-center gap-2 mt-2">
                <label for="rp-vol" style="font-weight:700;font-size:14.5px;">Âm lượng:</label>
                <input type="range" id="rp-vol" min="0" max="1" step="0.05" value="1" style="width:160px;" />
                <span id="rp-vol-val" style="font-size:14px;">100%</span>
              </div>
            </div>
          `;
          const aud = stage.querySelector('#rp-audio');
          const vol = stage.querySelector('#rp-vol');
          const volVal = stage.querySelector('#rp-vol-val');
          vol?.addEventListener('input', () => {
            if (aud) aud.volume = Number(vol.value);
            if (volVal) volVal.textContent = `${Math.round(Number(vol.value) * 100)}%`;
          });
        } else if (['html', 'htm'].includes(ext)) {
          const htmlText = await loaded.blob.text();
          stage.innerHTML = `
            <div class="notice notice-warning mb-2" style="padding:8px 12px;font-size:14px;">
              <strong>Môi trường cách ly an toàn (Sandbox):</strong> Trò chơi / trang HTML đang chạy trong khung <code>sandbox="allow-scripts"</code>, hoàn toàn tách biệt với dữ liệu tài khoản của bạn.
            </div>
            <iframe sandbox="allow-scripts" srcdoc="${escapeHtml(htmlText)}" title="${escapeHtml(fileMeta.name)}" style="width:100%;height:62vh;border:1.5px solid var(--border-orange);border-radius:12px;background:#FFF;"></iframe>
          `;
        } else if (['txt', 'csv', 'json'].includes(ext)) {
          const textContent = await loaded.blob.text();
          stage.innerHTML = `
            <div class="text-muted mb-1" style="font-size:14px;">Xem trước nội dung văn bản (${ext.toUpperCase()}): <strong>${escapeHtml(fileMeta.name)}</strong></div>
            <pre style="max-height:58vh;overflow:auto;background:#FFF7ED;padding:14px;border-radius:10px;border:1px solid var(--border-soft);white-space:pre-wrap;font-family:'Times New Roman',serif;font-size:15.5px;margin:0;">${escapeHtml(textContent.slice(0, 40000))}</pre>
          `;
        } else if (ext === 'zip') {
          stage.innerHTML = `
            <div class="text-center" style="padding:26px 16px;">
              <div style="font-size:22px;font-weight:700;color:var(--orange-700);margin-bottom:8px;">📦 Tệp nén lưu trữ / Gói trò chơi (${escapeHtml(fileMeta.name)})</div>
              <p class="text-muted" style="max-width:560px;margin:0 auto 14px;">Để đảm bảo an toàn tuyệt đối, trình duyệt không tự giải nén và thực thi trực tiếp mã bên trong tệp <strong>.ZIP</strong>. Vui lòng tải gói về máy tính để giải nén và sử dụng an toàn.</p>
              <button type="button" class="btn btn-primary" id="rp-inline-dl">${iconSvg('download', 16)} Tải gói ZIP về máy (${escapeHtml(fileMeta.sizeLabel || '')})</button>
            </div>
          `;
          stage.querySelector('#rp-inline-dl')?.addEventListener('click', () => downloadResourceFileOrLink(res, idx));
        } else {
          // Honest fallback for local DOC/DOCX/PPT/PPTX/XLS/XLSX (NEVER fake previews!)
          const googleEmbed = links.map((l) => getGoogleEmbedPreviewUrl(l.url)).find(Boolean);
          stage.innerHTML = `
            <div class="text-center" style="padding:24px 14px;">
              <div style="font-size:20px;font-weight:700;color:var(--orange-700);margin-bottom:8px;">📄 ${escapeHtml(fileMeta.name)} (${ext.toUpperCase()} · ${escapeHtml(fileMeta.sizeLabel || '')})</div>
              <p class="text-muted" style="max-width:580px;margin:0 auto 14px;">
                Trình duyệt không hỗ trợ hiển thị trực tiếp tệp <strong>.${ext.toUpperCase()}</strong> lưu cục bộ (hệ thống không tạo ảnh xem trước giả mạo). Vui lòng tải tệp gốc về máy để mở bằng Microsoft Word / PowerPoint / Excel${googleEmbed ? ' hoặc xem bản Google Drive đính kèm bên dưới' : ''}.
              </p>
              <button type="button" class="btn btn-primary" id="rp-inline-dl">${iconSvg('download', 16)} Tải xuống tệp gốc (${escapeHtml(fileMeta.sizeLabel || '')})</button>
            </div>
            ${googleEmbed ? `<iframe src="${escapeHtml(googleEmbed)}" style="width:100%;height:52vh;border:1.5px solid var(--border-orange);border-radius:10px;margin-top:12px;"></iframe>` : ''}
          `;
          stage.querySelector('#rp-inline-dl')?.addEventListener('click', () => downloadResourceFileOrLink(res, idx));
        }
      };

      const renderLinkPreview = (lidx) => {
        activeLinkIdx = lidx;
        const linkObj = links[lidx];
        if (!linkObj?.url) return;
        const vidInfo = getVideoEmbedInfo(linkObj.url);
        const gEmbed = getGoogleEmbedPreviewUrl(linkObj.url);
        if (vidInfo && (vidInfo.type === 'iframe' || vidInfo.type === 'video')) {
          stage.innerHTML = vidInfo.type === 'iframe'
            ? `<div style="position:relative;padding-bottom:56.25%;height:0;overflow:hidden;border-radius:12px;background:#1C1917;"><iframe src="${escapeHtml(vidInfo.src)}" style="position:absolute;top:0;left:0;width:100%;height:100%;border:0;" allowfullscreen></iframe></div>`
            : `<video controls style="width:100%;max-height:60vh;border-radius:12px;background:#000;"><source src="${escapeHtml(vidInfo.src)}" /></video>`;
        } else if (gEmbed) {
          stage.innerHTML = `<iframe src="${escapeHtml(gEmbed)}" title="${escapeHtml(linkObj.label || res.title)}" style="width:100%;height:62vh;border:1px solid var(--border-subtle);border-radius:10px;"></iframe>`;
        } else {
          stage.innerHTML = `
            <div class="text-center" style="padding:28px 16px;">
              <div style="font-weight:700;font-size:19px;color:var(--orange-700);margin-bottom:8px;">🌐 ${escapeHtml(linkObj.label || linkObj.platform || 'Liên kết học liệu ngoài')}</div>
              <p class="text-muted" style="word-break:break-all;margin-bottom:14px;">${escapeHtml(linkObj.url)}</p>
              <a href="${escapeHtml(linkObj.url)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary">${iconSvg('external', 16)} Mở học liệu trên trang gốc</a>
            </div>
          `;
        }
      };

      root.querySelectorAll('.rp-ftab').forEach((b) => {
        b.addEventListener('click', () => renderFilePreview(Number(b.dataset.idx)));
      });
      root.querySelectorAll('.rp-preview-link').forEach((b) => {
        b.addEventListener('click', () => renderLinkPreview(Number(b.dataset.lidx)));
      });
      root.querySelector('#rp-dl-btn')?.addEventListener('click', async () => {
        await downloadResourceFileOrLink(res, activeFileIdx);
        if (typeof onUpdated === 'function') onUpdated();
      });
      root.querySelector('#rp-qr-btn')?.addEventListener('click', () => {
        const shareUrl = links[activeLinkIdx]?.url || `${window.location.href.split('#')[0]}#kho-hoc-lieu?id=${encodeURIComponent(res.id)}`;
        openQrModal({ title: res.title, url: shareUrl, qrImageUrl: res.qrImageUrl || '', desc: res.desc });
      });
      root.querySelector('#rp-fs-btn')?.addEventListener('click', () => toggleFullscreen(stage));

      if (files.length) renderFilePreview(0);
      else if (links.length) renderLinkPreview(0);
      else stage.innerHTML = `<div class="notice notice-info" style="margin:0;">Học liệu này đang liên kết nội bộ (${escapeHtml(res.url || '#giao-duc-so')}). Nhấn nút <strong>Mở học liệu</strong> để truy cập.</div>`;
    },
    onClose: () => {
      createdBlobUrls.forEach((u) => { try { URL.revokeObjectURL(u); } catch { /* ignore */ } });
      createdBlobUrls = [];
    }
  });
}

/**
 * FULL UPLOAD / EDIT / REPLACE-FILE MODAL (Sections V, VI, VII, XI)
 */
export function openResourceUploadModal({ editingResource = null, presetLevel = '', presetGrade = '', presetSubject = '', focusFiles = false, onSaved } = {}) {
  const perm = canSubmitResource();
  if (!perm.allowed) {
    showToast('Vui lòng đăng nhập bằng Tài khoản Google để gửi học liệu (hoặc đăng nhập Quản trị viên).', 'warning', 4500);
    return;
  }

  const s = store.getState();
  const taxonomy = s.resourceTaxonomy || DEFAULT_RESOURCE_TAXONOMY;
  const levels = taxonomy.levels || DEFAULT_RESOURCE_TAXONOMY.levels;
  const topics = taxonomy.topics || DEFAULT_RESOURCE_TAXONOMY.topics;
  const isAdmin = perm.mode === 'admin';

  const initialLevelObj = getLevelMeta(taxonomy, editingResource?.level || presetLevel || levels[0]?.name);
  let selectedLevelName = initialLevelObj.name;
  let coverDataUrl = editingResource?.coverUrl || initialLevelObj.image || './assets/images/logo.nhat.jpg';
  let customCoverPicked = Boolean(editingResource?.coverUrl);
  let qrDataUrl = editingResource?.qrImageUrl || '';
  let attachedFiles = Array.isArray(editingResource?.files) ? editingResource.files.map((f) => ({ ...f })) : [];
  let attachedLinks = Array.isArray(editingResource?.links) && editingResource.links.length
    ? editingResource.links.map((l) => ({ ...l }))
    : (/^https?:\/\//i.test(editingResource?.url || '')
      ? [{ platform: 'Google Drive', label: 'Đường dẫn chính', url: editingResource.url }]
      : []);
  if (editingResource?.videoUrl && /^https?:\/\//i.test(editingResource.videoUrl) && !attachedLinks.some((l) => l.url === editingResource.videoUrl)) {
    attachedLinks.push({ platform: 'YouTube', label: 'Video bài giảng', url: editingResource.videoUrl });
  }

  let uploadingCount = 0;

  openModal({
    title: editingResource
      ? (focusFiles ? `Thay thế / Bổ sung tệp: ${editingResource.title}` : `Chỉnh sửa học liệu: ${editingResource.title}`)
      : (isAdmin ? '+ TẢI HỌC LIỆU LÊN KHO HỌC LIỆU SỐ' : '+ GỬI ĐÓNG GÓP HỌC LIỆU (CHỜ ADMIN DUYỆT)'),
    size: 'xl',
    bodyHtml: `
      <form id="res-upload-form">
        ${!isAdmin ? `
          <div class="notice notice-info mb-3" style="font-size:15px;">
            <strong>Chế độ đóng góp Thành viên:</strong> Học liệu bạn gửi sẽ ở trạng thái <strong>Chờ duyệt</strong> để Quản trị viên kiểm tra chất lượng trước khi hiển thị công khai trên Kho Học liệu số.
          </div>
        ` : ''}

        <!-- KHU VỰC 1: THÔNG TIN CHÍNH & ẢNH BÌA -->
        <div class="grid-2" style="align-items:start;">
          <div>
            <div class="form-group">
              <label class="form-label">Tên học liệu <span style="color:#DC2626;">*</span></label>
              <input type="text" id="ru-title" class="form-control" value="${escapeHtml(editingResource?.title || '')}" placeholder="VD: Giáo án KHTN 7 – Bài Tốc độ và đo tốc độ (Chuẩn GDPT 2018)" required />
            </div>
            <div class="grid-2">
              <div class="form-group">
                <label class="form-label">Cấp học <span style="color:#DC2626;">*</span></label>
                <select id="ru-level" class="form-select">
                  ${levels.map((l) => `<option value="${escapeHtml(l.name)}" ${l.name === selectedLevelName ? 'selected' : ''}>${escapeHtml(l.name)}</option>`).join('')}
                </select>
              </div>
              <div class="form-group">
                <label class="form-label" id="ru-grade-label">${escapeHtml(initialLevelObj.gradeLabel || 'Lớp học / Độ tuổi')}</label>
                <select id="ru-grade" class="form-select"></select>
              </div>
            </div>
            <div class="grid-2">
              <div class="form-group">
                <label class="form-label" id="ru-subject-label">${escapeHtml(initialLevelObj.subjectLabel || 'Môn học / Lĩnh vực')}</label>
                <select id="ru-subject" class="form-select"></select>
              </div>
              <div class="form-group">
                <label class="form-label">Loại học liệu (28 nhóm chuẩn) <span style="color:#DC2626;">*</span></label>
                <select id="ru-type" class="form-select">
                  ${RESOURCE_TYPES.map((t) => `<option ${(editingResource?.resourceType || editingResource?.format) === t ? 'selected' : ''}>${escapeHtml(t)}</option>`).join('')}
                </select>
              </div>
            </div>
          </div>

          <div class="card-soft" id="ru-cover-drop" style="border:2px dashed var(--border-orange);text-align:center;background:#FFF7ED;">
            <label class="form-label">Ảnh bìa học liệu (Chọn ảnh, kéo thả hoặc nhấn Ctrl+V)</label>
            <div style="width:100%;max-width:240px;aspect-ratio:16/9;margin:6px auto 10px;border-radius:14px;overflow:hidden;border:2px solid var(--border-orange);background:#FFFFFF;">
              <img id="ru-cover-preview" src="${escapeHtml(coverDataUrl)}" alt="Ảnh bìa học liệu" style="width:100%;height:100%;object-fit:cover;display:block;" />
            </div>
            <input type="file" id="ru-cover-file" class="form-control mb-1" accept="image/png,image/jpeg,image/webp" />
            <button type="button" class="btn btn-secondary btn-sm mt-1" id="ru-cover-reset">Dùng ảnh 3D mặc định theo cấp học</button>
          </div>
        </div>

        <!-- KHU VỰC 2: PHÂN LOẠI CHƯƠNG TRÌNH -->
        <div class="grid-4" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;">
          <div class="form-group">
            <label class="form-label">Bộ sách giáo khoa</label>
            <select id="ru-book" class="form-select">
              ${BOOK_SERIES_OPTIONS.map((b) => `<option ${(editingResource?.bookSeries || 'Kết nối tri thức với cuộc sống') === b ? 'selected' : ''}>${escapeHtml(b)}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Học kỳ</label>
            <select id="ru-sem" class="form-select">
              ${SEMESTER_OPTIONS.map((sm) => `<option ${(editingResource?.semester || 'Cả năm') === sm ? 'selected' : ''}>${escapeHtml(sm)}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Tuần học</label>
            <select id="ru-week" class="form-select">
              ${WEEK_OPTIONS.map((w) => `<option ${(editingResource?.weekNo || 'Tất cả tuần') === w ? 'selected' : ''}>${escapeHtml(w)}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Chủ đề</label>
            <input type="text" id="ru-topic" list="ru-topic-list" class="form-control" value="${escapeHtml(editingResource?.topic || '')}" placeholder="Chọn hoặc nhập chủ đề..." />
            <datalist id="ru-topic-list">${topics.map((tp) => `<option value="${escapeHtml(tp)}"></option>`).join('')}</datalist>
          </div>
        </div>

        <div class="grid-3">
          <div class="form-group"><label class="form-label" id="ru-lesson-label">Tên bài học</label><input type="text" id="ru-lesson" class="form-control" value="${escapeHtml(editingResource?.lessonName || '')}" placeholder="VD: Bài 8: Tốc độ chuyển động" /></div>
          <div class="form-group"><label class="form-label">Tên tác giả</label><input type="text" id="ru-author" class="form-control" value="${escapeHtml(editingResource?.author || s.user?.name || 'AI MASTER 360')}" placeholder="Tên giáo viên / nhóm biên soạn" /></div>
          <div class="form-group"><label class="form-label">Nguồn học liệu</label><input type="text" id="ru-source" class="form-control" value="${escapeHtml(editingResource?.source || 'Biên soạn AI MASTER 360')}" placeholder="Tự biên soạn / Sưu tầm có nguồn..." /></div>
        </div>

        <div class="form-group">
          <label class="form-label">Từ khóa tìm kiếm (phân cách bằng dấu phẩy)</label>
          <input type="text" id="ru-keywords" class="form-control" value="${escapeHtml(editingResource?.keywords || '')}" placeholder="VD: giáo án 5512, khtn 7, trắc nghiệm, stem, trò chơi..." />
        </div>

        <div class="grid-2">
          <div class="form-group">
            <label class="form-label">Mô tả ngắn <span style="color:#DC2626;">*</span></label>
            <textarea id="ru-desc" class="form-textarea" style="min-height:76px;" placeholder="Tóm tắt nội dung nổi bật của học liệu..." required>${escapeHtml(editingResource?.desc || '')}</textarea>
          </div>
          <div class="form-group">
            <label class="form-label">Nội dung giới thiệu chi tiết</label>
            <textarea id="ru-detail" class="form-textarea" style="min-height:76px;" placeholder="Gợi ý cách sử dụng trong tiết dạy, cấu trúc tệp đính kèm, yêu cầu thiết bị...">${escapeHtml(editingResource?.detailIntro || '')}</textarea>
          </div>
        </div>

        <!-- KHU VỰC 3: TẢI TỆP TRỰC TIẾP (VIỀN NÉT ĐỨT CAM – ĐA TỆP – TIẾN TRÌNH THẬT) -->
        <div class="card-soft mb-3" id="ru-file-dropzone" style="border:2.5px dashed var(--orange-600);border-radius:16px;background:linear-gradient(180deg,#FFF7ED,#FFFFFF);padding:18px;">
          <div class="flex justify-between items-center flex-wrap gap-2 mb-2">
            <div>
              <strong style="font-size:18px;color:var(--orange-700);">${iconSvg('upload', 18)} Tải tệp học liệu trực tiếp (Kéo thả, chọn nhiều tệp hoặc Ctrl+V dán ảnh)</strong>
              <div class="text-muted" style="font-size:14px;">Hỗ trợ: DOC, DOCX, PPT, PPTX, XLS, XLSX, PDF, HTML, ZIP, TXT, CSV, JSON, PNG, JPG, JPEG, WEBP, MP3, WAV, MP4, WEBM (tối đa 50 MB / tệp). Không bắt buộc nếu bạn đã dán đường dẫn chia sẻ bên dưới.</div>
            </div>
            <label class="btn btn-primary btn-sm" style="cursor:pointer;margin:0;">
              ${iconSvg('upload', 15)} Chọn tệp từ máy tính
              <input type="file" id="ru-file-input" multiple accept=".doc,.docx,.ppt,.pptx,.xls,.xlsx,.pdf,.html,.htm,.zip,.txt,.csv,.json,.png,.jpg,.jpeg,.webp,.mp3,.wav,.mp4,.webm" style="display:none;" />
            </label>
          </div>
          <div id="ru-upload-progress-wrap" style="display:none;margin-bottom:10px;">
            <div class="flex justify-between" style="font-size:14px;font-weight:700;color:var(--orange-700);margin-bottom:4px;">
              <span id="ru-upload-status-text">Đang tải tệp...</span>
              <span id="ru-upload-pct">0%</span>
            </div>
            <div style="height:10px;border-radius:99px;background:#FFEDD5;overflow:hidden;">
              <div id="ru-upload-bar" style="height:100%;width:0%;background:linear-gradient(90deg,#EA580C,#F59E0B);transition:width 0.15s;"></div>
            </div>
          </div>
          <div id="ru-upload-feedback"></div>
          <div id="ru-file-list"></div>
          <input type="file" id="ru-replace-file-input" accept=".doc,.docx,.ppt,.pptx,.xls,.xlsx,.pdf,.html,.htm,.zip,.txt,.csv,.json,.png,.jpg,.jpeg,.webp,.mp3,.wav,.mp4,.webm" style="display:none;" />
        </div>

        <!-- KHU VỰC 4: ĐƯỜNG DẪN HỌC LIỆU BÊN NGOÀI (NHIỀU ĐƯỜNG DẪN + HƯỚNG DẪN CHIA SẺ) -->
        <div class="card-soft mb-3" style="border:1.5px solid var(--border-orange);border-radius:16px;background:#FFFFFF;padding:16px;">
          <div style="font-weight:700;font-size:17.5px;color:var(--orange-700);margin-bottom:8px;">${iconSvg('external', 17)} Đường dẫn học liệu bên ngoài (Google Drive, Docs, Slides, Sheets, Canva, YouTube, AI Studio...)</div>
          <div class="grid-3" style="align-items:end;">
            <div class="form-group" style="margin-bottom:8px;">
              <label class="form-label">Nền tảng chia sẻ</label>
              <select id="ru-link-platform" class="form-select">
                ${EXTERNAL_LINK_PLATFORMS.map((p) => `<option value="${escapeHtml(p.label)}">${escapeHtml(p.label)}</option>`).join('')}
              </select>
            </div>
            <div class="form-group" style="margin-bottom:8px;">
              <label class="form-label">Tên hiển thị liên kết</label>
              <input type="text" id="ru-link-label" class="form-control" placeholder="VD: Thư mục Google Drive đầy đủ" />
            </div>
            <div class="form-group" style="margin-bottom:8px;">
              <label class="form-label">Đường dẫn URL (https://...)</label>
              <div class="flex gap-1">
                <input type="text" id="ru-link-url" class="form-control" placeholder="https://drive.google.com/..." autocomplete="off" />
                <button type="button" class="btn btn-secondary btn-sm" id="ru-paste-link-btn" style="white-space:nowrap;">📋 Dán</button>
                <button type="button" class="btn btn-gold btn-sm" id="ru-add-link-btn" style="white-space:nowrap;">+ Thêm</button>
              </div>
            </div>
          </div>
          <div id="ru-link-hint" class="text-muted mb-2" style="font-size:14px;">💡 Gợi ý: ${escapeHtml(EXTERNAL_LINK_PLATFORMS[0].hint)}</div>
          <div id="ru-links-list"></div>
        </div>

        <!-- KHU VỰC 5: PHÍ, TRẠNG THÁI, BẢO MẬT -->
        <div class="grid-3">
          <div class="form-group">
            <label class="form-label">Trạng thái Miễn phí / Trả phí</label>
            <select id="ru-paid" class="form-select">
              <option value="free" ${!editingResource?.isPaid ? 'selected' : ''}>Miễn phí</option>
              <option value="paid" ${editingResource?.isPaid ? 'selected' : ''}>Trả phí (theo gói / đối soát)</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Giá bán nếu có (VNĐ)</label>
            <input type="number" id="ru-price" class="form-control" min="0" step="1000" value="${Number(editingResource?.price || 0)}" />
          </div>
          <div class="form-group">
            <label class="form-label">Trạng thái xuất bản</label>
            ${isAdmin ? `
              <select id="ru-status" class="form-select">
                <option value="published" ${(editingResource?.status || 'published') === 'published' ? 'selected' : ''}>Xuất bản công khai ngay</option>
                <option value="draft" ${editingResource?.status === 'draft' ? 'selected' : ''}>Lưu bản nháp (chỉ Admin thấy)</option>
                <option value="hidden" ${editingResource?.status === 'hidden' ? 'selected' : ''}>Ẩn học liệu</option>
              </select>
            ` : `
              <input type="text" class="form-control" value="Chờ Quản trị viên duyệt" readonly />
            `}
          </div>
        </div>

        <label class="flex items-start gap-2 mb-3" style="cursor:pointer;font-size:15px;background:#FFF7ED;padding:10px 12px;border-radius:12px;border:1.5px solid var(--border-orange);">
          <input type="checkbox" id="ru-privacy-cb" checked style="width:18px;height:18px;margin-top:2px;flex-shrink:0;" />
          <span><strong>Cam kết bảo mật dữ liệu:</strong> Tôi xác nhận học liệu này <strong>không chứa dữ liệu cá nhân học sinh</strong> (họ tên/điểm/SĐT phụ huynh) hoặc thông tin nội bộ mật trước khi công khai.</span>
        </label>

        <div class="flex flex-wrap gap-2 justify-end">
          <button type="submit" class="btn btn-primary" id="ru-submit-btn">
            ${iconSvg('check', 16)} ${editingResource ? 'Lưu cập nhật học liệu' : (isAdmin ? 'Xuất bản học liệu ngay' : 'Gửi học liệu chờ duyệt')}
          </button>
        </div>
      </form>
    `,
    onMount: (root, close) => {
      const levelSel = root.querySelector('#ru-level');
      const gradeSel = root.querySelector('#ru-grade');
      const subjectSel = root.querySelector('#ru-subject');
      const gradeLbl = root.querySelector('#ru-grade-label');
      const subjectLbl = root.querySelector('#ru-subject-label');
      const coverImg = root.querySelector('#ru-cover-preview');
      const fileListEl = root.querySelector('#ru-file-list');
      const linksListEl = root.querySelector('#ru-links-list');
      const feedbackEl = root.querySelector('#ru-upload-feedback');
      const progWrap = root.querySelector('#ru-upload-progress-wrap');
      const progText = root.querySelector('#ru-upload-status-text');
      const progPct = root.querySelector('#ru-upload-pct');
      const progBar = root.querySelector('#ru-upload-bar');
      const replaceInput = root.querySelector('#ru-replace-file-input');
      let replacingIndex = -1;

      const LEVEL_HINTS = {
        'Mầm non': {
          title: 'VD: Giáo án Khám phá khoa học – Sự kỳ diệu của nước (Mẫu giáo 4–5 tuổi)',
          topic: 'VD: Thế giới động vật, Gia đình, Bản thân, Thực vật, Nghề nghiệp...',
          lessonLabel: 'Tên hoạt động / Đề tài',
          lesson: 'VD: Khám phá sự kỳ diệu của nước / Thơ Mèo đi câu cá',
          keywords: 'VD: mầm non, 4-5 tuổi, khám phá khoa học, steam mầm non, trò chơi...',
          desc: 'VD: Giáo án hoạt động khám phá tích hợp STEAM cho trẻ Mầm non, kèm slide PPT và hình ảnh minh họa...',
          detail: 'VD: Mục tiêu phát triển lĩnh vực GDMN, đồ dùng chuẩn bị của cô và trẻ, gợi ý tổ chức hoạt động...',
          defaultBook: 'Chương trình Giáo dục Mầm non'
        },
        'Tiểu học': {
          title: 'VD: Giáo án Toán 3 – Bảng nhân 6 (Công văn 2345 – Kết nối tri thức)',
          topic: 'VD: Phép nhân và phép chia, Đọc hiểu Tiếng Việt, Tự nhiên và Xã hội...',
          lessonLabel: 'Tên bài học',
          lesson: 'VD: Bài 12: Bảng nhân 6, bảng chia 6',
          keywords: 'VD: tiểu học, lớp 3, giáo án 2345, phiếu học tập, trò chơi ppt...',
          desc: 'VD: Kế hoạch bài dạy chuẩn Công văn 2345 kèm phiếu học tập in A4 và trò chơi tương tác cho học sinh Tiểu học...',
          detail: 'VD: Gợi ý tổ chức 4 hoạt động dạy học, phiếu bài tập phân hóa và lưu ý trình chiếu trên lớp...',
          defaultBook: 'Kết nối tri thức với cuộc sống'
        },
        'THCS': {
          title: 'VD: Giáo án KHTN 7 – Bài Tốc độ và đo tốc độ (Công văn 5512)',
          topic: 'VD: Tốc độ, Hình học phẳng, Văn bản nghị luận, STEM THCS...',
          lessonLabel: 'Tên bài học',
          lesson: 'VD: Bài 8: Tốc độ chuyển động',
          keywords: 'VD: thcs, giáo án 5512, khtn 7, đề kiểm tra 7991, ma trận đề...',
          desc: 'VD: Kế hoạch bài dạy chuẩn Công văn 5512 / Đề kiểm tra chuẩn Công văn 7991 kèm ma trận, bảng đặc tả và đáp án...',
          detail: 'VD: Cấu trúc 4 hoạt động (Khởi động – Hình thành – Luyện tập – Vận dụng), hướng dẫn chấm và phiếu nhóm...',
          defaultBook: 'Kết nối tri thức với cuộc sống'
        },
        'THPT': {
          title: 'VD: Chuyên đề Ôn thi Tốt nghiệp THPT Toán 12 – Ứng dụng đạo hàm',
          topic: 'VD: Giải tích 12, Nghị luận xã hội, Ôn thi Tốt nghiệp THPT, Bồi dưỡng HSG...',
          lessonLabel: 'Tên bài học / Chuyên đề',
          lesson: 'VD: Bài 1: Tính đơn điệu và cực trị của hàm số',
          keywords: 'VD: thpt, lớp 12, ôn thi tốt nghiệp, đề minh họa 7991, chuyên đề hsg...',
          desc: 'VD: Chuyên đề bám sát cấu trúc thi tốt nghiệp THPT mới (Trắc nghiệm, Đúng/Sai, Trả lời ngắn) kèm lời giải chi tiết...',
          detail: 'VD: Phân loại dạng bài trọng tâm, ma trận kiến thức, phiếu tự luyện và hướng dẫn giải nhanh...',
          defaultBook: 'Kết nối tri thức với cuộc sống'
        }
      };

      const applyLevelPlaceholders = (lvlName, isUserChange = false) => {
        const h = LEVEL_HINTS[lvlName] || {
          title: `VD: Học liệu chuyên đề ${lvlName} chuẩn chương trình hiện hành`,
          topic: 'VD: Nhập chủ đề / chuyên đề phù hợp...',
          lessonLabel: 'Tên bài học / Chuyên đề',
          lesson: 'VD: Nhập tên bài học hoặc hoạt động cụ thể...',
          keywords: `VD: ${lvlName.toLowerCase()}, giáo án, bài giảng, phiếu học tập, đề kiểm tra...`,
          desc: `Tóm tắt nội dung nổi bật của học liệu dành cho cấp ${lvlName}...`,
          detail: 'Gợi ý cách sử dụng trong tiết dạy, cấu trúc tệp đính kèm, yêu cầu thiết bị...',
          defaultBook: 'Dùng chung nhiều bộ sách'
        };
        const titleEl = root.querySelector('#ru-title');
        const topicEl = root.querySelector('#ru-topic');
        const lessonLbl = root.querySelector('#ru-lesson-label');
        const lessonEl = root.querySelector('#ru-lesson');
        const kwEl = root.querySelector('#ru-keywords');
        const descEl = root.querySelector('#ru-desc');
        const detEl = root.querySelector('#ru-detail');
        const bookSel = root.querySelector('#ru-book');
        if (titleEl) titleEl.placeholder = h.title;
        if (topicEl) topicEl.placeholder = h.topic;
        if (lessonLbl) lessonLbl.textContent = h.lessonLabel;
        if (lessonEl) lessonEl.placeholder = h.lesson;
        if (kwEl) kwEl.placeholder = h.keywords;
        if (descEl) descEl.placeholder = h.desc;
        if (detEl) detEl.placeholder = h.detail;
        if (bookSel && !editingResource && (isUserChange || lvlName === 'Mầm non')) {
          const optExists = Array.from(bookSel.options).some((o) => o.value === h.defaultBook);
          if (optExists) bookSel.value = h.defaultBook;
        }
      };

      // Cascading Level -> Grade/Age -> Subject + Dynamic Level Placeholders
      const populateCascade = (lvlName, keepGrade = '', keepSubject = '', isUserChange = false) => {
        const meta = getLevelMeta(taxonomy, lvlName);
        selectedLevelName = meta.name;
        if (gradeLbl) gradeLbl.textContent = meta.gradeLabel || 'Lớp học / Độ tuổi';
        if (subjectLbl) subjectLbl.textContent = meta.subjectLabel || 'Môn học / Lĩnh vực';
        const grades = meta.grades || [];
        const subjects = meta.subjects || [];
        gradeSel.innerHTML = grades.map((g) => `<option value="${escapeHtml(g)}" ${g === keepGrade ? 'selected' : ''}>${escapeHtml(g)}</option>`).join('');
        subjectSel.innerHTML = subjects.map((sb) => `<option value="${escapeHtml(sb)}" ${sb === keepSubject ? 'selected' : ''}>${escapeHtml(sb)}</option>`).join('');
        if (!customCoverPicked && meta.image) {
          coverDataUrl = meta.image;
          if (coverImg) coverImg.src = coverDataUrl;
        }
        applyLevelPlaceholders(meta.name, isUserChange);
      };

      populateCascade(selectedLevelName, editingResource?.grade || presetGrade, editingResource?.subject || presetSubject, false);
      levelSel?.addEventListener('change', () => populateCascade(levelSel.value, '', '', true));

      const applyCoverImageFile = (file) => {
        if (!file || !file.type.startsWith('image/')) return;
        if (file.size > 1500 * 1024) { showToast('Ảnh bìa nên nhỏ hơn 1.5 MB.', 'warning'); return; }
        const reader = new FileReader();
        reader.onload = () => {
          coverDataUrl = reader.result;
          customCoverPicked = true;
          if (coverImg) coverImg.src = coverDataUrl;
          showToast('Đã cập nhật ảnh bìa học liệu!', 'success');
        };
        reader.readAsDataURL(file);
      };

      root.querySelector('#ru-cover-file')?.addEventListener('change', (e) => applyCoverImageFile(e.target.files?.[0]));
      root.querySelector('#ru-cover-reset')?.addEventListener('click', () => {
        customCoverPicked = false;
        const meta = getLevelMeta(taxonomy, levelSel.value);
        coverDataUrl = meta.image || './assets/images/logo.nhat.jpg';
        if (coverImg) coverImg.src = coverDataUrl;
      });

      const renderFileList = () => {
        if (!attachedFiles.length) {
          fileListEl.innerHTML = `<div class="text-muted" style="font-size:14.5px;">Chưa có tệp tải lên trực tiếp. Kéo thả tệp vào khung viền cam này hoặc bấm <strong>Chọn tệp từ máy tính</strong>.</div>`;
          return;
        }
        fileListEl.innerHTML = attachedFiles.map((f, idx) => `
          <div class="flex justify-between items-center flex-wrap gap-2" style="padding:8px 12px;border:1.5px solid var(--border-soft);border-radius:12px;background:#FFFFFF;margin-top:8px;">
            <div>
              <strong>📄 ${escapeHtml(f.name)}</strong>
              <span class="badge badge-featured" style="margin-left:6px;">${escapeHtml((f.ext || '').toUpperCase())}</span>
              <span class="badge badge-free">${escapeHtml(f.sizeLabel || '')}</span>
              <span class="badge" style="background:${f.storage === 'supabase' ? '#DCFCE7;color:#166534;' : '#FEF3C7;color:#92400E;'}">${f.storage === 'supabase' ? '☁ Supabase Storage' : '💾 Cục bộ IndexedDB'}</span>
              ${(f.ext === 'html' || f.ext === 'htm' || f.ext === 'zip') ? `<div style="font-size:13px;color:#B45309;margin-top:2px;">🛡 Tệp ${f.ext.toUpperCase()} sẽ được cách ly bảo mật khi xem trước.</div>` : ''}
            </div>
            <div class="flex gap-1">
              <button type="button" class="btn btn-secondary btn-sm ru-replace-f" data-idx="${idx}">Đổi tệp</button>
              <button type="button" class="btn btn-danger btn-sm ru-remove-f" data-idx="${idx}">Xóa</button>
            </div>
          </div>
        `).join('');

        fileListEl.querySelectorAll('.ru-replace-f').forEach((b) => {
          b.addEventListener('click', () => {
            replacingIndex = Number(b.dataset.idx);
            replaceInput?.click();
          });
        });
        fileListEl.querySelectorAll('.ru-remove-f').forEach((b) => {
          b.addEventListener('click', async () => {
            const idx = Number(b.dataset.idx);
            const [removed] = attachedFiles.splice(idx, 1);
            if (removed && !editingResource) await resourceStorage.removeFile(removed);
            renderFileList();
          });
        });
      };

      const processFiles = async (fileList, replaceIdx = -1) => {
        const arr = Array.from(fileList || []);
        if (!arr.length) return;
        uploadingCount += arr.length;
        progWrap.style.display = 'block';
        const messages = [];

        for (let i = 0; i < arr.length; i++) {
          const f = arr[i];
          const check = resourceStorage.validateFile(f);
          if (!check.ok) {
            messages.push(`<div class="notice notice-warning" style="padding:8px 12px;margin-bottom:6px;">❌ ${escapeHtml(check.error)}</div>`);
            continue;
          }
          progText.textContent = `Đang tải (${i + 1}/${arr.length}): ${f.name}`;
          progPct.textContent = '0%';
          progBar.style.width = '0%';
          try {
            const stored = await resourceStorage.storeFile(f, (pct) => {
              progPct.textContent = `${pct}%`;
              progBar.style.width = `${pct}%`;
            });
            if (replaceIdx >= 0 && replaceIdx < attachedFiles.length) {
              attachedFiles[replaceIdx] = stored;
              replaceIdx = -1;
            } else {
              attachedFiles.push(stored);
            }
            messages.push(
              stored.cloudWarning
                ? `<div class="notice notice-warning" style="padding:8px 12px;margin-bottom:6px;">✅ Đã lưu "${escapeHtml(stored.name)}" (${escapeHtml(stored.sizeLabel)}) vào IndexedDB. ⚠️ ${escapeHtml(stored.cloudWarning)}</div>`
                : `<div class="notice notice-success" style="padding:8px 12px;margin-bottom:6px;">✅ Đã tải thành công "${escapeHtml(stored.name)}" (${escapeHtml(stored.sizeLabel)}) ${stored.storage === 'supabase' ? 'lên Supabase Storage' : 'vào kho IndexedDB cục bộ'}!</div>`
            );
          } catch (err) {
            messages.push(`<div class="notice notice-warning" style="padding:8px 12px;margin-bottom:6px;">❌ Tải tệp "${escapeHtml(f.name)}" thất bại: ${escapeHtml(err.message)}</div>`);
          }
        }

        uploadingCount = Math.max(0, uploadingCount - arr.length);
        setTimeout(() => { if (uploadingCount === 0) progWrap.style.display = 'none'; }, 700);
        feedbackEl.innerHTML = messages.join('');
        renderFileList();
      };

      root.querySelector('#ru-file-input')?.addEventListener('change', (e) => {
        processFiles(e.target.files);
        e.target.value = '';
      });
      replaceInput?.addEventListener('change', (e) => {
        if (e.target.files?.[0]) processFiles([e.target.files[0]], replacingIndex);
        replacingIndex = -1;
        e.target.value = '';
      });

      const dropZone = root.querySelector('#ru-file-dropzone');
      if (dropZone) {
        ['dragenter', 'dragover'].forEach((ev) => dropZone.addEventListener(ev, (e) => { e.preventDefault(); dropZone.style.background = '#FFEDD5'; }));
        ['dragleave', 'drop'].forEach((ev) => dropZone.addEventListener(ev, (e) => { e.preventDefault(); dropZone.style.background = ''; }));
        dropZone.addEventListener('drop', (e) => processFiles(e.dataTransfer?.files));
      }

      const coverDrop = root.querySelector('#ru-cover-drop');
      if (coverDrop) {
        ['dragenter', 'dragover'].forEach((ev) => coverDrop.addEventListener(ev, (e) => { e.preventDefault(); coverDrop.style.background = '#FFEDD5'; }));
        ['dragleave', 'drop'].forEach((ev) => coverDrop.addEventListener(ev, (e) => { e.preventDefault(); coverDrop.style.background = '#FFF7ED'; }));
        coverDrop.addEventListener('drop', (e) => applyCoverImageFile(e.dataTransfer?.files?.[0]));
      }

      // Clipboard paste image support
      root.querySelector('#res-upload-form')?.addEventListener('paste', (e) => {
        const items = e.clipboardData?.items || [];
        for (const it of items) {
          if (it.type.startsWith('image/')) {
            const imgFile = it.getAsFile();
            if (imgFile) {
              if (!customCoverPicked) applyCoverImageFile(imgFile);
              else processFiles([imgFile]);
              break;
            }
          }
        }
      });

      // Links list management
      const platSel = root.querySelector('#ru-link-platform');
      const hintEl = root.querySelector('#ru-link-hint');
      platSel?.addEventListener('change', () => {
        const found = EXTERNAL_LINK_PLATFORMS.find((p) => p.label === platSel.value);
        if (hintEl && found) hintEl.textContent = `💡 Gợi ý: ${found.hint}`;
      });

      const renderLinksList = () => {
        if (!attachedLinks.length) {
          linksListEl.innerHTML = `<div class="text-muted" style="font-size:14px;">Chưa gắn đường dẫn ngoài nào. Bạn có thể thêm nhiều link Google Drive, Canva, YouTube, AI Studio...</div>`;
          return;
        }
        linksListEl.innerHTML = attachedLinks.map((l, idx) => `
          <div class="flex justify-between items-center flex-wrap gap-2" style="padding:7px 10px;border:1px solid var(--border-subtle);border-radius:10px;margin-top:6px;background:#FFF7ED;">
            <div style="min-width:0;flex:1;">
              <span class="badge badge-featured">${escapeHtml(l.platform)}</span>
              <strong style="margin-left:6px;">${escapeHtml(l.label || l.platform)}</strong>
              <div class="text-muted" style="font-size:13.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escapeHtml(l.url)}</div>
            </div>
            <button type="button" class="btn btn-danger btn-sm ru-del-link" data-idx="${idx}">Xóa</button>
          </div>
        `).join('');
        linksListEl.querySelectorAll('.ru-del-link').forEach((b) => {
          b.addEventListener('click', () => {
            attachedLinks.splice(Number(b.dataset.idx), 1);
            renderLinksList();
          });
        });
      };

      const addPendingLinkIfTyped = () => {
        const urlIn = root.querySelector('#ru-link-url');
        const lblIn = root.querySelector('#ru-link-label');
        const rawUrl = extractCleanUrl(urlIn?.value || '');
        if (!rawUrl) return { ok: true, added: false };
        if (!/^https?:\/\/[^\s/$.?#].[^\s]*$/i.test(rawUrl)) {
          return { ok: false, error: 'Đường dẫn ngoài chưa đúng định dạng (ví dụ: https://drive.google.com/...).' };
        }
        attachedLinks.push({
          platform: platSel?.value || 'Website',
          label: (lblIn?.value || '').trim() || platSel?.value || 'Đường dẫn học liệu',
          url: rawUrl
        });
        urlIn.value = '';
        lblIn.value = '';
        renderLinksList();
        return { ok: true, added: true };
      };

      wirePasteLinkInput(root.querySelector('#ru-link-url'), root.querySelector('#ru-paste-link-btn'));
      root.querySelector('#ru-link-url')?.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          const resAdd = addPendingLinkIfTyped();
          if (!resAdd.ok) showToast(resAdd.error, 'error');
        }
      });

      root.querySelector('#ru-add-link-btn')?.addEventListener('click', () => {
        const resAdd = addPendingLinkIfTyped();
        if (!resAdd.ok) showToast(resAdd.error, 'error');
        else if (!resAdd.added) showToast('Vui lòng dán đường dẫn URL trước khi bấm + Thêm.', 'warning');
      });

      renderFileList();
      renderLinksList();

      if (focusFiles) {
        setTimeout(() => dropZone?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 150);
      }

      root.querySelector('#res-upload-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (uploadingCount > 0) {
          showToast('Vui lòng đợi quá trình tải tệp hoàn tất!', 'warning');
          return;
        }
        if (!root.querySelector('#ru-privacy-cb')?.checked) {
          showToast('Vui lòng xác nhận học liệu không chứa dữ liệu cá nhân học sinh hoặc thông tin nội bộ mật.', 'warning');
          return;
        }
        const linkAddRes = addPendingLinkIfTyped();
        if (!linkAddRes.ok) {
          showToast(linkAddRes.error, 'error');
          return;
        }
        if (!attachedFiles.length && !attachedLinks.length) {
          showToast('Vui lòng tải lên ít nhất 1 tệp học liệu HOẶC thêm ít nhất 1 đường dẫn chia sẻ hợp lệ!', 'warning', 4500);
          return;
        }

        const primaryLink = attachedLinks[0]?.url || attachedFiles[0]?.publicUrl || '';
        const videoLink = attachedLinks.find((l) => /youtube|youtu\.be|mp4|webm/i.test(`${l.platform} ${l.url}`))?.url
          || attachedFiles.find((f) => ['mp4', 'webm'].includes(f.ext))?.publicUrl || '';
        const totalSizeBytes = attachedFiles.reduce((sum, f) => sum + Number(f.size || 0), 0);
        const fileExts = [...new Set(attachedFiles.map((f) => (f.ext || '').toUpperCase()).filter(Boolean))];
        const statusVal = isAdmin ? (root.querySelector('#ru-status')?.value || 'published') : 'pending';
        const isPaid = root.querySelector('#ru-paid')?.value === 'paid';
        const price = isPaid ? Math.max(0, Number(root.querySelector('#ru-price')?.value) || 0) : 0;

        const record = {
          id: editingResource ? editingResource.id : 'res-' + Date.now(),
          title: root.querySelector('#ru-title').value.trim(),
          coverUrl: coverDataUrl,
          level: levelSel.value,
          grade: gradeSel.value,
          subject: subjectSel.value,
          bookSeries: root.querySelector('#ru-book').value,
          semester: root.querySelector('#ru-sem').value,
          weekNo: root.querySelector('#ru-week').value,
          topic: root.querySelector('#ru-topic').value.trim(),
          lessonName: root.querySelector('#ru-lesson').value.trim(),
          resourceType: root.querySelector('#ru-type').value,
          format: fileExts.length ? fileExts.join(', ') : (attachedLinks[0]?.platform || root.querySelector('#ru-type').value),
          size: totalSizeBytes > 0 ? resourceStorage.formatFileSize(totalSizeBytes) : `${attachedLinks.length} liên kết ngoài`,
          desc: root.querySelector('#ru-desc').value.trim(),
          detailIntro: root.querySelector('#ru-detail').value.trim(),
          author: root.querySelector('#ru-author').value.trim() || 'AI MASTER 360',
          source: root.querySelector('#ru-source').value.trim(),
          keywords: root.querySelector('#ru-keywords').value.trim(),
          files: attachedFiles,
          links: attachedLinks,
          url: primaryLink,
          videoUrl: videoLink,
          qrImageUrl: qrDataUrl,
          isPaid,
          price,
          status: statusVal,
          views: Number(editingResource?.views || 0),
          downloads: Number(editingResource?.downloads || 0),
          submittedBy: editingResource?.submittedBy || s.user?.id || '',
          storageType: attachedFiles.some((f) => f.storage === 'supabase')
            ? 'supabase'
            : (attachedFiles.length ? 'indexeddb' : 'external-link'),
          createdAt: editingResource?.createdAt || new Date().toISOString(),
          updatedAt: new Date().toLocaleDateString('vi-VN')
        };

        store.update((st) => {
          if (editingResource) {
            const i = st.resources.findIndex((x) => x.id === editingResource.id);
            if (i >= 0) st.resources[i] = record;
            else st.resources.unshift(record);
          } else {
            st.resources.unshift(record);
          }
        });

        let cloudMsg = '';
        try {
          const syncRes = await supabaseService.adminUpsertResource(record);
          if (syncRes?.ok) {
            cloudMsg = ' & đã đồng bộ trực tuyến lên Supabase';
          }
        } catch (err) {
          cloudMsg = ` (đã lưu thực tế trên máy này; đồng bộ Supabase cần kiểm tra lại: ${err.message})`;
        }

        showToast(
          statusVal === 'pending'
            ? `Đã gửi học liệu "${record.title}" vào danh sách Chờ duyệt${cloudMsg}!`
            : `Đã lưu học liệu "${record.title}" vào ${record.level} · ${record.grade} · ${record.subject}${cloudMsg}!`,
          'success',
          4800
        );
        close();
        if (typeof onSaved === 'function') onSaved(record);
      });
    }
  });
}

/**
 * ADMIN MOVE RESOURCE TO ANOTHER LEVEL / GRADE / SUBJECT FOLDER MODAL
 */
export function openMoveResourceModal(res, onMoved) {
  if (!res || !isResourceAdmin()) {
    showToast('Chỉ Quản trị viên mới có quyền di chuyển thư mục học liệu.', 'error');
    return;
  }
  const taxonomy = store.getState().resourceTaxonomy || DEFAULT_RESOURCE_TAXONOMY;
  const levels = taxonomy.levels || DEFAULT_RESOURCE_TAXONOMY.levels;
  const curMeta = getLevelMeta(taxonomy, res.level);

  openModal({
    title: `Di chuyển thư mục: ${res.title}`,
    size: 'md',
    bodyHtml: `
      <form id="rm-move-form">
        <div class="form-group">
          <label class="form-label">Chọn Cấp học đích</label>
          <select id="rm-level" class="form-select">
            ${levels.map((l) => `<option value="${escapeHtml(l.name)}" ${l.name === curMeta.name ? 'selected' : ''}>${escapeHtml(l.name)}</option>`).join('')}
          </select>
        </div>
        <div class="form-group">
          <label class="form-label" id="rm-grade-lbl">${escapeHtml(curMeta.gradeLabel || 'Lớp / Độ tuổi')}</label>
          <select id="rm-grade" class="form-select"></select>
        </div>
        <div class="form-group">
          <label class="form-label" id="rm-subj-lbl">${escapeHtml(curMeta.subjectLabel || 'Môn / Lĩnh vực')}</label>
          <select id="rm-subj" class="form-select"></select>
        </div>
        <div class="form-group">
          <label class="form-label">Loại học liệu</label>
          <select id="rm-type" class="form-select">
            ${RESOURCE_TYPES.map((t) => `<option ${(res.resourceType || res.format) === t ? 'selected' : ''}>${escapeHtml(t)}</option>`).join('')}
          </select>
        </div>
        <button type="submit" class="btn btn-primary w-full">${iconSvg('check', 16)} Xác nhận di chuyển</button>
      </form>
    `,
    onMount: (root, close) => {
      const lSel = root.querySelector('#rm-level');
      const gSel = root.querySelector('#rm-grade');
      const sSel = root.querySelector('#rm-subj');
      const populate = (lvlName, keepG = '', keepS = '') => {
        const m = getLevelMeta(taxonomy, lvlName);
        root.querySelector('#rm-grade-lbl').textContent = m.gradeLabel || 'Lớp / Độ tuổi';
        root.querySelector('#rm-subj-lbl').textContent = m.subjectLabel || 'Môn / Lĩnh vực';
        gSel.innerHTML = (m.grades || []).map((g) => `<option value="${escapeHtml(g)}" ${g === keepG ? 'selected' : ''}>${escapeHtml(g)}</option>`).join('');
        sSel.innerHTML = (m.subjects || []).map((sb) => `<option value="${escapeHtml(sb)}" ${sb === keepS ? 'selected' : ''}>${escapeHtml(sb)}</option>`).join('');
      };
      populate(curMeta.name, res.grade, res.subject);
      lSel.addEventListener('change', () => populate(lSel.value));

      root.querySelector('#rm-move-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        let updated = null;
        store.update((st) => {
          const item = st.resources.find((x) => x.id === res.id);
          if (item) {
            item.level = lSel.value;
            item.grade = gSel.value;
            item.subject = sSel.value;
            item.resourceType = root.querySelector('#rm-type').value;
            item.updatedAt = new Date().toLocaleDateString('vi-VN');
            updated = { ...item };
          }
        });
        if (updated) {
          try { await supabaseService.adminUpsertResource(updated); } catch { /* ignore */ }
          showToast(`Đã di chuyển "${updated.title}" sang ${updated.level} → ${updated.grade} → ${updated.subject}!`, 'success');
        }
        close();
        if (typeof onMoved === 'function') onMoved(updated);
      });
    }
  });
}
