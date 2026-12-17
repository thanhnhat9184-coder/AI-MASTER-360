/**
 * AI MASTER 360 - Reusable Tool Card Component (Unified SVG Icons + Live Sample Preview & Free Trial UX)
 */
import { store } from '../store.js';
import { escapeHtml, copyToClipboard, openModal, showToast } from '../utils/ui.js';
import { iconSvg, getToolSvgName } from '../utils/icons.js';
import { openUpgradeModal } from './pricingModal.js';
import { getPrimaryExternalLink, getItemVideoUrl, hasItemGuideVideo, getVideoEmbedInfo, getItemAudioUrl, hasItemAudio, openQrModal, openVideoModal, openAudioModal } from '../utils/portalMedia.js';

export function getModeBadgeHtml(mode) {
  switch (mode) {
    case 'browser':
      return `<span class="badge badge-browser" title="Chạy trực tiếp trên trình duyệt, dùng thử ngay không tốn phí">${iconSvg('check', 13)} Dùng thử ngay · Miễn phí</span>`;
    case 'manual-ai':
      return `<span class="badge badge-api" title="Xem mẫu & dùng thử miễn phí; hỗ trợ kết nối Gemini AI trực tiếp">${iconSvg('sparkles', 13)} Dùng thử mẫu · Hỗ trợ AI</span>`;
    case 'server-needed':
      return `<span class="badge badge-server" title="Yêu cầu cấu hình máy chủ hoặc dịch vụ bên ngoài">${iconSvg('cpu', 13)} Cần cấu hình máy chủ</span>`;
    case 'external':
      return `<span class="badge badge-new" title="Mở ứng dụng hoặc liên kết bên ngoài">${iconSvg('external', 13)} Ứng dụng liên kết</span>`;
    default:
      return `<span class="badge badge-browser">${iconSvg('check', 13)} Dùng thử ngay</span>`;
  }
}

export function getTagBadgeHtml(tag) {
  const map = {
    'Miễn phí': 'badge-free',
    'Dùng thử': 'badge-free',
    'Mới': 'badge-new',
    'Nổi bật': 'badge-featured',
    'Nâng cao': 'badge-pro',
    'Trả phí': 'badge-pro'
  };
  return `<span class="badge ${map[tag] || 'badge-free'}">${escapeHtml(tag)}</span>`;
}

/**
 * Generates an authentic, formatted visual sample output for the "Xem mẫu thực tế" modal
 * tailored to each tool category so visitors can inspect real output before launching.
 */
