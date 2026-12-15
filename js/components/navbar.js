/**
 * AI MASTER 360 - Fixed Top Navigation Bar (7 Major Groups + Multi-column Dropdowns + SVG Icons)
 */
import { store } from '../store.js';
import {
  TEACHER_AI_TOOLS, RANDOM_GAMES, REVIEW_GAMES, CLASSROOM_UTILITIES,
  ADMIN_ASSISTANTS, FEATURED_ECOSYSTEM_TOOLS
} from '../data/catalog.js';
import { escapeHtml, openModal, showToast } from '../utils/ui.js';
import { iconSvg, getToolSvgName } from '../utils/icons.js';
import { audioManager } from '../utils/audio.js';
import { openAudioControlPanel } from './audioPanel.js';
import { openUpgradeModal } from './pricingModal.js';

export function buildGlobalSearchIndex() {
  const s = store.getState();
  const entries = [];
  FEATURED_ECOSYSTEM_TOOLS.forEach((t) => entries.push({ name: t.name, desc: t.desc, cat: t.category, route: t.route, svg: getToolSvgName(t) }));
  TEACHER_AI_TOOLS.forEach((t) => entries.push({ name: t.name, desc: t.desc, cat: 'Giáo dục số', route: `#giao-duc-so?tab=assistant&tool=${t.id}`, svg: 'fileText' }));
  RANDOM_GAMES.forEach((g) => entries.push({ name: g.name, desc: g.desc, cat: 'Trò chơi gọi tên', route: `#tro-choi?game=${g.id}`, svg: 'gamepad' }));
  REVIEW_GAMES.forEach((g) => entries.push({ name: g.name, desc: g.desc, cat: 'Trò chơi ôn tập', route: `#tro-choi?game=${g.id}`, svg: 'award' }));
  CLASSROOM_UTILITIES.forEach((u) => entries.push({ name: u.name, desc: u.desc, cat: 'Tiện ích lớp học', route: `#tien-ich-lop-hoc?tool=${u.id}`, svg: 'clock' }));
  ADMIN_ASSISTANTS.forEach((a) => entries.push({ name: a.name, desc: a.desc, cat: 'Hành chính', route: a.tabTarget === 'workflow' ? '#tro-ly-van-phong-ai' : `#hanh-chinh?tab=editor&doc=${a.docType}`, svg: 'building' }));
  entries.push(
    { name: 'Trợ lý Văn phòng AI – Xử lý công việc thông minh', desc: 'Tham mưu văn bản từ 7 nguồn, xử lý văn bản đến, chấm điểm NĐ 30, tổng hợp báo cáo, Excel & kho mẫu.', cat: 'Trợ lý Văn phòng AI', route: '#tro-ly-van-phong-ai', svg: 'briefcase' },
    { name: 'Quản trị Nhà trường số (BGH · Văn thư · Kiểm định)', desc: 'Lịch công tác tuần, phân công nhiệm vụ tổ chuyên môn, sổ công văn đi–đến, kiểm định chất lượng và dự giờ.', cat: 'Quản trị nhà trường', route: '#quan-tri-nha-truong', svg: 'school' }
  );
  (s.resources || []).forEach((r) => entries.push({ name: r.title, desc: r.desc, cat: 'Kho học liệu', route: '#kho-hoc-lieu', svg: 'folder' }));
  (s.prompts || []).forEach((p) => entries.push({ name: p.name, desc: p.desc, cat: 'Prompt & Skill AI', route: '#kho-prompt-skill', svg: 'sparkles' }));
  (s.courses || []).forEach((c) => entries.push({ name: c.title, desc: c.desc, cat: 'Khóa học', route: '#khoa-hoc', svg: 'award' }));
  (s.products || []).forEach((p) => entries.push({ name: p.name, desc: p.desc, cat: 'Cửa hàng số', route: '#cua-hang', svg: 'shoppingBag' }));
  (s.customTools || []).forEach((t) => entries.push({ name: t.name, desc: t.desc, cat: t.category || 'Công cụ quản trị', route: t.route || '#trang-chu', svg: 'layers' }));
  return entries;
}

