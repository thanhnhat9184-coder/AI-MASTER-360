/**
 * AI MASTER 360 - Main Application Bootstrap & Hash SPA Router
 */
import { store } from './store.js';
import { renderNavbar, openGlobalSearchModal } from './components/navbar.js';
import { renderFooter } from './components/footer.js';
import { renderHomePage } from './pages/home.js';
import { renderEducationPage } from './pages/education.js';
import { renderAdminOfficePage } from './pages/adminOffice.js';
import { renderOfficeAiHubPage } from './pages/officeAiHub.js';
import { renderSchoolAdminPage } from './pages/schoolAdmin.js';
import { renderAiStudioPage } from './pages/aiStudio.js';
import { renderGamesPage } from './pages/games.js';
import { renderClassroomToolsPage } from './pages/classroomTools.js';
import { renderResourcesPage } from './pages/resources.js';
import { renderPromptsPage } from './pages/prompts.js';
import { renderCoursesPage } from './pages/courses.js';
import { renderShopPage } from './pages/shop.js';
import { renderGuidePage } from './pages/guide.js';
import { renderAccountPage } from './pages/account.js';
import { renderAffiliatePortalPage } from './pages/affiliatePortal.js';
import { renderAdminCmsPage } from './pages/adminCms.js';
import { supabaseService } from './services/supabaseClient.js';
import { audioManager } from './utils/audio.js';
import { adminNotifyService } from './services/notifyService.js';
import { notificationFeed } from './services/notificationFeed.js';
import { showToast, escapeHtml } from './utils/ui.js';
import { undoManager } from './utils/undoManager.js';
import { openFloatingZaloSupportModal } from './components/toolRequestModal.js';

function parseHash() {
  const raw = (window.location.hash || '#trang-chu').slice(1);
  const [pathPart, queryPart] = raw.split('?');
  const route = pathPart || 'trang-chu';
  const params = {};
  if (queryPart) {
    new URLSearchParams(queryPart).forEach((v, k) => { params[k] = v; });
  }
  return { route, params };
}

function captureReferralCodeFromUrl() {
  const { params } = parseHash();
  const searchRef = new URLSearchParams(window.location.search).get('ref');
  const code = (params.ref || searchRef || '').trim().toUpperCase();
  if (code && /^[A-Z0-9_-]{3,24}$/.test(code)) {
    if (store.getState().activeReferralCode !== code) {
      store.update((s) => { s.activeReferralCode = code; });
    }
  }
}

const ROUTES = {
  'trang-chu': renderHomePage,
  'giao-duc-so': renderEducationPage,
  'hanh-chinh': renderAdminOfficePage,
  'tro-ly-van-phong-ai': renderOfficeAiHubPage,
  'quan-tri-nha-truong': renderSchoolAdminPage,
  'cong-cu-ai': renderAiStudioPage,
  'tro-choi': renderGamesPage,
  'tien-ich-lop-hoc': renderClassroomToolsPage,
  'kho-hoc-lieu': renderResourcesPage,
  'kho-prompt-skill': renderPromptsPage,
  'khoa-hoc': renderCoursesPage,
  'cua-hang': renderShopPage,
  'huong-dan': renderGuidePage,
  'tai-khoan': renderAccountPage,
  'cong-tac-vien': renderAffiliatePortalPage,
  'quan-tri': renderAdminCmsPage
};

