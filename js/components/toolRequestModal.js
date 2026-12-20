/**
 * AI MASTER 360 - Hộp Đề xuất Công cụ / Link App mới & Cổng Hỗ trợ Zalo Thanh Nhất
 * - Giúp giáo viên, cán bộ gửi mong muốn công cụ/học liệu còn thiếu trực tiếp về Trang Quản trị Admin.
 * - Mở nhanh hộp thoại Hỗ trợ Zalo Thanh Nhất (QR + Facebook + Đề xuất công cụ mới) từ nút nổi góc phải.
 */
import { store } from '../store.js';
import { escapeHtml, openModal, showToast, copyToClipboard } from '../utils/ui.js';
import { iconSvg } from '../utils/icons.js';
import { APP_DOMAIN_CATEGORIES } from './domainAppHub.js';

export function openToolRequestModal(presetCategory = 'Giáo dục số') {
  const user = store.getState().user || {};
  openModal({
    title: '💡 Đề xuất Công cụ / Link App / Học liệu mới',
    size: 'lg',
    bodyHtml: `
      <div class="notice notice-info mb-3" style="font-size:15px;">
        <strong>Thầy/Cô đang cần thêm công cụ, trò chơi, giáo án hay mẫu văn bản nào?</strong><br/>
        Gửi đề xuất tại đây để Quản trị viên <strong>AI MASTER 360</strong> ưu tiên cập nhật Link App &amp; Học liệu mới sát nhu cầu thực tế nhất!
      </div>
      <form id="tool-request-form">
        <div class="grid-2">
          <div class="form-group">
            <label class="form-label">Tên công cụ / Học liệu mong muốn *</label>
            <input type="text" id="trq-title" class="form-control" placeholder="VD: App tạo phiếu bài tập Toán 3 / Game Ôn tập Tiếng Anh..." required />
          </div>
          <div class="form-group">
            <label class="form-label">Thuộc chuyên mục *</label>
            <select id="trq-cat" class="form-select">
              ${APP_DOMAIN_CATEGORIES.map((c) => `<option value="${escapeHtml(c)}" ${presetCategory === c ? 'selected' : ''}>${escapeHtml(c)}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="grid-2">
          <div class="form-group">
            <label class="form-label">Cấp học / Đối tượng áp dụng</label>
            <select id="trq-level" class="form-select">
              <option>Mầm non</option>
              <option>Tiểu học</option>
              <option>THCS</option>
              <option>THPT</option>
              <option selected>Tất cả cấp học / Hành chính – Nhà trường</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Họ tên &amp; Zalo / Email nhận thông báo (tùy chọn)</label>
            <input type="text" id="trq-contact" class="form-control" value="${escapeHtml(user.signedIn ? `${user.name || ''} ${user.email ? `(${user.email})` : ''}`.trim() : '')}" placeholder="VD: Cô Lan Anh – 09xx..." />
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">Mô tả chi tiết nhu cầu thực tế *</label>
          <textarea id="trq-detail" class="form-textarea" style="min-height:92px;" placeholder="Nêu rõ mong muốn: dùng cho bài dạy/nghiệp vụ nào, cần xuất Word/PDF hay chiếu máy chiếu..." required></textarea>
        </div>
        <div class="flex justify-end gap-2">
          <button type="button" class="btn btn-secondary btn-sm" id="trq-cancel">← Quay lại</button>
          <button type="submit" class="btn btn-primary btn-sm">${iconSvg('sparkles', 15)} Gửi Đề xuất cho Admin</button>
        </div>
      </form>
    `,
    onMount: (root, close) => {
      root.querySelector('#trq-cancel')?.addEventListener('click', close);
      root.querySelector('#tool-request-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const title = root.querySelector('#trq-title').value.trim();
        const category = root.querySelector('#trq-cat').value;
        const level = root.querySelector('#trq-level').value;
        const contact = root.querySelector('#trq-contact').value.trim();
        const detail = root.querySelector('#trq-detail').value.trim();
        if (!title || !detail) return;

        const saved = store.addToolRequest({
          title,
          category,
          level,
          detail,
          requester: user.signedIn ? user.name : (contact || 'Giáo viên / Khách'),
          contact
        });

        try {
          store.update((s) => {
            if (!Array.isArray(s.adminAlerts)) s.adminAlerts = [];
            s.adminAlerts.unshift({
              id: 'alt-req-' + Date.now(),
              type: 'tool-request',
              title: `Đề xuất công cụ mới: ${title}`,
              message: `[${category} · ${level}] ${detail}${contact ? ` (Liên hệ: ${contact})` : ''}`,
              at: saved.createdAt,
              read: false
            });
          });
        } catch {}

        close();
        showToast(`Cảm ơn Thầy/Cô! Đã gửi đề xuất "${title}" tới Quản trị viên AI MASTER 360.`, 'success', 4800);
      });
    }
  });
}

export function openFloatingZaloSupportModal() {
  const { siteConfig } = store.getState();
  const c = siteConfig.contacts || {};
  const pageUrl = window.location.href;

  openModal({
    title: '💬 Hỗ trợ Trực tiếp · Zalo Thanh Nhất & Đề xuất Công cụ',
    size: 'md',
    bodyHtml: `
      <div class="text-center">
        ${c.zaloQrUrl ? `
          <div style="background:#FFF7ED;border:2px solid var(--orange-500);border-radius:16px;padding:14px;display:inline-block;margin-bottom:12px;">
            <img src="${escapeHtml(c.zaloQrUrl)}" alt="Danh thiếp QR Zalo Thanh Nhất" style="width:195px;max-width:100%;height:auto;border-radius:10px;display:block;margin:0 auto 6px;" />
            <div style="font-weight:700;color:var(--orange-700);font-size:17px;">Zalo · Thanh Nhất (AI MASTER 360)</div>
            <div class="text-muted" style="font-size:14px;">Quét mã QR bằng Zalo để nhắn hỗ trợ cài đặt &amp; kích hoạt gói</div>
          </div>
        ` : ''}

        <div class="flex flex-wrap gap-2 justify-center mb-3">
          ${c.facebook ? `<a href="${escapeHtml(c.facebook)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">${iconSvg('external', 15)} Nhắn Facebook Thanh Nhất</a>` : ''}
          <button type="button" class="btn btn-gold btn-sm" id="sup-open-request">💡 Đề xuất Công cụ / App mới</button>
          <a href="#huong-dan" class="btn btn-secondary btn-sm" onclick="document.getElementById('modal-root').innerHTML=''">📖 Xem Hướng dẫn</a>
        </div>

        <div class="card-soft" style="text-align:left;font-size:14.5px;background:#FFFBEB;border:1px solid #FDBA74;">
          <strong>Mẹo nhanh:</strong> Nếu mở link từ Zalo bị chặn đăng nhập Google, hãy bấm dấu <strong>⋮</strong> (hoặc <strong>⋯</strong>) góc trên bên phải → chọn <strong>Mở bằng Chrome / Safari</strong>, hoặc sao chép nhanh link trang này:
          <div class="mt-1">
            <button type="button" class="btn btn-ghost btn-sm" id="sup-copy-url" style="border:1px solid var(--border-orange);">📋 Sao chép đường dẫn website</button>
          </div>
        </div>
      </div>
    `,
    onMount: (root, close) => {
      root.querySelector('#sup-open-request')?.addEventListener('click', () => {
        close();
        openToolRequestModal();
      });
      root.querySelector('#sup-copy-url')?.addEventListener('click', () => {
        copyToClipboard(pageUrl, 'Đã sao chép đường dẫn AI MASTER 360!');
      });
    }
  });
}
