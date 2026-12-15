/**
 * AI MASTER 360 - Portal Cover Media Helper (External Links, Scannable QR Codes & Embedded Videos)
 * Zero external dependencies. Uses local QR SVG generator + safe YouTube / Google Drive / MP4 embed parsing.
 */
import { renderQRSvg } from './qr.js';
import { escapeHtml, openModal, copyToClipboard, showToast } from './ui.js';
import { iconSvg } from './icons.js';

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
  const direct = String(item.youtubeUrl || item.videoUrl || '').trim();
  if (/^https?:\/\//i.test(direct)) return direct;
  const fallback = String(item.url || item.websiteUrl || '').trim();
  if (/youtu\.?be|vimeo\.com|\.mp4(\?|$)|\.webm(\?|$)/i.test(fallback)) return fallback;
  return '';
}

export function getVideoEmbedInfo(rawUrl = '') {
  const url = String(rawUrl || '').trim();
  if (!/^https?:\/\//i.test(url)) return null;

  // YouTube (watch?v=, youtu.be/, shorts/, embed/)
  const ytMatch = url.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
  if (ytMatch) {
    return { type: 'iframe', src: `https://www.youtube.com/embed/${ytMatch[1]}?rel=0`, label: 'YouTube' };
  }

  // Google Drive file preview
  const gdMatch = url.match(/drive\.google\.com\/file\/d\/([A-Za-z0-9_-]+)/);
  if (gdMatch) {
    return { type: 'iframe', src: `https://drive.google.com/file/d/${gdMatch[1]}/preview`, label: 'Google Drive Video' };
  }

  // Direct MP4 / WebM video
  if (/\.(mp4|webm|ogg)(\?.*)?$/i.test(url)) {
    return { type: 'video', src: url, label: 'Video trực tiếp' };
  }

  return { type: 'link', src: url, label: 'Liên kết Video ngoài' };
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
    // Strip query string if URL exceeds QR v6 byte budget (~130 bytes)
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

export function openVideoModal({ title = 'Video hướng dẫn & học liệu', videoUrl = '', desc = '' }) {
  const info = getVideoEmbedInfo(videoUrl);
  if (!info) {
    showToast('Chưa gắn đường dẫn Video hợp lệ.', 'warning');
    return;
  }

  let playerHtml = '';
  if (info.type === 'iframe') {
    playerHtml = `
      <div style="position:relative;padding-bottom:56.25%;height:0;overflow:hidden;border-radius:14px;border:2px solid var(--border-orange);background:#1C1917;">
        <iframe src="${escapeHtml(info.src)}" title="${escapeHtml(title)}" style="position:absolute;top:0;left:0;width:100%;height:100%;border:0;" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
      </div>
    `;
  } else if (info.type === 'video') {
    playerHtml = `
      <video controls style="width:100%;max-height:66vh;border-radius:14px;border:2px solid var(--border-orange);background:#000;">
        <source src="${escapeHtml(info.src)}" />
      </video>
    `;
  } else {
    playerHtml = `
      <div class="notice notice-info">
        Video nằm trên nền tảng ngoài (<strong>${escapeHtml(videoUrl)}</strong>). Nhấn nút bên dưới để xem trực tiếp trong thẻ mới.
      </div>
    `;
  }

  openModal({
    title: `Video – ${title}`,
    size: 'xl',
    bodyHtml: `
      ${desc ? `<p class="text-muted mb-2">${escapeHtml(desc)}</p>` : ''}
      ${playerHtml}
      <div class="flex flex-wrap gap-2 justify-between items-center mt-3">
        <span class="badge badge-featured">${iconSvg('video', 14)} ${escapeHtml(info.label)}</span>
        <div class="flex flex-wrap gap-2">
          <a href="${escapeHtml(videoUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">${iconSvg('external', 15)} Mở Video trên trang gốc</a>
          <button type="button" class="btn btn-secondary btn-sm" id="portal-vid-copy">${iconSvg('copy', 15)} Sao chép Link Video</button>
        </div>
      </div>
    `,
    onMount: (root) => {
      root.querySelector('#portal-vid-copy')?.addEventListener('click', () => {
        copyToClipboard(videoUrl, 'Đã sao chép đường dẫn Video!');
      });
    }
  });
}
