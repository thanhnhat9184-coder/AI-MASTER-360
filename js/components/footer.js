/**
 * AI MASTER 360 - Configurable Luxury Orange-Brown Footer (Unified SVG Icons)
 */
import { store } from '../store.js';
import { escapeHtml, openModal } from '../utils/ui.js';
import { iconSvg } from '../utils/icons.js';
import { isAppLinkAdmin } from './domainAppHub.js';

export function renderFooter() {
  const root = document.getElementById('app-footer');
  if (!root) return;
  const { siteConfig } = store.getState();
  const c = siteConfig.contacts || {};

  const isAdmin = isAppLinkAdmin();
  const socialItem = (label, svgName, val) => {
    if (val && val.trim()) {
      const isUrl = /^https?:\/\//i.test(val.trim());
      return `<li style="display:flex;align-items:flex-start;gap:7px;">${iconSvg(svgName, 16)} <span><strong>${label}:</strong> ${isUrl ? `<a href="${escapeHtml(val)}" target="_blank" rel="noopener noreferrer" style="word-break:break-all;">${escapeHtml(val)}</a>` : escapeHtml(val)}</span></li>`;
    }
    if (!isAdmin) return '';
    return `<li style="display:flex;align-items:flex-start;gap:7px;">${iconSvg(svgName, 16)} <span><strong>${label}:</strong> <span style="opacity:0.8;font-style:italic;">Chưa cấu hình (<a href="#quan-tri" style="text-decoration:underline;">Cập nhật tại Quản trị</a>)</span></span></li>`;
  };

  root.innerHTML = `
    <footer class="site-footer" role="contentinfo">
      <div class="container">
        <div class="footer-grid">
          <div>
            <div class="flex items-center gap-2 mb-2">
              <div class="brand-logo-box" style="border-color:#FDE68A;">
                ${siteConfig.logoUrl ? `<img src="${escapeHtml(siteConfig.logoUrl)}" alt="Logo" />` : 'AI'}
              </div>
              <div>
                <h3 style="margin:0;font-size:24px;">${escapeHtml(siteConfig.brandName)}</h3>
                <div style="font-size:15px;color:#FED7AA;">${escapeHtml(siteConfig.slogan)}</div>
              </div>
            </div>
            <p style="color:#FFEDD5;font-size:17px;">
              Hệ sinh thái hỗ trợ toàn diện cho giáo viên, cán bộ quản lý giáo dục, nhân viên hành chính, công chức, viên chức và cộng đồng ứng dụng trí tuệ nhân tạo tại Việt Nam. Ưu tiên công nghệ mở, xử lý trực tiếp trên trình duyệt và minh bạch chi phí.
            </p>
          </div>

          <div>
            <h4 style="margin-bottom:12px;">Chuyên mục chính</h4>
            <ul class="footer-links">
              <li><a href="#giao-duc-so">${iconSvg('book', 15)} Giáo dục số</a></li>
              <li><a href="#hanh-chinh">${iconSvg('building', 15)} Hành chính – Văn phòng</a></li>
              <li><a href="#tro-ly-van-phong-ai">${iconSvg('briefcase', 15)} Trợ lý Văn phòng AI</a></li>
              <li><a href="#quan-tri-nha-truong">${iconSvg('school', 15)} Quản trị nhà trường</a></li>
              <li><a href="#cong-cu-ai">${iconSvg('cpu', 15)} Công cụ AI đa năng</a></li>
              <li><a href="#tro-choi">${iconSvg('gamepad', 15)} Trò chơi giáo dục</a></li>
              <li><a href="#tien-ich-lop-hoc">${iconSvg('clock', 15)} Tiện ích lớp học</a></li>
              <li><a href="#kho-hoc-lieu">${iconSvg('folder', 15)} Kho tài nguyên</a></li>
            </ul>
          </div>

          <div>
            <h4 style="margin-bottom:12px;">Chính sách & Hướng dẫn</h4>
            <ul class="footer-links">
              <li><a href="#huong-dan?sec=usage">${iconSvg('info', 15)} Hướng dẫn sử dụng</a></li>
              <li><a href="#huong-dan?sec=terms">${iconSvg('fileText', 15)} Điều khoản sử dụng</a></li>
              <li><a href="#huong-dan?sec=privacy">${iconSvg('shield', 15)} Chính sách bảo mật</a></li>
              <li><a href="#huong-dan?sec=payment">${iconSvg('shoppingBag', 15)} Chính sách thanh toán</a></li>
              <li><a href="#huong-dan?sec=support">${iconSvg('message', 15)} Chính sách hỗ trợ</a></li>
              <li><a href="#tai-khoan">${iconSvg('user', 15)} Cổng Người dùng</a></li>
              <li><a href="#cong-tac-vien">${iconSvg('share', 15)} Cổng Cộng tác viên (CTV)</a></li>
              ${isAppLinkAdmin() ? `<li><a href="#quan-tri">${iconSvg('shield', 15)} Cổng Quản trị Admin (Nội bộ)</a></li>` : ''}
            </ul>
          </div>

          <div>
            <h4 style="margin-bottom:12px;">Kênh liên hệ (Cấu hình động)</h4>
            <ul class="footer-links" style="font-size:16px;">
              ${socialItem('Facebook', 'globe', c.facebook)}
              <li style="display:flex;align-items:flex-start;gap:7px;">
                ${iconSvg('message', 16)}
                <span>
                  <strong>Zalo:</strong>
                  ${c.zalo && /^https?:\/\//i.test(c.zalo.trim())
                    ? `<a href="${escapeHtml(c.zalo)}" target="_blank" rel="noopener noreferrer" style="word-break:break-all;">${escapeHtml(c.zalo)}</a>`
                    : escapeHtml(c.zalo || 'Thanh Nhất')}
                  ${c.zaloQrUrl ? ` · <button type="button" id="footer-open-zalo-qr" style="background:none;border:none;color:#FDE68A;text-decoration:underline;cursor:pointer;padding:0;font-family:inherit;font-size:15.5px;font-weight:700;">Mở mã QR</button>` : ''}
                </span>
              </li>
              ${socialItem('TikTok', 'video', c.tiktok)}
              ${socialItem('YouTube', 'play', c.youtube)}
              ${socialItem('Email', 'mail', c.email)}
            </ul>
            ${c.zaloQrUrl ? `
              <div style="margin-top:10px;">
                <button type="button" id="footer-zalo-thumb" title="Nhấn để phóng to Danh thiếp QR Zalo" style="background:#FFFFFF;border:2px solid #FDE68A;border-radius:12px;padding:6px 10px;display:inline-flex;align-items:center;gap:10px;cursor:pointer;font-family:inherit;color:#292524;">
                  <img src="${escapeHtml(c.zaloQrUrl)}" alt="Mã QR Zalo Thanh Nhất" style="width:48px;height:48px;object-fit:cover;border-radius:8px;" />
                  <div style="text-align:left;line-height:1.3;">
                    <div style="font-weight:700;color:#C2410C;font-size:15px;">Danh thiếp Zalo</div>
                    <div style="font-size:13.5px;color:#57534E;">Nhấn để quét mã QR</div>
                  </div>
                </button>
              </div>
            ` : ''}
          </div>
        </div>

        <div class="footer-bottom">
          <div>© ${new Date().getFullYear()} <strong>${escapeHtml(siteConfig.brandName)}</strong>. Thiết kế độc lập phục vụ Giáo dục – Hành chính – Công nghệ AI Việt Nam.</div>
          <div>Font chuẩn: Times New Roman · Chế độ bảo mật dữ liệu cục bộ</div>
        </div>
      </div>
    </footer>
  `;

  const openZaloModal = () => {
    if (!c.zaloQrUrl) return;
    openModal({
      title: `Kết nối Zalo – ${c.zalo || 'Thanh Nhất'}`,
      bodyHtml: `
        <div class="text-center">
          <p class="text-muted mb-2">Mở ứng dụng <strong>Zalo</strong> trên điện thoại và quét mã QR bên dưới để kết nối hỗ trợ trực tiếp:</p>
          <img src="${escapeHtml(c.zaloQrUrl)}" alt="Danh thiếp QR Zalo Thanh Nhất" style="max-width:340px;width:100%;border-radius:16px;border:2px solid var(--orange-500);box-shadow:0 10px 24px rgba(194,65,12,0.16);" />
        </div>
      `
    });
  };
  root.querySelector('#footer-open-zalo-qr')?.addEventListener('click', openZaloModal);
  root.querySelector('#footer-zalo-thumb')?.addEventListener('click', openZaloModal);
}