function buildSamplePreviewHtml(tool) {
  const hay = `${tool.id || ''} ${tool.name || ''} ${tool.category || ''}`.toLowerCase();

  if (hay.includes('hành chính') || hay.includes('công văn') || hay.includes('nghị định') || hay.includes('nđ 30') || hay.includes('tham mưu') || hay.includes('văn phòng ai')) {
    return `
      <div style="background:#FFFFFF;color:#1F1610;border:1.5px solid #FDBA74;border-radius:12px;padding:18px;font-size:15px;line-height:1.55;box-shadow:inset 0 0 0 1px #FFF7ED;">
        <div style="display:flex;justify-content:space-between;text-align:center;font-size:13.5px;margin-bottom:10px;gap:12px;">
          <div style="flex:1;">UBND TỈNH / SỞ GD&amp;ĐT<br/><strong>TRƯỜNG / ĐƠN VỊ BAN HÀNH</strong><br/>Số: .../CV-ĐV</div>
          <div style="flex:1.2;"><strong>CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</strong><br/><strong>Độc lập - Tự do - Hạnh phúc</strong><br/><em>Địa danh, ngày ... tháng ... năm 2026</em></div>
        </div>
        <div style="text-align:center;font-weight:700;text-transform:uppercase;color:#C2410C;margin:8px 0;">MẪU VĂN BẢN CHUẨN NGHỊ ĐỊNH 30/2020/NĐ-CP</div>
        <p style="margin:6px 0;"><strong>Trích yếu:</strong> V/v triển khai nhiệm vụ trọng tâm ứng dụng công nghệ số trong đơn vị.</p>
        <p style="margin:6px 0;">• Hỗ trợ chỉnh sửa trực tiếp hai cột (Xem trước A4 bên trái · Nhập liệu bên phải), kiểm tra lỗi thể thức tự động và <strong>xuất tệp Word (.docx) thật</strong> chỉ bằng 1 cú nhấp.</p>
      </div>
    `;
  }

  if (hay.includes('trò chơi') || hay.includes('vòng quay') || hay.includes('đua') || hay.includes('rung chuông') || hay.includes('triệu phú') || hay.includes('kéo co') || hay.includes('ô chữ') || hay.includes('mảnh ghép') || hay.includes('tiện ích')) {
    return `
      <div style="background:linear-gradient(135deg,#FFF7ED,#FFEDD5);color:#292524;border:1.5px solid #FB923C;border-radius:12px;padding:16px;">
        <div style="font-weight:700;color:#C2410C;margin-bottom:6px;">Xem trước trải nghiệm lớp học trực tiếp:</div>
        <ul style="margin:0;padding-left:20px;line-height:1.65;">
          <li><strong>Chạy ngay trên máy chiếu / toàn màn hình thật</strong>, không cần cài phần mềm.</li>
          <li><strong>Tùy biến riêng:</strong> Nhập danh sách học sinh, câu hỏi, ảnh minh họa và chọn thời gian suy nghĩ (5–60 giây) kèm nút <strong>Bắt đầu</strong>.</li>
          <li><strong>Hiệu ứng sinh động:</strong> Âm thanh đúng/sai/hết giờ/chiến thắng, pháo hoa ăn mừng, không tự lộ đáp án khi hết giờ và lưu/nhập bộ câu hỏi <code>.json</code>.</li>
        </ul>
      </div>
    `;
  }

  if (hay.includes('đề thi') || hay.includes('7991') || hay.includes('giáo án') || hay.includes('mầm non') || hay.includes('chủ nhiệm') || hay.includes('giáo dục')) {
    return `
      <div style="background:#FFFFFF;color:#1F1610;border:1.5px solid #FDBA74;border-radius:12px;padding:16px;font-size:15px;line-height:1.6;">
        <div style="font-weight:700;color:#C2410C;text-align:center;margin-bottom:8px;">MẪU SẢN PHẨM ĐẦU RA – GIÁO DỤC SỐ (GDPT 2018)</div>
        <p style="margin:4px 0;"><strong>I. Mục tiêu bài học:</strong> Phẩm chất, năng lực chung &amp; năng lực đặc thù bám sát bộ sách KNTT / CTST / Cánh Diều.</p>
        <p style="margin:4px 0;"><strong>II. Tiến trình 4 hoạt động:</strong> (1) Khởi động → (2) Hình thành kiến thức → (3) Luyện tập → (4) Vận dụng kèm phiếu học tập.</p>
        <p style="margin:4px 0;"><strong>III. Tiện ích đi kèm:</strong> Chỉnh sửa trực tiếp, xuất Word chuẩn <em>Times New Roman</em> hoặc bấm <strong>Soạn chi tiết bằng AI Gemini</strong>.</p>
      </div>
    `;
  }

  return `
    <div style="background:linear-gradient(135deg,#FFF7ED,#FEF3C7);color:#292524;border:1.5px solid #F59E0B;border-radius:12px;padding:16px;">
      <div style="font-weight:700;color:#C2410C;margin-bottom:6px;">Xem trước tính năng nổi bật của "${escapeHtml(tool.name)}":</div>
      <p style="margin:0 0 8px;">${escapeHtml(tool.desc)}</p>
      <div style="font-size:14.5px;color:#78350F;">✓ Dùng thử miễn phí trực tiếp trên trình duyệt · ✓ Không yêu cầu đăng nhập trước · ✓ Xuất kết quả chuẩn Tiếng Việt Times New Roman.</div>
    </div>
  `;
}

