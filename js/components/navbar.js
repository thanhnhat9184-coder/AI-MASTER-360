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
import { notificationFeed } from '../services/notificationFeed.js';
import { isAppLinkAdmin } from './domainAppHub.js';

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
  const isAdmin = isAppLinkAdmin();
  const isCtv = user.signedIn && (user.role === 'ctv' || Boolean(user.referralCode));
  const unreadNotifCount = notificationFeed.getUnreadCount();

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
          <button type="button" class="nav-icon-btn" id="btn-nav-notify" title="Thông báo dữ liệu thực (${unreadNotifCount} chưa đọc)" aria-label="Thông báo">
            ${iconSvg('bell', 18)}
            ${unreadNotifCount > 0 ? `<span class="nav-badge-dot">${unreadNotifCount > 99 ? '99+' : unreadNotifCount}</span>` : ''}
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
    const buildNotifBody = () => {
      const list = notificationFeed.getNotifications();
      const unread = list.filter((x) => !x.read).length;
      const isAdm = notificationFeed.isAdminSession();
      const syncedAt = notificationFeed.lastFetchedAt;
      return `
        <div class="flex justify-between items-center flex-wrap gap-2 mb-3" style="padding-bottom:10px;border-bottom:1.5px dashed var(--border-subtle);">
          <div class="flex flex-wrap gap-1 items-center">
            <span class="badge badge-featured">${iconSvg('bell', 13)} ${unread} thông báo thực chưa đọc</span>
            <span class="badge badge-free">${isAdm ? 'Chế độ Quản trị viên (Supabase + Nhật ký)' : 'Dữ liệu thực từ Hệ thống'}</span>
            ${syncedAt ? `<small class="text-muted">Cập nhật lúc ${escapeHtml(syncedAt)}</small>` : ''}
          </div>
          <div class="flex gap-1 flex-wrap">
            <button type="button" class="btn btn-gold btn-sm" id="nf-refresh-btn">🔄 Làm mới dữ liệu thực</button>
            ${unread > 0 ? `<button type="button" class="btn btn-secondary btn-sm" id="nf-mark-all-btn">✓ Đánh dấu tất cả đã đọc</button>` : ''}
          </div>
        </div>
        <div id="nf-items-wrap" style="max-height:58vh;overflow-y:auto;">
          ${list.length ? list.map((n) => `
            <div class="card-soft mb-2 nf-item-row" data-nid="${escapeHtml(n.id)}" style="border:1.5px solid ${n.read ? 'var(--border-subtle)' : 'var(--orange-500)'};background:${n.read ? 'var(--surface)' : '#FFF7ED'};padding:12px 14px;">
              <div class="flex justify-between items-center flex-wrap gap-1 mb-1">
                <div class="flex items-center gap-1 flex-wrap">
                  ${!n.read ? `<span style="width:9px;height:9px;border-radius:50%;background:#EA580C;display:inline-block;" title="Chưa đọc"></span>` : ''}
                  <span class="badge ${n.category === 'Chờ duyệt' || n.category === 'Đơn hàng mới' ? 'badge-pro' : 'badge-featured'}">${escapeHtml(n.category)}</span>
                  <span class="badge" style="background:var(--surface-alt);color:var(--text-muted);border:1px solid var(--border-subtle);">${escapeHtml(n.source)}</span>
                </div>
                ${n.time ? `<small class="text-muted">${escapeHtml(n.time)}</small>` : ''}
              </div>
              <h4 style="margin:4px 0;color:var(--orange-700);font-size:17.5px;">${escapeHtml(n.title)}</h4>
              ${n.body ? `<p style="margin:0 0 8px;font-size:15px;color:var(--text-secondary);">${escapeHtml(n.body)}</p>` : ''}
              <div class="flex justify-between items-center gap-2 flex-wrap">
                <a href="${escapeHtml(n.route || '#trang-chu')}" class="btn btn-primary btn-sm nf-open-link" data-nid="${escapeHtml(n.id)}">${escapeHtml(n.actionLabel || 'Mở xem')} →</a>
                ${!n.read ? `<button type="button" class="btn btn-ghost btn-sm nf-mark-one" data-nid="${escapeHtml(n.id)}">Đánh dấu đã đọc</button>` : '<small class="text-muted">✓ Đã đọc</small>'}
              </div>
            </div>
          `).join('') : `
            <div class="notice notice-info" style="margin:0;">
              <strong>Hiện chưa có thông báo thực tế mới nào.</strong>
              <div style="margin-top:4px;font-size:15px;">Nút chuông chỉ thông báo <strong>dữ liệu thực 100%</strong> (không còn số mẫu giả). Khi có App/Link mới, Học liệu mới, Thông báo từ Quản trị viên hoặc Đơn hàng / Thành viên Google mới trên Supabase, chuông sẽ tự động báo ngay tại đây!</div>
            </div>
          `}
        </div>
      `;
    };

    openModal({
      title: 'Trung tâm Thông báo Thực tế – AI MASTER 360',
      size: 'lg',
      bodyHtml: `<div id="nf-modal-body">${buildNotifBody()}</div>`,
      onMount: (modalRoot, close) => {
        const wireEvents = () => {
          modalRoot.querySelector('#nf-refresh-btn')?.addEventListener('click', async (e) => {
            const btn = e.currentTarget;
            btn.disabled = true;
            btn.textContent = 'Đang tải từ Supabase...';
            const res = await notificationFeed.refreshLiveData();
            modalRoot.querySelector('#nf-modal-body').innerHTML = buildNotifBody();
            wireEvents();
            showToast(res.ok ? `Đã cập nhật ${res.count} thông báo dữ liệu thực từ Supabase!` : `Thông báo cục bộ: ${res.reason}`, res.ok ? 'success' : 'info');
          });
          modalRoot.querySelector('#nf-mark-all-btn')?.addEventListener('click', () => {
            notificationFeed.markAllRead();
            modalRoot.querySelector('#nf-modal-body').innerHTML = buildNotifBody();
            wireEvents();
            showToast('Đã đánh dấu tất cả thông báo là đã đọc.', 'success');
          });
          modalRoot.querySelectorAll('.nf-mark-one').forEach((b) => {
            b.addEventListener('click', () => {
              notificationFeed.markRead(b.dataset.nid);
              modalRoot.querySelector('#nf-modal-body').innerHTML = buildNotifBody();
              wireEvents();
            });
          });
          modalRoot.querySelectorAll('.nf-open-link').forEach((a) => {
            a.addEventListener('click', () => {
              notificationFeed.markRead(a.dataset.nid);
              close();
            });
          });
        };
        wireEvents();
      }
    });
  });

  const mobileBtn = root.querySelector('#btn-mobile-menu');
  const drawer = root.querySelector('#mobile-drawer');
  mobileBtn?.addEventListener('click', () => drawer?.classList.toggle('open'));
  drawer?.querySelectorAll('.mobile-nav-link').forEach((a) => {
    a.addEventListener('click', () => drawer.classList.remove('open'));
  });
}
