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
import { showToast } from './utils/ui.js';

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

let lastRouteKey = '';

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
    store.recordPageView(route);
    window.scrollTo(0, 0);
  }
}

function initGlobalControls() {
  document.getElementById('btn-back-home')?.addEventListener('click', () => {
    window.location.hash = '#trang-chu';
  });
  document.getElementById('btn-quick-support')?.addEventListener('click', () => {
    window.location.hash = '#huong-dan';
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
      if (res?.ok) renderCurrentRoute(true);
    }).catch(() => {});
  }
  adminNotifyService.notifySiteVisit(parseHash().route);
}

if (document.readyState === 'loading') {
  window.addEventListener('DOMContentLoaded', bootstrapApp);
} else {
  bootstrapApp();
}