export function renderToolCard(tool) {
  const isFav = store.isFavorite(tool.id);
  const isSignedIn = Boolean(store.getState().user?.signedIn);
  const badgesHtml = (tool.badges || ['Miễn phí']).map(getTagBadgeHtml).join('');
  const bg = tool.color || '#FFEDD5';
  const svgName = tool.svg || getToolSvgName(tool);
  const titleStyle = tool.titleColor ? `style="color:${escapeHtml(tool.titleColor)};"` : '';
  const priceTag = Number(tool.price || 0) > 0
    ? `<span class="badge badge-pro">${Number(tool.price).toLocaleString('vi-VN')} đ</span>`
    : '';
  const extLink = getPrimaryExternalLink(tool);
  const vidLink = getItemVideoUrl(tool);
  const hasVideo = hasItemGuideVideo(tool);
  const vidInfo = hasVideo ? getVideoEmbedInfo(vidLink, tool.videoFileMeta || null) : null;
  const hasAudio = hasItemAudio(tool);
  const hasQr = Boolean(extLink || tool.qrImageUrl);
  const startLabel = extLink ? 'Mở Link' : (isSignedIn ? 'Bắt đầu' : 'Dùng thử');

  return `
    <article class="tool-card" data-tool-id="${escapeHtml(tool.id)}">
      <div>
        <div class="tool-card-top">
          <div class="tool-icon-box" style="background:${escapeHtml(bg)};color:#C2410C;overflow:hidden;">
            ${tool.avatarUrl ? `<img src="${escapeHtml(tool.avatarUrl)}" alt="${escapeHtml(tool.name)}" style="width:100%;height:100%;object-fit:cover;" />` : iconSvg(svgName, 26)}
          </div>
          <div class="tool-badges">${badgesHtml}${priceTag}</div>
        </div>
        <h3 class="tool-title" ${titleStyle}>${escapeHtml(tool.name)}</h3>
        <p class="tool-desc">${escapeHtml(tool.desc)}</p>
        <div class="tool-meta-line">
          ${getModeBadgeHtml(tool.mode || (extLink ? 'external' : 'browser'))}
          ${tool.category ? `<span class="badge" style="background:var(--surface-alt);color:var(--text-muted);border:1px solid var(--border-subtle);">${escapeHtml(tool.category)}</span>` : ''}
          ${hasVideo ? `<span class="badge badge-featured">${iconSvg('video', 12)} ${escapeHtml(vidInfo?.label || 'Video hướng dẫn')}</span>` : ''}
          ${hasAudio ? `<span class="badge badge-new">${iconSvg('volume2', 12)} Âm thanh</span>` : ''}
          ${hasQr ? `<span class="badge badge-free">${iconSvg('qrCode', 12)} Mã QR</span>` : ''}
        </div>
      </div>
      <div class="tool-actions">
        <button type="button" class="btn btn-primary btn-sm btn-start" data-action="start-tool" data-id="${escapeHtml(tool.id)}">${iconSvg(extLink ? 'external' : 'play', 15)} ${startLabel}</button>
        ${hasQr ? `<button type="button" class="btn btn-gold btn-sm" data-action="qr-tool" data-id="${escapeHtml(tool.id)}" title="Hiển thị Mã QR truy cập nhanh">${iconSvg('qrCode', 15)} Mã QR</button>` : ''}
        ${hasVideo ? `<button type="button" class="btn btn-secondary btn-sm" data-action="video-tool" data-id="${escapeHtml(tool.id)}" title="Xem Video hướng dẫn sử dụng">${iconSvg('video', 15)} Video HD</button>` : (!hasQr ? `<button type="button" class="btn btn-secondary btn-sm" data-action="guide-tool" data-id="${escapeHtml(tool.id)}" title="Xem mẫu thực tế & hướng dẫn sử dụng">${iconSvg('eye', 15)} Xem mẫu</button>` : '')}
        ${hasAudio ? `<button type="button" class="btn btn-secondary btn-sm" data-action="audio-tool" data-id="${escapeHtml(tool.id)}" title="Nghe Âm thanh / Nhạc nền đi kèm">${iconSvg('volume2', 15)} Nghe</button>` : ''}
        <button type="button" class="tool-icon-action ${isFav ? 'favorited' : ''}" data-action="fav-tool" data-id="${escapeHtml(tool.id)}" title="${isFav ? 'Bỏ yêu thích' : 'Lưu yêu thích'}" aria-label="Lưu yêu thích">${isFav ? iconSvg('heartFilled', 17) : iconSvg('heart', 17)}</button>
        <button type="button" class="tool-icon-action" data-action="share-tool" data-id="${escapeHtml(tool.id)}" title="Chia sẻ đường dẫn" aria-label="Chia sẻ đường dẫn">${iconSvg('share', 17)}</button>
      </div>
    </article>
  `;
}