export function openGlobalSearchModal() {
  const allItems = buildGlobalSearchIndex();
  openModal({
    title: 'Tìm kiếm toàn hệ sinh thái AI MASTER 360',
    size: 'xl',
    bodyHtml: `
      <div class="form-group">
        <input type="search" id="global-search-input" class="form-control" placeholder="Nhập từ khóa: giáo án, Công văn 7991, Nghị định 30, tham mưu, quản trị trường, vòng quay, QR..." autocomplete="off" />
      </div>
      <div id="global-search-count" class="text-muted mb-2" style="font-size:16px;">Hiển thị gợi ý nhanh (${allItems.length} mục khả dụng)</div>
      <div id="global-search-results" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(290px,1fr));gap:12px;max-height:56vh;overflow-y:auto;"></div>
    `,
    onMount: (root, close) => {
      const input = root.querySelector('#global-search-input');
      const resBox = root.querySelector('#global-search-results');
      const countEl = root.querySelector('#global-search-count');

      const renderList = (q) => {
        const norm = (q || '').trim().toLowerCase();
        const filtered = norm
          ? allItems.filter((it) => `${it.name} ${it.desc} ${it.cat}`.toLowerCase().includes(norm))
          : allItems.slice(0, 12);
        countEl.textContent = norm
          ? `Tìm thấy ${filtered.length} kết quả cho "${q}"`
          : `Gợi ý nhanh (tổng ${allItems.length} công cụ, trò chơi, học liệu, mẫu văn bản)`;
        if (!filtered.length) {
          resBox.innerHTML = `<div class="notice notice-warning" style="grid-column:1/-1;">Không tìm thấy mục nào khớp với "${escapeHtml(q)}". Hãy thử từ khóa ngắn hơn (ví dụ: "giáo án", "công văn", "tham mưu", "đua vịt").</div>`;
          return;
        }
        resBox.innerHTML = filtered.slice(0, 36).map((it) => `
          <a href="${escapeHtml(it.route)}" class="card-soft card-hover search-hit-link" style="display:block;padding:12px;text-decoration:none;">
            <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px;color:var(--orange-700);">
              ${iconSvg(it.svg || 'sparkles', 19)}
              <strong style="font-size:18px;">${escapeHtml(it.name)}</strong>
            </div>
            <div style="font-size:14px;color:var(--text-muted);margin-bottom:4px;">${escapeHtml(it.cat)}</div>
            <div style="font-size:15.5px;color:var(--text-secondary);">${escapeHtml(it.desc).slice(0, 95)}</div>
          </a>
        `).join('');
        resBox.querySelectorAll('.search-hit-link').forEach((a) => {
          a.addEventListener('click', () => close());
        });
      };

      renderList('');
      input?.focus();
      input?.addEventListener('input', (e) => renderList(e.target.value));
    }
  });
}