const ROUTE_LABELS = {
  'trang-chu': 'Trang chủ',
  'giao-duc-so': 'Giáo dục số',
  'hanh-chinh': 'Hành chính – NĐ 30',
  'tro-ly-van-phong-ai': 'Trợ lý Văn phòng AI',
  'quan-tri-nha-truong': 'Quản trị Nhà trường',
  'cong-cu-ai': 'Công cụ AI',
  'tro-choi': 'Trò chơi Giáo dục',
  'tien-ich-lop-hoc': 'Tiện ích Lớp học',
  'kho-hoc-lieu': 'Kho Học Liệu Số',
  'kho-prompt-skill': 'Kho Prompt & Skill AI',
  'khoa-hoc': 'Khóa học & Video',
  'cua-hang': 'Gói Thành viên & Cửa hàng',
  'huong-dan': 'Hướng dẫn & Chính sách',
  'tai-khoan': 'Tài khoản Google',
  'cong-tac-vien': 'Cổng Cộng tác viên (CTV)',
  'quan-tri': 'Cổng Quản trị Admin'
};

let lastRouteKey = '';
const navHistoryStack = [];

function renderGlobalBackBar(mainEl, route) {
  const existing = mainEl.querySelector('#app-back-bar');
  if (existing) existing.remove();

  const lastUndo = undoManager.getLast();
  const isHome = !route || route === 'trang-chu';
  if (isHome && !lastUndo) return;

  const label = ROUTE_LABELS[route] || 'Chuyên mục';
  const bar = document.createElement('div');
  bar.id = 'app-back-bar';
  bar.className = 'container no-print';
  bar.innerHTML = `
    <div class="app-back-bar">
      <div class="flex items-center gap-2 flex-wrap">
        ${!isHome ? `
          <button type="button" id="global-back-btn" class="btn btn-secondary btn-sm">← Quay lại</button>
          <a href="#trang-chu" class="btn btn-ghost btn-sm" style="border:1px solid var(--border-soft);">🏠 Trang chủ</a>
          <span class="text-muted" style="font-size:14.5px;">Trang chủ › <strong style="color:var(--orange-700);">${escapeHtml(label)}</strong></span>
        ` : `
          <span class="text-muted" style="font-size:14.5px;"><strong>Thao tác gần nhất:</strong> Bạn có thể bấm Hoàn tác để khôi phục lại nội dung vừa sửa/xóa.</span>
        `}
      </div>
      ${lastUndo ? `
        <button type="button" id="global-undo-btn" class="btn btn-gold btn-sm">↩ Hoàn tác: ${escapeHtml(lastUndo.label)}</button>
      ` : ''}
    </div>
  `;
  mainEl.prepend(bar);

  bar.querySelector('#global-back-btn')?.addEventListener('click', () => {
    if (navHistoryStack.length > 1) {
      navHistoryStack.pop();
      const prevHash = navHistoryStack[navHistoryStack.length - 1] || '#trang-chu';
      window.location.hash = prevHash;
    } else if (window.history.length > 1) {
      window.history.back();
    } else {
      window.location.hash = '#trang-chu';
    }
  });

  bar.querySelector('#global-undo-btn')?.addEventListener('click', async () => {
    const ok = await undoManager.undoLast();
    if (ok) renderCurrentRoute(true);
  });
}

function renderCurrentRoute(force = false) {
  captureReferralCodeFromUrl();
  const { route, params } = parseHash();
  // Smooth-scroll in-page anchors (e.g. #sec-live-trial, #sec-discovery) without resetting scroll to top
  if (route.startsWith('sec-')) {
    const anchorEl = document.getElementById(route);
    if (anchorEl) {
      anchorEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
  }
  const routeKey = `${route}?${JSON.stringify(params)}`;
  const mainEl = document.getElementById('app-main');
  if (!mainEl) return;

  // Track clean in-app history stack for the global "← Quay lại" button
  const curHash = window.location.hash || '#trang-chu';
  if (navHistoryStack[navHistoryStack.length - 1] !== curHash) {
    navHistoryStack.push(curHash);
    if (navHistoryStack.length > 25) navHistoryStack.shift();
  }

  // Always close any open modal cleanly when navigating between routes
  const modalRoot = document.getElementById('modal-root');
  if (modalRoot && modalRoot.innerHTML) modalRoot.innerHTML = '';

  renderNavbar(route);
  renderFooter();

  if (force || routeKey !== lastRouteKey) {
    lastRouteKey = routeKey;
    const handler = ROUTES[route] || renderHomePage;
    mainEl.style.animation = 'none';
    // Trigger reflow for smooth transition
    void mainEl.offsetWidth;
    mainEl.style.animation = 'fadeSlideIn 0.24s ease-out';
    handler(mainEl, params);
    renderGlobalBackBar(mainEl, route);
    store.recordPageView(route);
    window.scrollTo(0, 0);
  }
}

function initGlobalControls() {
  document.getElementById('btn-back-home')?.addEventListener('click', () => {
    window.location.hash = '#trang-chu';
  });
  document.getElementById('btn-quick-support')?.addEventListener('click', () => {
    openFloatingZaloSupportModal();
  });
  document.getElementById('btn-scroll-top')?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // Ctrl+K Global Search shortcut
  window.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      openGlobalSearchModal();
    }
  });
}