export function bindToolCardEvents(container, toolList, onFavoriteChange) {
  const lookup = new Map(toolList.map((t) => [t.id, t]));
  container.querySelectorAll('[data-action="start-tool"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tool = lookup.get(btn.dataset.id);
      if (!tool) return;
      launchTool(tool);
    });
  });

  container.querySelectorAll('[data-action="qr-tool"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tool = lookup.get(btn.dataset.id);
      if (!tool) return;
      openQrModal({
        title: tool.name,
        url: getPrimaryExternalLink(tool),
        qrImageUrl: tool.qrImageUrl || '',
        desc: tool.desc
      });
    });
  });

  container.querySelectorAll('[data-action="video-tool"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tool = lookup.get(btn.dataset.id);
      if (!tool) return;
      openVideoModal({
        title: tool.name,
        videoUrl: getItemVideoUrl(tool),
        videoFileMeta: tool.videoFileMeta || null,
        desc: tool.desc
      });
    });
  });

  container.querySelectorAll('[data-action="audio-tool"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tool = lookup.get(btn.dataset.id);
      if (!tool) return;
      openAudioModal({
        title: tool.name,
        audioUrl: getItemAudioUrl(tool),
        audioFileMeta: tool.audioFileMeta || null,
        desc: tool.desc
      });
    });
  });

  container.querySelectorAll('[data-action="guide-tool"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tool = lookup.get(btn.dataset.id);
      if (!tool) return;
      const isPaid = Number(tool.price || 0) > 0 || tool.accessType === 'paid';
      const links = [
        tool.websiteUrl && { label: 'Mở Website', url: tool.websiteUrl },
        tool.aiStudioUrl && { label: 'Mở Google AI Studio', url: tool.aiStudioUrl },
        tool.driveUrl && { label: 'Mở Google Drive', url: tool.driveUrl },
        tool.youtubeUrl && { label: 'Xem Video YouTube', url: tool.youtubeUrl }
      ].filter(Boolean);

      openModal({
        title: `Xem mẫu & Dùng thử: ${tool.name}`,
        size: 'lg',
        bodyHtml: `
          <div class="mb-2 flex flex-wrap gap-2 items-center">
            ${getModeBadgeHtml(tool.mode || 'browser')}
            <span class="badge badge-free">${iconSvg('eye', 13)} Chế độ Xem trước &amp; Dùng thử</span>
            ${isPaid ? `<span class="badge badge-pro">Bản đầy đủ: ${Number(tool.price || 0).toLocaleString('vi-VN')} đ</span>` : ''}
          </div>

          ${buildSamplePreviewHtml(tool)}

          <div class="mt-3">
            ${tool.guide ? `<div class="card-soft mb-2"><strong>Hướng dẫn sử dụng nhanh:</strong><div style="white-space:pre-wrap;margin-top:4px;">${escapeHtml(tool.guide)}</div></div>` : `
              <p style="margin-bottom:6px;"><strong>3 bước sử dụng thử ngay (Không cần đăng ký):</strong></p>
              <ol style="padding-left:22px;line-height:1.65;margin-top:0;">
                <li>Nhấn nút <strong>Dùng thử ngay</strong> bên dưới để mở trực tiếp không gian làm việc.</li>
                <li>Nhập chủ đề, danh sách lớp hoặc nội dung văn bản thực tế của bạn.</li>
                <li>Chỉnh sửa trực tiếp, chạy toàn màn hình hoặc tải xuống tệp Word / DOCX / CSV / HTML.</li>
              </ol>
            `}
          </div>

          ${tool.promptText ? `
            <div class="form-group">
              <label class="form-label">Nội dung Prompt đi kèm</label>
              <textarea class="form-textarea" style="min-height:90px;" readonly>${escapeHtml(tool.promptText)}</textarea>
              <button type="button" class="btn btn-secondary btn-sm mt-1" id="modal-copy-tool-prompt">${iconSvg('copy', 14)} Sao chép Prompt</button>
            </div>
          ` : ''}
          ${links.length ? `<div class="flex flex-wrap gap-2 mb-2">${links.map((l) => `<a href="${escapeHtml(l.url)}" target="_blank" rel="noopener noreferrer" class="btn btn-gold btn-sm">${iconSvg('external', 14)} ${l.label}</a>`).join('')}</div>` : ''}
          ${tool.resourceFileName ? `<p class="text-muted"><strong>Tệp học liệu đính kèm:</strong> ${escapeHtml(tool.resourceFileName)}</p>` : ''}

          <div class="flex gap-2 mt-3 flex-wrap">
            <button type="button" class="btn btn-primary" id="modal-launch-tool-btn">${iconSvg('play', 16)} Dùng thử ngay (Không cần đăng nhập)</button>
            <a href="#tai-khoan" class="btn btn-gold" onclick="document.getElementById('modal-root').innerHTML=''">${iconSvg('user', 16)} Đăng ký miễn phí để lưu dữ liệu</a>
            ${isPaid ? `<a href="#cua-hang" class="btn btn-secondary" onclick="document.getElementById('modal-root').innerHTML=''">Mở khóa bản đầy đủ</a>` : ''}
          </div>
        `,
        onMount: (root, close) => {
          root.querySelector('#modal-launch-tool-btn')?.addEventListener('click', () => {
            close();
            launchTool(tool);
          });
          root.querySelector('#modal-copy-tool-prompt')?.addEventListener('click', () => {
            copyToClipboard(tool.promptText, 'Đã sao chép Prompt của công cụ!');
          });
        }
      });
    });
  });

  container.querySelectorAll('[data-action="fav-tool"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tool = lookup.get(btn.dataset.id);
      if (!tool) return;
      const added = store.toggleFavorite({
        id: tool.id,
        name: tool.name,
        category: tool.category || 'Công cụ',
        route: tool.route || '#trang-chu',
        icon: tool.icon || '★'
      });
      btn.classList.toggle('favorited', added);
      btn.innerHTML = added ? iconSvg('heartFilled', 17) : iconSvg('heart', 17);
      showToast(added ? `Đã lưu "${tool.name}" vào mục Yêu thích.` : `Đã bỏ lưu "${tool.name}".`, 'success');
      if (typeof onFavoriteChange === 'function') onFavoriteChange();
    });
  });

  container.querySelectorAll('[data-action="share-tool"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tool = lookup.get(btn.dataset.id);
      if (!tool) return;
      const base = window.location.href.split('#')[0];
      const shareUrl = tool.externalUrl ? tool.externalUrl : `${base}${tool.route || '#trang-chu'}`;
      copyToClipboard(shareUrl, `Đã sao chép đường dẫn chia sẻ "${tool.name}"!`);
    });
  });
}