export function renderNavbar(currentBaseRoute) {
  const root = document.getElementById('app-navbar');
  if (!root) return;
  const state = store.getState();
  const { siteConfig, theme, user, announcements, cart, favorites } = state;
  const menuItems = [...(state.menuItems || [])].filter((m) => m.visible !== false).sort((a, b) => a.order - b.order);
  const cartQty = (cart || []).reduce((sum, item) => sum + (item.qty || 1), 0);
  const favQty = (favorites || []).length;
  const memStatus = store.getMembershipStatus();
  const isAdmin = user.signedIn && user.role === 'admin';
  const isCtv = user.signedIn && (user.role === 'ctv' || Boolean(user.referralCode));

  root.innerHTML = `
    <header class="navbar" role="banner">
      <div class="navbar-top-strip">
        <div class="container navbar-top-strip-inner">
          <div class="flex items-center gap-1">
            ${iconSvg('sparkles', 15)}
            <span><strong>${escapeHtml(siteConfig.brandName)}</strong> — ${escapeHtml(siteConfig.slogan)}</span>
          </div>
          <div class="flex items-center gap-2">
            <button type="button" id="btn-nav-upgrade" style="background:rgba(255,255,255,0.22);color:#FEF3C7;border:1px solid rgba(254,243,199,0.55);padding:2px 10px;border-radius:99px;font-weight:700;display:inline-flex;align-items:center;gap:5px;cursor:pointer;font-family:inherit;font-size:14px;">
              ${iconSvg('award', 14)}
              ${escapeHtml(memStatus.label)}${!memStatus.isUnlimited ? ' · Nâng cấp' : ''}
            </button>
            <a href="#tai-khoan" style="color:#FEF3C7;font-weight:700;display:inline-flex;align-items:center;gap:4px;">
              ${iconSvg('heart', 14)} Yêu thích (${favQty})
            </a>
            <a href="#cong-tac-vien" style="color:#FEF3C7;font-weight:700;display:inline-flex;align-items:center;gap:4px;">
              ${iconSvg('share', 14)} ${isCtv ? 'Cổng CTV' : 'Cộng tác viên'}
            </a>
            <a href="#tai-khoan" style="background:#FFFFFF;color:#C2410C;padding:2px 11px;border-radius:99px;font-weight:700;display:inline-flex;align-items:center;gap:5px;text-decoration:none;font-size:14px;box-shadow:0 2px 6px rgba(0,0,0,0.12);">
              ${iconSvg('user', 14)} ${user.signedIn ? escapeHtml(user.name) : 'Đăng nhập Google'}
            </a>
            ${isAdmin ? `
              <a href="#quan-tri" style="background:#7C2D12;color:#FDE68A;padding:2px 10px;border-radius:99px;border:1px solid #FDE68A;font-weight:700;display:inline-flex;align-items:center;gap:4px;">
                ${iconSvg('settings', 14)} Cổng Admin
              </a>
            ` : ''}
          </div>
        </div>
      </div>

      <div class="container navbar-inner">
        <a href="#trang-chu" class="brand-link" aria-label="Trang chủ ${escapeHtml(siteConfig.brandName)}">
          <div class="brand-logo-box">
            ${siteConfig.logoUrl ? `<img src="${escapeHtml(siteConfig.logoUrl)}" alt="Logo" />` : 'AI'}
          </div>
          <div class="brand-text-wrap">
            <span class="brand-name">${escapeHtml(siteConfig.brandName)}</span>
            <span class="brand-sub">Giáo dục · Hành chính · AI</span>
          </div>
        </a>

        <nav aria-label="Điều hướng chính">
          <ul class="nav-links">
            ${menuItems.map((item) => {
              const isActive = currentBaseRoute === item.route.replace('#', '');
              const hasCols = item.columns && item.columns.length > 0;
              const hasDrop = hasCols || (item.children && item.children.length > 0);
              return `
                <li class="nav-item">
                  <a href="${escapeHtml(item.route)}" class="nav-link ${isActive ? 'active' : ''}">
                    <span>${escapeHtml(item.label)}</span>
                    ${hasDrop ? iconSvg('chevronDown', 14) : ''}
                  </a>
                  ${hasCols ? `
                    <div class="nav-dropdown nav-dropdown-multi ${item.alignRight ? 'nav-dropdown-right' : ''}">
                      ${item.columns.map((col) => `
                        <div>
                          <div class="dropdown-col-title">${escapeHtml(col.title)}</div>
                          ${col.items.map((ch) => `<a href="${escapeHtml(ch.route)}" class="dropdown-link">${escapeHtml(ch.label)}</a>`).join('')}
                        </div>
                      `).join('')}
                    </div>
                  ` : hasDrop ? `
                    <div class="nav-dropdown ${item.alignRight ? 'nav-dropdown-right' : ''}">
                      ${item.children.map((ch) => `<a href="${escapeHtml(ch.route)}" class="dropdown-link">${escapeHtml(ch.label)}</a>`).join('')}
                    </div>
                  ` : ''}
                </li>
              `;
            }).join('')}
          </ul>
        </nav>

        <div class="nav-actions">
          <button type="button" class="nav-icon-btn" id="btn-nav-search" title="Tìm kiếm toàn website (Ctrl+K)" aria-label="Tìm kiếm">${iconSvg('search', 18)}</button>
          <button type="button" class="nav-icon-btn" id="btn-nav-notify" title="Thông báo & Cập nhật" aria-label="Thông báo">
            ${iconSvg('bell', 18)}
            ${announcements.length ? `<span class="nav-badge-dot">${announcements.length}</span>` : ''}
          </button>
          <a href="#cua-hang" class="nav-icon-btn nav-cart-link" title="Giỏ hàng sản phẩm số" aria-label="Giỏ hàng">
            ${iconSvg('cart', 18)}
            ${cartQty > 0 ? `<span class="nav-badge-dot">${cartQty}</span>` : ''}
          </a>
          <button type="button" class="nav-icon-btn" id="btn-nav-audio" title="Bảng điều khiển Âm thanh & Nhạc nền (26 âm thanh)" aria-label="Bảng điều khiển âm thanh">
            ${audioManager.isEnabled() ? iconSvg('volume2', 18) : iconSvg('volumeX', 18)}
            ${audioManager.getState().currentBgm ? `<span class="nav-badge-dot" style="background:#16A34A;">♪</span>` : ''}
          </button>
          <button type="button" class="nav-icon-btn" id="btn-nav-theme" title="Chuyển chế độ Sáng / Tối" aria-label="Đổi giao diện sáng tối">
            ${theme === 'dark' ? iconSvg('sun', 18) : iconSvg('moon', 18)}
          </button>
          <a href="#tai-khoan" class="nav-avatar-btn" title="Tài khoản & Yêu thích">
            <span class="nav-avatar-circle">${escapeHtml(user.avatarInitial || 'K')}</span>
            <span>${user.signedIn ? escapeHtml(user.name.split(' ').slice(-1)[0]) : 'Tài khoản'}</span>
          </a>
          <button type="button" class="nav-icon-btn mobile-menu-toggle" id="btn-mobile-menu" aria-label="Mở thực đơn di động">${iconSvg('menu', 20)}</button>
        </div>
      </div>

      <div id="mobile-drawer" class="mobile-drawer">
        <div class="flex flex-wrap gap-2 mb-2">
          <a href="#trang-chu" class="btn btn-secondary btn-sm mobile-nav-link" style="flex:1 1 44%;">Trang chủ</a>
          <a href="#giao-duc-so" class="btn btn-secondary btn-sm mobile-nav-link" style="flex:1 1 44%;">Giáo dục số</a>
          <a href="#hanh-chinh" class="btn btn-secondary btn-sm mobile-nav-link" style="flex:1 1 44%;">Hành chính</a>
          <a href="#tro-ly-van-phong-ai" class="btn btn-primary btn-sm mobile-nav-link" style="flex:1 1 44%;">Trợ lý Văn phòng AI</a>
          <a href="#quan-tri-nha-truong" class="btn btn-primary btn-sm mobile-nav-link" style="flex:1 1 44%;">Quản trị nhà trường</a>
          <a href="#cong-cu-ai" class="btn btn-secondary btn-sm mobile-nav-link" style="flex:1 1 44%;">Công cụ AI</a>
          <a href="#tro-choi" class="btn btn-secondary btn-sm mobile-nav-link" style="flex:1 1 44%;">Trò chơi giáo dục</a>
          <a href="#tien-ich-lop-hoc" class="btn btn-secondary btn-sm mobile-nav-link" style="flex:1 1 44%;">Tiện ích lớp học</a>
          <a href="#kho-hoc-lieu" class="btn btn-secondary btn-sm mobile-nav-link" style="flex:1 1 44%;">Kho tài nguyên</a>
          <a href="#kho-prompt-skill" class="btn btn-secondary btn-sm mobile-nav-link" style="flex:1 1 44%;">Prompt & Skill</a>
          <a href="#khoa-hoc" class="btn btn-secondary btn-sm mobile-nav-link" style="flex:1 1 44%;">Khóa học</a>
          <a href="#cua-hang" class="btn btn-gold btn-sm mobile-nav-link" style="flex:1 1 44%;">Cửa hàng</a>
          <a href="#huong-dan" class="btn btn-secondary btn-sm mobile-nav-link" style="flex:1 1 44%;">Hướng dẫn</a>
          <a href="#tai-khoan" class="btn btn-secondary btn-sm mobile-nav-link" style="flex:1 1 44%;">Tài khoản (${favQty})</a>
          <a href="#cong-tac-vien" class="btn btn-gold btn-sm mobile-nav-link" style="flex:1 1 44%;">Cổng Cộng tác viên</a>
          ${isAdmin ? `<a href="#quan-tri" class="btn btn-primary btn-sm mobile-nav-link" style="flex:1 1 100%;">Cổng Quản trị Admin</a>` : ''}
        </div>
      </div>
    </header>
  `;

  root.querySelector('#btn-nav-search')?.addEventListener('click', openGlobalSearchModal);
  root.querySelector('#btn-nav-upgrade')?.addEventListener('click', () => {
    audioManager.playClick();
    openUpgradeModal();
  });
  root.querySelector('#btn-nav-audio')?.addEventListener('click', () => {
    audioManager.playClick();
    openAudioControlPanel();
  });
  root.querySelector('#btn-nav-theme')?.addEventListener('click', () => {
    store.toggleTheme();
    showToast(`Đã chuyển sang chế độ ${store.getState().theme === 'dark' ? 'Tối' : 'Sáng'}.`, 'info');
  });

  root.querySelector('#btn-nav-notify')?.addEventListener('click', () => {
    openModal({
      title: 'Thông báo & Cập nhật hệ thống',
      bodyHtml: announcements.map((a) => `
        <div class="card-soft mb-2">
          <div class="flex justify-between items-center mb-1">
            <span class="badge badge-featured">${escapeHtml(a.type)}</span>
            <small class="text-muted">${escapeHtml(a.date)}</small>
          </div>
          <h4 style="margin-bottom:4px;color:var(--orange-700);">${escapeHtml(a.title)}</h4>
          <p style="margin:0;">${escapeHtml(a.content)}</p>
        </div>
      `).join('')
    });
  });

  const mobileBtn = root.querySelector('#btn-mobile-menu');
  const drawer = root.querySelector('#mobile-drawer');
  mobileBtn?.addEventListener('click', () => drawer?.classList.toggle('open'));
  drawer?.querySelectorAll('.mobile-nav-link').forEach((a) => {
    a.addEventListener('click', () => drawer.classList.remove('open'));
  });
}