// Re-render header/footer when store updates theme, brand, cart, etc.
store.subscribe(() => {
  const { route } = parseHash();
  renderNavbar(route);
  renderFooter();
});
audioManager.subscribe(() => {
  const { route } = parseHash();
  renderNavbar(route);
});
notificationFeed.subscribe(() => {
  const { route } = parseHash();
  renderNavbar(route);
});
undoManager.subscribe(() => {
  const mainEl = document.getElementById('app-main');
  if (!mainEl) return;
  const { route } = parseHash();
  renderGlobalBackBar(mainEl, route);
});

async function handleOAuthHashIfNeeded() {
  const hasOAuthHash = window.location.hash.includes('access_token=') || window.location.hash.includes('error=');
  if (!hasOAuthHash) return false;
  try {
    const handledOAuth = await supabaseService.handleOAuthCallbackIfPresent();
    if (handledOAuth) {
      const u = store.getState().user;
      renderCurrentRoute(true);
      showToast(`Đã đăng nhập Google thành công: ${u.email || u.name}`, 'success');
      return true;
    }
  } catch (err) {
    renderCurrentRoute(true);
    showToast(`Lỗi xác thực Google: ${err?.message || 'Vui lòng thử lại.'}`, 'error');
    return true;
  }
  return false;
}

window.addEventListener('hashchange', async () => {
  const handled = await handleOAuthHashIfNeeded();
  if (!handled) renderCurrentRoute(true);
});

async function bootstrapApp() {
  initGlobalControls();
  // 1. Render UI IMMEDIATELY so the app NEVER hangs on "Đang khởi tạo..." while waiting on network
  renderCurrentRoute(true);
  // 2. Capture Google OAuth redirect hash or refresh existing Supabase session asynchronously
  const handledOAuth = await handleOAuthHashIfNeeded();
  if (!handledOAuth && supabaseService.isConfigured() && supabaseService.getSession()?.access_token) {
    try {
      await supabaseService.syncProfileToStore();
      renderCurrentRoute(true);
    } catch {
      // Keep local workspace usable even if Supabase session refresh fails
    }
  }
  // 3. Auto-pull latest real data (Apps, Resources, Announcements, Admin Orders/Profiles) for live notifications
  if (supabaseService.isConfigured()) {
    notificationFeed.refreshLiveData().then((res) => {
      if (!res?.ok) return;
      const modalOpen = Boolean(document.getElementById('modal-root')?.innerHTML.trim());
      const activeTag = document.activeElement?.tagName || '';
      const userTyping = ['INPUT', 'TEXTAREA', 'SELECT'].includes(activeTag);
      if (!modalOpen && !userTyping) {
        renderCurrentRoute(true);
      }
    }).catch(() => {});
  }
  adminNotifyService.notifySiteVisit(parseHash().route);
}

if (document.readyState === 'loading') {
  window.addEventListener('DOMContentLoaded', bootstrapApp);
} else {
  bootstrapApp();
}