export function launchTool(tool) {
  const trialCheck = store.consumeTrialTurn(tool.id, tool.name);
  if (!trialCheck.allowed) {
    const st = trialCheck.status;
    const msg = st.tier === 'expired'
      ? `Gói Theo Năm của bạn đã hết hạn (${st.expiresAt}). Vui lòng gia hạn Theo Năm hoặc nâng cấp Gói Vĩnh viễn để tiếp tục.`
      : `Bạn đã sử dụng hết ${st.limit}/${st.limit} lượt trải nghiệm miễn phí! Vui lòng chọn Gói Theo Năm hoặc Gói Vĩnh viễn để mở khóa không giới hạn.`;
    openUpgradeModal(msg);
    return;
  }

  if (!trialCheck.status.isUnlimited) {
    showToast(`Trải nghiệm miễn phí: còn ${trialCheck.status.remaining}/${trialCheck.status.limit} lượt mở công cụ. Nâng cấp Gói Năm hoặc Vĩnh viễn để dùng không giới hạn.`, 'info', 4200);
  }

  store.recordHistory(tool.name, tool.route || tool.externalUrl || '#trang-chu', tool.category || 'Công cụ');

  if (tool.toolKind === 'html-file' && tool.htmlContent) {
    openModal({
      title: `${tool.name} (Môi trường cách ly an toàn)`,
      size: 'xl',
      bodyHtml: `
        <div class="notice notice-warning">
          Tệp HTML tùy chỉnh đang chạy trong khung cách ly bảo mật (<code>sandbox="allow-scripts"</code>) để bảo vệ dữ liệu phiên làm việc.
        </div>
        <iframe
          sandbox="allow-scripts"
          style="width:100%;height:70vh;border:2px solid var(--border-orange);border-radius:14px;background:#FFF;"
          srcdoc="${escapeHtml(tool.htmlContent)}"
          title="${escapeHtml(tool.name)}"
        ></iframe>
      `
    });
    return;
  }

  if (tool.toolKind === 'iframe' && tool.externalUrl) {
    openModal({
      title: tool.name,
      size: 'xl',
      bodyHtml: `
        <div class="notice notice-info">Đang nhúng dịch vụ từ: <strong>${escapeHtml(tool.externalUrl)}</strong></div>
        <iframe
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
          style="width:100%;height:70vh;border:2px solid var(--border-orange);border-radius:14px;background:#FFF;"
          src="${escapeHtml(tool.externalUrl)}"
          title="${escapeHtml(tool.name)}"
        ></iframe>
      `
    });
    return;
  }

  if (tool.externalUrl && (tool.toolKind === 'external-link' || tool.toolKind === 'ai-studio' || tool.toolKind === 'drive' || tool.toolKind === 'video')) {
    window.open(tool.externalUrl, '_blank', 'noopener,noreferrer');
    showToast(`Đã mở "${tool.name}" trong thẻ trình duyệt mới.`, 'info');
    return;
  }

  if (tool.route) {
    window.location.hash = tool.route;
  }
}
