/**
 * AI MASTER 360 - TRANG QUẢN TRỊ TRUNG TÂM (CENTRAL NO-CODE ADMIN DASHBOARD)
 * - Giao diện Cam – Trắng – Kem, Font Times New Roman, Thanh menu bên trái (Left Sidebar)
 * - Đủ 15 nhóm chức năng quản trị không cần lập trình
 * - Biểu mẫu thêm công cụ chuẩn (Tên đỏ "AI MASTER 360", ảnh logo.nhat.jpg, kéo thả tệp & dán ảnh clipboard, 15 trường đầy đủ, Xuất bản/Bản nháp)
 * - Thông báo minh bạch trạng thái LocalStorage + Phương án CSDL trực tuyến (Supabase SQL + RLS)
 * - Khóa bảo mật Web Crypto SHA-256 do chủ sở hữu tự thiết lập (TUYỆT ĐỐI không có mật khẩu quản trị công khai trong mã nguồn)
 */
import { store } from '../store.js';
import { escapeHtml, formatCurrency, showToast, copyToClipboard } from '../utils/ui.js';
import { exportTextFile } from '../utils/export.js';
import { iconSvg } from '../utils/icons.js';
import { supabaseService } from '../services/supabaseClient.js';
import { aiService, GEMINI_MODELS } from '../services/aiService.js';
import { adminNotifyService } from '../services/notifyService.js';
import { buildQrVisualHtml, getVideoEmbedInfo, openVideoModal, extractCleanUrl, wirePasteLinkInput } from '../utils/portalMedia.js';
import { DEFAULT_RESOURCE_TAXONOMY } from '../data/resourceTaxonomy.js';
import { resourceStorage } from '../services/resourceStorage.js';
import { openResourceUploadModal, openResourcePreviewModal, openMoveResourceModal } from '../components/resourceModals.js';

async function sha256Hex(str) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

const SUPABASE_SCHEMA_SQL = `-- AI MASTER 360: Kiến trúc Cơ sở dữ liệu Trực tuyến (Supabase PostgreSQL + RLS)
-- Mục đích: Đồng bộ nội dung xuất bản tới TẤT CẢ người truy cập và bảo vệ quyền ghi ở phía máy chủ.

create table public.site_settings (
  id text primary key default 'main',
  config jsonb not null,
  updated_at timestamptz default now()
);

create table public.tools (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  title_color text default '#DC2626',
  avatar_url text,
  description text not null,
  category text not null,
  guide text,
  website_url text,
  ai_studio_url text,
  drive_url text,
  youtube_url text,
  html_content text,
  resource_file_url text,
  prompt_text text,
  price numeric default 0,
  access_type text check (access_type in ('free','paid')) default 'free',
  status text check (status in ('published','draft')) default 'draft',
  sort_order int default 0,
  created_at timestamptz default now()
);

create table public.user_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text check (role in ('free','pro','admin')) not null default 'free'
);

-- Bật Row-Level Security (Bảo mật phân quyền thực tế trên máy chủ)
alter table public.tools enable row level security;
create policy "Public read published tools" on public.tools
  for select using (status = 'published');
create policy "Admin full manage tools" on public.tools
  for all using (
    exists (select 1 from public.user_roles r where r.user_id = auth.uid() and r.role = 'admin')
  );`;

export function renderAdminCmsPage(container) {
  let activeSec = 'tools';
  let editingToolId = null;

  const sidebarItems = [
    { id: 'tools', svg: 'layers', label: '1. Thêm & Quản lý Công cụ (3, 4, 8, 14)' },
    { id: 'brand', svg: 'settings', label: '2. Thương hiệu, Logo & Liên hệ (1, 12)' },
    { id: 'menu', svg: 'menu', label: '3. Menu, Chuyên mục & Thông báo (2)' },
    { id: 'media-res', svg: 'folder', label: '4. QUẢN LÝ KHO HỌC LIỆU & Media (5, 6)' },
    { id: 'prompts-articles', svg: 'fileText', label: '5. Prompt, Bài viết & Khóa học (7, 9, 10)' },
    { id: 'shop-orders', svg: 'shoppingBag', label: '6. Sản phẩm số & Đơn hàng (11)' },
    { id: 'members', svg: 'user', label: '7. Thành viên & Phân quyền (13)' },
    { id: 'db-security', svg: 'shield', label: '8. CSDL Trực tuyến, Bảo mật & Sao lưu (15)' },
    { id: 'alerts', svg: 'bell', label: '9. Thông báo Truy cập & Thanh toán' }
  ];

  function render() {
    const state = store.getState();
    const sec = state.adminSecurity || { lockHashSha256: '', sessionUnlocked: true };
    const isOnlineDb = supabaseService.isConfigured();
    const isServerAdmin = isOnlineDb && state.user?.authSource === 'supabase' && state.user?.role === 'admin';

    // When Supabase Auth is enabled, enforce server-verified admin role before opening CMS
    if (isOnlineDb && !isServerAdmin) {
      renderCloudAdminGuard();
      return;
    }

    // Strict Portal Separation: Block non-admin sessions (Guest / User / CTV) at the dedicated Admin Portal Gate
    if (!isOnlineDb && state.user?.role !== 'admin') {
      renderLocalAdminGate();
      return;
    }

    // If owner configured a local SHA-256 lock passphrase and session is locked, show Auth Gate!
    if (sec.lockHashSha256 && !sec.sessionUnlocked) {
      renderLockGate();
      return;
    }

    const publishedTools = (state.customTools || []).filter((t) => t.status !== 'draft').length;
    const draftTools = (state.customTools || []).filter((t) => t.status === 'draft').length;
    const lastVerified = state.siteConfig.cloudDbConfig?.lastVerifiedAt || '';

    container.innerHTML = `
      <div class="container">
        <section class="page-banner" style="background:linear-gradient(135deg,#7C2D12 0%,#C2410C 55%,#EA580C 100%);">
          <div>
            <div class="hero-pill" style="margin-bottom:8px;background:rgba(254,243,199,0.2);border-color:#FDE68A;">${iconSvg('shield', 15)} CHẾ ĐỘ QUẢN TRỊ VIÊN (ADMIN PORTAL) · Tách biệt với Người dùng &amp; Cộng tác viên</div>
            <h1>TRANG QUẢN TRỊ TRUNG TÂM – ${escapeHtml(state.siteConfig.brandName)}</h1>
            <p>Quản lý thương hiệu, công cụ AI, gói Năm/Vĩnh viễn, tài khoản đăng nhập, phân quyền, mã mời CTV, đơn hàng và sao lưu.</p>
          </div>
          <div class="flex gap-2 flex-wrap">
            <button type="button" class="btn btn-gold btn-sm" id="cms-go-alerts">${iconSvg('bell', 15)} Thông báo (${adminNotifyService.getUnreadCount()} mới)</button>
            <a href="#trang-chu" class="btn btn-secondary btn-sm">${iconSvg('home', 15)} Xem Trang chủ</a>
            <button type="button" class="btn btn-gold btn-sm" id="cms-quick-backup">${iconSvg('download', 15)} Sao lưu JSON</button>
            <button type="button" class="btn btn-danger btn-sm" id="cms-exit-admin">${iconSvg('shield', 15)} Thoát chế độ Admin</button>
          </div>
        </section>

        <!-- HONEST STORAGE STATUS BANNER -->
        <div class="notice ${isOnlineDb && lastVerified ? 'notice-success' : 'notice-warning'}">
          <strong>${isOnlineDb
            ? (lastVerified ? `Trạng thái CSDL Trực tuyến: Đã xác minh kết nối Supabase (${escapeHtml(lastVerified)})` : 'Trạng thái CSDL Trực tuyến: Đã nhập cấu hình Supabase — Chưa kiểm thử kết nối thực tế')
            : 'Trạng thái lưu trữ hiện tại: LocalStorage (Chưa kết nối CSDL Trực tuyến Supabase)'}</strong><br/>
          ${isOnlineDb
            ? `Dự án: <code>${escapeHtml(supabaseService.getConfig().url)}</code> · Xác thực Quản trị qua Supabase Auth + PostgreSQL RLS.`
            : 'Các công cụ, bài viết, học liệu và cấu hình bạn xuất bản hiện lưu trên <strong>trình duyệt đang sử dụng</strong>. Mã nguồn &amp; lược đồ SQL Supabase đã được chuẩn bị sẵn — vào mục <strong>8. CSDL Trực tuyến, Bảo mật &amp; Sao lưu</strong> để sao lưu LocalStorage, dán thông số Supabase miễn phí và kiểm thử kết nối thực tế.'}
        </div>

        <!-- KPI SUMMARY STRIP -->
        <div class="grid-4 mb-3">
          <div class="card-soft text-center"><div style="font-size:28px;font-weight:700;color:var(--orange-700);">${publishedTools} / ${draftTools}</div><div>Công cụ Xuất bản / Nháp</div></div>
          <div class="card-soft text-center"><div style="font-size:28px;font-weight:700;color:var(--info);">${(state.resources || []).length} / ${(state.mediaLibrary || []).length}</div><div>Học liệu / Tệp Media</div></div>
          <div class="card-soft text-center"><div style="font-size:28px;font-weight:700;color:var(--success);">${(state.articles || []).length} / ${(state.courses || []).length}</div><div>Bài viết / Khóa học</div></div>
          <div class="card-soft text-center"><div style="font-size:28px;font-weight:700;color:var(--warning);">${state.analytics?.pageViews || 0} / ${state.analytics?.downloads || 0}</div><div>Lượt xem / Tải xuống</div></div>
        </div>

        <div class="hub-layout">
          <aside class="hub-sidebar" aria-label="Thanh menu Quản trị Trung tâm">
            <div class="hub-sidebar-title">${iconSvg('settings', 19)} Quản trị AI MASTER 360</div>
            <div class="hub-nav-list">
              ${sidebarItems.map((it) => `
                <button type="button" class="hub-nav-btn ${activeSec === it.id ? 'active' : ''}" data-csec="${it.id}">
                  ${iconSvg(it.svg, 17)} <span>${escapeHtml(it.label)}</span>
                </button>
              `).join('')}
            </div>
          </aside>

          <section id="cms-stage"></section>
        </div>
      </div>
    `;

    container.querySelector('#cms-go-alerts')?.addEventListener('click', () => { activeSec = 'alerts'; render(); });
    container.querySelector('#cms-quick-backup')?.addEventListener('click', () => {
      exportTextFile(`edu-ai-pro-backup-${new Date().toISOString().slice(0, 10)}.json`, store.exportBackupJson(), 'application/json;charset=utf-8');
      store.recordDownload();
      showToast('Đã tải tệp sao lưu toàn bộ hệ thống (.json)!', 'success');
    });

    container.querySelector('#cms-exit-admin')?.addEventListener('click', () => {
      store.update((s) => {
        if (s.adminSecurity?.lockHashSha256) s.adminSecurity.sessionUnlocked = false;
        s.user = { signedIn: false, name: 'Khách truy cập', email: '', role: 'guest', planType: 'trial', planExpiresAt: '', referralCode: '', referredBy: s.activeReferralCode || '', avatarInitial: 'K', authSource: 'local' };
      });
      showToast('Đã thoát chế độ Quản trị Admin và chuyển về giao diện Người dùng!', 'info');
      window.location.hash = '#trang-chu';
    });

    container.querySelectorAll('[data-csec]').forEach((b) => {
      b.addEventListener('click', () => { activeSec = b.dataset.csec; editingToolId = null; render(); });
    });

    const stage = container.querySelector('#cms-stage');
    if (activeSec === 'tools') mountToolsManager(stage);
    else if (activeSec === 'brand') mountBrandAndContacts(stage);
    else if (activeSec === 'menu') mountMenuAndAnnouncements(stage);
    else if (activeSec === 'media-res') mountMediaAndResources(stage);
    else if (activeSec === 'prompts-articles') mountPromptsArticlesCourses(stage);
    else if (activeSec === 'shop-orders') mountShopAndOrders(stage);
    else if (activeSec === 'members') mountMembersAndRoles(stage);
    else if (activeSec === 'alerts') mountAdminAlertsCenter(stage);
    else mountDbSecurityBackup(stage);
  }

  /* ---- DEDICATED LOCAL ADMIN PORTAL GATE (SEPARATE FROM USER & CTV LANES) ---- */
  function renderLocalAdminGate() {
    const state = store.getState();
    const hasLock = Boolean(state.adminSecurity?.lockHashSha256);
    const curRole = state.user?.role || 'guest';

    container.innerHTML = `
      <div class="container" style="max-width:620px;padding:36px 16px;">
        <div class="card text-center" style="border:2.5px solid var(--orange-600);">
          <div style="color:var(--orange-700);margin-bottom:10px;">${iconSvg('shield', 44)}</div>
          <span class="badge badge-pro mb-2">Phân luồng Nội bộ · Chỉ dành cho Quản trị viên</span>
          <h2 style="color:var(--orange-700);">Cổng Đăng nhập Quản trị Admin</h2>
          <p class="text-muted">Khu vực này được tách biệt hoàn toàn với <strong>Người dùng</strong> và <strong>Cộng tác viên (CTV)</strong>. Tài khoản hiện tại (<code>${escapeHtml(curRole)}</code>) không có quyền Quản trị.</p>

          ${hasLock ? `
            <form id="admin-gate-pw-form" class="mt-3" style="text-align:left;">
              <div class="form-group">
                <label class="form-label">Nhập mã bảo mật Quản trị (SHA-256) do chủ sở hữu thiết lập</label>
                <input type="password" id="ag-pw" class="form-control" placeholder="Nhập mã bí mật Quản trị..." required autocomplete="current-password" />
              </div>
              <button type="submit" class="btn btn-primary w-full">Xác thực &amp; Vào Cổng Quản trị Admin</button>
            </form>
          ` : `
            <div class="card-soft mt-3" style="text-align:left;">
              <h4 style="color:var(--orange-700);margin-bottom:6px;">Thiết lập phiên Chủ sở hữu Quản trị cục bộ</h4>
              <p class="text-muted" style="font-size:15px;">Bạn chưa đặt mã khóa Quản trị và chưa bật Supabase Auth. Bạn nên đặt ngay mã khóa bí mật riêng (băm SHA-256 trên máy này) hoặc vào thẳng phiên Chủ sở hữu để cấu hình:</p>
              <form id="admin-first-setup-form">
                <div class="form-group">
                  <label class="form-label">Đặt mã bảo mật Admin riêng (≥ 6 ký tự – khuyên dùng)</label>
                  <input type="password" id="ag-new-pw" class="form-control" minlength="6" placeholder="Nhập mã bí mật chỉ mình bạn biết..." required />
                </div>
                <div class="flex flex-wrap gap-2">
                  <button type="submit" class="btn btn-primary btn-sm">Đặt mã khóa &amp; Mở Cổng Admin</button>
                  <button type="button" class="btn btn-gold btn-sm" id="ag-enter-owner">Vào phiên Chủ sở hữu cục bộ</button>
                </div>
              </form>
            </div>
          `}

          <hr style="border:none;border-top:1.5px dashed var(--border-subtle);margin:20px 0;" />
          <div class="flex flex-wrap gap-2 justify-center">
            <a href="#trang-chu" class="btn btn-secondary btn-sm">${iconSvg('home', 15)} Về giao diện Người dùng</a>
            <a href="#cong-tac-vien" class="btn btn-secondary btn-sm">${iconSvg('share', 15)} Mở Cổng Cộng tác viên</a>
          </div>
        </div>
      </div>
    `;

    const activateLocalAdmin = () => {
      store.update((s) => {
        s.adminSecurity.sessionUnlocked = true;
        s.user = {
          signedIn: true,
          name: 'Chủ sở hữu (Admin)',
          email: 'admin@aimaster360.local',
          role: 'admin',
          planType: 'lifetime',
          planExpiresAt: '',
          referralCode: 'CTV-NHAT01',
          referredBy: '',
          avatarInitial: 'A',
          authSource: 'local'
        };
      });
      render();
    };

    container.querySelector('#admin-gate-pw-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const pw = container.querySelector('#ag-pw').value;
      const hash = await sha256Hex(pw);
      if (hash === store.getState().adminSecurity.lockHashSha256) {
        showToast('Xác thực Quản trị viên thành công!', 'success');
        activateLocalAdmin();
      } else {
        showToast('Mã bảo mật Quản trị chưa chính xác.', 'error');
      }
    });

    container.querySelector('#admin-first-setup-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const pw = container.querySelector('#ag-new-pw').value;
      const hash = await sha256Hex(pw);
      store.update((s) => { s.adminSecurity = { lockHashSha256: hash, sessionUnlocked: true }; });
      showToast('Đã đặt mã bảo mật SHA-256 và đăng nhập Cổng Quản trị Admin!', 'success');
      activateLocalAdmin();
    });

    container.querySelector('#ag-enter-owner')?.addEventListener('click', () => {
      showToast('Đã mở phiên Quản trị Chủ sở hữu cục bộ.', 'info');
      activateLocalAdmin();
    });
  }

  /* ---- SERVER-VERIFIED SUPABASE ADMIN GUARD ---- */
  function renderCloudAdminGuard() {
    const isLocalhost = ['localhost', '127.0.0.1'].includes(window.location.hostname);
    const user = store.getState().user;
    container.innerHTML = `
      <div class="container" style="max-width:620px;padding:36px 16px;">
        <div class="card text-center">
          <div style="color:var(--orange-700);margin-bottom:10px;">${iconSvg('shield', 44)}</div>
          <h2 style="color:var(--orange-700);">Trang Quản trị được bảo vệ bởi Supabase RLS</h2>
          <p class="text-muted">Website đang bật chế độ <strong>CSDL Trực tuyến (Supabase)</strong>. Chỉ tài khoản đã đăng nhập Supabase và có vai trò <code>admin</code> trong bảng <code>public.profiles</code> mới được phép mở Trang Quản trị.</p>
          <div class="card-soft mb-3" style="text-align:left;">
            <div><strong>Tài khoản hiện tại:</strong> ${escapeHtml(user?.email || 'Chưa đăng nhập Supabase')}</div>
            <div><strong>Vai trò máy chủ:</strong> <code>${escapeHtml(user?.authSource === 'supabase' ? user.role : 'guest')}</code></div>
          </div>
          <div class="flex flex-wrap gap-2 justify-center">
            <a href="#tai-khoan" class="btn btn-primary">Đăng nhập tài khoản Quản trị (Supabase)</a>
            ${user?.authSource === 'supabase' ? `<button type="button" class="btn btn-gold" id="cms-refresh-admin-role">🔄 Kiểm tra lại quyền Admin từ Supabase</button>` : ''}
            <a href="#trang-chu" class="btn btn-secondary">Về Trang chủ</a>
          </div>
          ${isLocalhost ? `
            <hr style="border:none;border-top:1.5px dashed var(--border-subtle);margin:20px 0;" />
            <p class="text-muted" style="font-size:14.5px;">Đang chạy trên <code>localhost</code>: Nếu bạn nhập nhầm Supabase URL/Key hoặc chưa chạy SQL cấp quyền <code>admin</code>, bạn có thể tạm tắt chế độ Supabase trên trình duyệt này (dữ liệu LocalStorage vẫn nguyên vẹn):</p>
            <button type="button" class="btn btn-ghost btn-sm" id="cms-fallback-local">Tạm quay lại chế độ Cục bộ để chỉnh cấu hình</button>
          ` : ''}
        </div>
      </div>
    `;
    container.querySelector('#cms-refresh-admin-role')?.addEventListener('click', async () => {
      try {
        await supabaseService.syncProfileToStore();
        const roleNow = store.getState().user?.role;
        showToast(roleNow === 'admin' ? 'Đã xác nhận quyền Quản trị viên (admin) thành công!' : `Vai trò máy chủ hiện tại vẫn là "${roleNow}". Hãy chạy lệnh SQL cấp quyền admin trên Supabase.`, roleNow === 'admin' ? 'success' : 'warning', 4500);
        render();
      } catch (err) {
        showToast(`Không thể đồng bộ quyền từ Supabase: ${err.message}`, 'error');
      }
    });
    container.querySelector('#cms-fallback-local')?.addEventListener('click', () => {
      store.update((st) => { st.siteConfig.cloudDbConfig.mode = 'localStorage'; });
      showToast('Đã chuyển tạm về chế độ cục bộ trên localhost.', 'info');
      render();
    });
  }

  /* ---- OWNER SECURITY LOCK GATE (ZERO HARDCODED PASSWORDS) ---- */
  function renderLockGate() {
    container.innerHTML = `
      <div class="container" style="max-width:540px;padding:36px 16px;">
        <div class="card text-center">
          <div style="color:var(--orange-700);margin-bottom:10px;">${iconSvg('shield', 44)}</div>
          <h2 style="color:var(--orange-700);">Xác thực Chủ sở hữu Trang Quản trị</h2>
          <p class="text-muted">Nhập mã bảo mật Quản trị do bạn tự thiết lập (đã băm SHA-256 cục bộ, không lưu mật khẩu công khai trong mã nguồn).</p>
          <form id="cms-unlock-form" class="mt-2">
            <div class="form-group">
              <input type="password" id="cms-unlock-pw" class="form-control" placeholder="Nhập mã bảo mật Quản trị..." required autocomplete="current-password" />
            </div>
            <button type="submit" class="btn btn-primary w-full">Mở khóa Trang Quản trị</button>
          </form>
        </div>
      </div>
    `;
    container.querySelector('#cms-unlock-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const pw = container.querySelector('#cms-unlock-pw').value;
      const hash = await sha256Hex(pw);
      if (hash === store.getState().adminSecurity.lockHashSha256) {
        store.update((s) => { s.adminSecurity.sessionUnlocked = true; });
        showToast('Xác thực thành công! Chào mừng trở lại Trang Quản trị.', 'success');
        render();
      } else {
        showToast('Mã bảo mật chưa chính xác. Vui lòng thử lại.', 'error');
      }
    });
  }

  /* ==================== 1. THÊM, SỬA, XÓA & SẮP XẾP CÔNG CỤ (AI MASTER 360) ==================== */
  function mountToolsManager(el) {
    const tools = store.getState().customTools || [];
    const editing = editingToolId ? tools.find((t) => t.id === editingToolId) : null;

    let avatarPreview = editing ? (editing.avatarUrl || './assets/images/logo.nhat.jpg') : './assets/images/logo.nhat.jpg';
    let qrImagePreview = editing?.qrImageUrl || '';
    let uploadedHtml = editing?.htmlContent || '';
    let uploadedHtmlName = editing?.htmlFileName || '';
    let uploadedResName = editing?.resourceFileName || '';
    let uploadedResData = editing?.resourceFileData || '';
    let uploadedVideoMeta = editing?.videoFileMeta ? { ...editing.videoFileMeta } : null;
    const isCoverMode = store.getState().siteConfig?.portalCoverMode !== false;

    const categories = [
      'Giáo dục số', 'Hành chính', 'Trợ lý Văn phòng AI', 'Quản trị nhà trường',
      'Công cụ AI', 'Trò chơi & Tiện ích', 'Kho Học liệu & Video', 'Cửa hàng'
    ];

    el.innerHTML = `
      <div class="card mb-3" style="border:2px solid var(--orange-500);background:linear-gradient(90deg,#FFF7ED,#FFFFFF);">
        <div class="flex justify-between items-center flex-wrap gap-2">
          <div>
            <div style="font-weight:700;color:var(--orange-700);font-size:19px;">${iconSvg('globe', 18)} Chế độ Website Bìa (Cổng Link ngoài · Mã QR · Video)</div>
            <div class="text-muted" style="font-size:15px;">
              ${isCoverMode
                ? '<strong>ĐANG BẬT:</strong> Trang chủ hiển thị giao diện Bìa Hệ Sinh Thái tập trung toàn bộ Link ngoài, Mã QR và Video bạn đăng (tự động đồng bộ Supabase cho mọi khách truy cập).'
                : '<strong>ĐANG TẮT:</strong> Trang chủ đang hiển thị chế độ đầy đủ kèm khu vực dùng thử tích hợp sẵn.'}
            </div>
          </div>
          <button type="button" class="btn ${isCoverMode ? 'btn-primary' : 'btn-gold'} btn-sm" id="cms-toggle-cover-mode">
            ${isCoverMode ? '✓ Đang dùng Website Bìa (Bấm để chuyển bản đầy đủ)' : 'Bật lại Chế độ Website Bìa'}
          </button>
        </div>
      </div>

      <form id="cms-tool-form" class="card mb-3">
        <div class="flex justify-between items-center flex-wrap gap-2 mb-2">
          <h2 style="margin:0;color:var(--orange-700);">${editing ? `Chỉnh sửa mục Link / QR / Video: ${escapeHtml(editing.name)}` : 'Đăng Link Ngoài · Mã QR · Video mới lên Bìa Web'}</h2>
          ${editing ? `<button type="button" class="btn btn-ghost btn-sm" id="tf-cancel-edit">Hủy chỉnh sửa</button>` : '<span class="badge badge-featured">Tự tạo Mã QR · Tự đồng bộ Supabase</span>'}
        </div>

        <div class="grid-2" style="align-items:start;">
          <div>
            <div class="form-group">
              <label class="form-label">Tên công cụ / Link App (Hiển thị nổi bật)</label>
              <input type="text" id="tf-name" class="form-control" style="color:#DC2626;font-weight:700;font-size:20px;" value="${escapeHtml(editing ? editing.name : '')}" placeholder="VD: Trợ lý Soạn Giáo án AI Studio / Game Vòng quay..." required />
            </div>
            <div class="grid-2">
              <div class="form-group">
                <label class="form-label">Màu tên công cụ</label>
                <input type="color" id="tf-color" class="form-control" style="height:46px;" value="${escapeHtml(editing?.titleColor || '#DC2626')}" />
              </div>
              <div class="form-group">
                <label class="form-label">Chuyên mục hiển thị</label>
                <select id="tf-cat" class="form-select">
                  ${categories.map((c) => `<option ${(editing?.category || 'Công cụ AI') === c ? 'selected' : ''}>${c}</option>`).join('')}
                </select>
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">Mô tả công cụ</label>
              <textarea id="tf-desc" class="form-textarea" style="min-height:80px;" placeholder="Mô tả rõ lợi ích và đối tượng sử dụng..." required>${escapeHtml(editing ? editing.desc : 'Hệ thống trợ lý AI đa năng hỗ trợ giáo viên và cán bộ hành chính tối ưu toàn diện công việc hàng ngày.')}</textarea>
            </div>
          </div>

          <!-- Avatar Dropzone & Clipboard Paste -->
          <div class="card-soft" id="tf-avatar-dropzone" style="border:2px dashed var(--border-orange);text-align:center;">
            <label class="form-label">Ảnh đại diện (Mặc định: logo.nhat.jpg · Kéo thả ảnh hoặc nhấn Ctrl+V)</label>
            <div style="width:112px;height:112px;margin:8px auto 12px;border-radius:18px;overflow:hidden;border:3px solid var(--border-orange);background:#FFF;">
              <img id="tf-avatar-img" src="${escapeHtml(avatarPreview)}" alt="Ảnh đại diện công cụ" style="width:100%;height:100%;object-fit:cover;" />
            </div>
            <input type="file" id="tf-avatar-file" class="form-control mb-1" accept="image/*" />
            <div class="flex justify-center gap-1 flex-wrap mt-1">
              <button type="button" class="btn btn-secondary btn-sm" id="tf-use-nhat">Dùng ảnh logo.nhat.jpg</button>
            </div>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Hướng dẫn sử dụng chi tiết</label>
          <textarea id="tf-guide" class="form-textarea" style="min-height:76px;" placeholder="Bước 1: ... Bước 2: ...">${escapeHtml(editing?.guide || 'Bước 1: Nhấn Bắt đầu để mở công cụ.\nBước 2: Nhập yêu cầu hoặc sao chép Prompt mẫu.\nBước 3: Kiểm tra kết quả và xuất tệp.')}</textarea>
        </div>

        <div class="grid-2">
          <div class="form-group">
            <label class="form-label">Đường dẫn Website / Web App chính (Link ngoài)</label>
            <div class="flex gap-1">
              <input type="text" id="tf-web" class="form-control" value="${escapeHtml(editing?.websiteUrl || '')}" placeholder="https://... (Canva, Quizizz, Web App, Vercel, Form...)" autocomplete="off" />
              <button type="button" class="btn btn-gold btn-sm" id="tf-paste-web" style="white-space:nowrap;">📋 Dán</button>
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Đường dẫn Google AI Studio / Gem / ChatGPT</label>
            <div class="flex gap-1">
              <input type="text" id="tf-aistudio" class="form-control" value="${escapeHtml(editing?.aiStudioUrl || '')}" placeholder="https://aistudio.google.com/..." autocomplete="off" />
              <button type="button" class="btn btn-gold btn-sm" id="tf-paste-ai" style="white-space:nowrap;">📋 Dán</button>
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Đường dẫn Google Drive / Kho tài liệu</label>
            <div class="flex gap-1">
              <input type="text" id="tf-drive" class="form-control" value="${escapeHtml(editing?.driveUrl || '')}" placeholder="https://drive.google.com/..." autocomplete="off" />
              <button type="button" class="btn btn-gold btn-sm" id="tf-paste-drive" style="white-space:nowrap;">📋 Dán</button>
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Link Video hướng dẫn (YouTube · TikTok · Facebook · Drive)</label>
            <div class="flex gap-1">
              <input type="text" id="tf-yt" class="form-control" value="${escapeHtml(editing?.youtubeUrl || editing?.videoUrl || '')}" placeholder="https://youtu.be/... | tiktok.com/@.../video/... | facebook.com/reel/..." autocomplete="off" />
              <button type="button" class="btn btn-gold btn-sm" id="tf-paste-yt" style="white-space:nowrap;">📋 Dán</button>
            </div>
          </div>
        </div>

        <!-- TẢI TỆP VIDEO HƯỚNG DẪN TRỰC TIẾP (MP4 / WEBM) HOẶC XEM THỬ LINK VIDEO -->
        <div class="card-soft mb-3" style="border:2px dashed var(--orange-500);background:#FFF7ED;">
          <div class="flex justify-between items-center flex-wrap gap-2 mb-2">
            <strong style="color:var(--orange-700);">${iconSvg('video', 16)} Video hướng dẫn sử dụng (Tải file MP4/WebM hoặc dán link YouTube / TikTok / Facebook ở trên)</strong>
            <span id="tf-vid-badge" class="badge badge-featured">YouTube · TikTok · Facebook · MP4/WebM</span>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <label class="btn btn-gold btn-sm" style="cursor:pointer;margin:0;">
              ${iconSvg('upload', 15)} Tải tệp Video từ máy (.mp4, .webm ≤ 50MB)
              <input type="file" id="tf-video-file" accept="video/mp4,video/webm,.mp4,.webm" style="display:none;" />
            </label>
            <button type="button" id="tf-vid-preview" class="btn btn-secondary btn-sm" style="${editing?.youtubeUrl || editing?.videoUrl || uploadedVideoMeta ? '' : 'display:none;'}">${iconSvg('play', 14)} Xem thử Video hướng dẫn</button>
            <button type="button" id="tf-vid-clear" class="btn btn-ghost btn-sm" style="${uploadedVideoMeta ? '' : 'display:none;'}">✕ Gỡ tệp video</button>
          </div>
          <div id="tf-vid-prog-wrap" style="display:none;margin-top:8px;">
            <div class="flex justify-between" style="font-size:13.5px;font-weight:700;color:var(--orange-700);margin-bottom:3px;">
              <span id="tf-vid-prog-txt">Đang tải video hướng dẫn...</span>
              <span id="tf-vid-prog-pct">0%</span>
            </div>
            <div style="height:8px;border-radius:99px;background:#FFEDD5;overflow:hidden;">
              <div id="tf-vid-prog-bar" style="height:100%;width:0%;background:linear-gradient(90deg,#EA580C,#F59E0B);transition:width 0.15s;"></div>
            </div>
          </div>
          <div id="tf-vid-note" class="text-muted mt-1" style="font-size:14px;">
            ${uploadedVideoMeta
              ? `✓ Đã gắn tệp video: <strong>${escapeHtml(uploadedVideoMeta.name)}</strong> (${escapeHtml(uploadedVideoMeta.sizeLabel || '')})${uploadedVideoMeta.storage === 'supabase' ? ' · ☁ Cloud Supabase' : ' · 💾 Cục bộ'}.`
              : 'Hỗ trợ người dùng xem hướng dẫn trực tiếp bằng YouTube, TikTok, Facebook Reels/Video, Google Drive hoặc tệp MP4/WebM tải lên.'}
          </div>
        </div>

        <!-- MÃ QR TỰ ĐỘNG HOẶC ẢNH QR RIÊNG -->
        <div class="card-soft mb-3" style="border:1.5px dashed var(--border-orange);background:#FFF7ED;">
          <div class="grid-2" style="align-items:center;">
            <div>
              <label class="form-label">${iconSvg('qrCode', 16)} Mã QR truy cập nhanh (Tự động sinh từ Link hoặc tải ảnh QR riêng)</label>
              <p class="text-muted" style="font-size:14.5px;margin-top:0;">Bỏ trống nếu muốn hệ thống <strong>tự tạo Mã QR sắc nét từ đường dẫn phía trên</strong>. Hoặc chọn/dán ảnh Mã QR có sẵn (Zalo, Drive, QR nhóm lớp...).</p>
              <input type="file" id="tf-qr-file" class="form-control mb-1" accept="image/*" />
              <div class="flex gap-2 mt-1 flex-wrap">
                <button type="button" class="btn btn-secondary btn-sm" id="tf-qr-auto">Dùng Mã QR tự động từ Link</button>
              </div>
            </div>
            <div id="tf-qr-preview" class="text-center" style="padding:6px;">
              ${buildQrVisualHtml(editing?.websiteUrl || editing?.aiStudioUrl || editing?.driveUrl || editing?.youtubeUrl || '', qrImagePreview, 130)}
            </div>
          </div>
        </div>

        <div class="grid-2">
          <div class="form-group card-soft" id="tf-html-drop" style="border:2px dashed var(--border-soft);">
            <label class="form-label">Tệp HTML trò chơi / Web App (Kéo thả hoặc chọn tệp .html ≤ 500KB – chạy cách ly)</label>
            <input type="file" id="tf-html-file" class="form-control" accept=".html,.htm" />
            <small id="tf-html-info" class="form-hint">${uploadedHtmlName ? `Đã nạp: ${escapeHtml(uploadedHtmlName)}` : 'Chưa đính kèm tệp HTML.'}</small>
          </div>
          <div class="form-group card-soft" id="tf-res-drop" style="border:2px dashed var(--border-soft);">
            <label class="form-label">Tệp học liệu đính kèm (Word, Excel, PowerPoint, PDF ≤ 2MB)</label>
            <input type="file" id="tf-res-file" class="form-control" accept=".doc,.docx,.xls,.xlsx,.ppt,.pptx,.pdf,.txt" />
            <small id="tf-res-info" class="form-hint">${uploadedResName ? `Đã đính kèm: ${escapeHtml(uploadedResName)}` : 'Chưa đính kèm tệp học liệu.'}</small>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Nội dung Prompt đi kèm (tùy chọn)</label>
          <textarea id="tf-prompt" class="form-textarea" style="min-height:80px;" placeholder="Dán câu lệnh Prompt để người dùng sao chép nhanh...">${escapeHtml(editing?.promptText || '')}</textarea>
        </div>

        <div class="grid-3">
          <div class="form-group">
            <label class="form-label">Giá bán nếu có (VNĐ)</label>
            <input type="number" id="tf-price" class="form-control" value="${Number(editing?.price || 0)}" min="0" step="1000" />
          </div>
          <div class="form-group">
            <label class="form-label">Trạng thái Miễn phí / Trả phí</label>
            <select id="tf-access" class="form-select">
              <option value="free" ${(editing?.accessType || 'free') === 'free' ? 'selected' : ''}>Miễn phí</option>
              <option value="paid" ${editing?.accessType === 'paid' ? 'selected' : ''}>Trả phí</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Trạng thái Xuất bản</label>
            <select id="tf-status" class="form-select">
              <option value="published" ${(editing?.status || 'published') === 'published' ? 'selected' : ''}>Xuất bản (Hiển thị ngay trên Trang chủ)</option>
              <option value="draft" ${editing?.status === 'draft' ? 'selected' : ''}>Bản nháp (Chỉ lưu nội bộ quản trị)</option>
            </select>
          </div>
        </div>

        <div class="flex flex-wrap gap-2">
          <button type="submit" class="btn btn-primary">${editing ? 'Lưu cập nhật công cụ' : 'Xuất bản / Lưu công cụ mới'}</button>
        </div>
      </form>

      <!-- TOOLS LIST WITH REORDER, EDIT, PUBLISH TOGGLE & DELETE -->
      <div class="card">
        <h3 style="color:var(--orange-700);margin-bottom:12px;">Danh sách Công cụ đã thêm (${tools.length}) — Sắp xếp, Sửa, Bật/Tắt Xuất bản</h3>
        ${tools.length ? `
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th>Ảnh</th><th>Tên công cụ</th><th>Chuyên mục</th><th>Loại</th><th>Trạng thái</th><th>Sắp xếp</th><th>Thao tác</th></tr></thead>
              <tbody>
                ${tools.map((t, idx) => `
                  <tr>
                    <td><img src="${escapeHtml(t.avatarUrl || './assets/images/logo.nhat.jpg')}" alt="" style="width:42px;height:42px;border-radius:10px;object-fit:cover;border:1.5px solid var(--border-orange);" /></td>
                    <td><strong style="color:${escapeHtml(t.titleColor || 'var(--text-primary)')};">${escapeHtml(t.name)}</strong></td>
                    <td>${escapeHtml(t.category)}</td>
                    <td><span class="badge ${t.accessType === 'paid' ? 'badge-pro' : 'badge-free'}">${t.accessType === 'paid' ? formatCurrency(t.price) : 'Miễn phí'}</span></td>
                    <td>
                      <button type="button" class="btn ${t.status === 'draft' ? 'btn-ghost' : 'btn-gold'} btn-sm t-toggle-st" data-id="${escapeHtml(t.id)}">
                        ${t.status === 'draft' ? 'Bản nháp' : 'Đã xuất bản'}
                      </button>
                    </td>
                    <td>
                      <button type="button" class="btn btn-ghost btn-sm t-mv-up" data-idx="${idx}" ${idx === 0 ? 'disabled' : ''}>⬆</button>
                      <button type="button" class="btn btn-ghost btn-sm t-mv-dn" data-idx="${idx}" ${idx === tools.length - 1 ? 'disabled' : ''}>⬇</button>
                    </td>
                    <td>
                      <div class="flex gap-1">
                        <button type="button" class="btn btn-secondary btn-sm t-edit" data-id="${escapeHtml(t.id)}">Sửa</button>
                        <button type="button" class="btn btn-danger btn-sm t-del" data-id="${escapeHtml(t.id)}">Xóa</button>
                      </div>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        ` : '<div class="notice notice-info">Chưa có công cụ tùy chỉnh nào. Biểu mẫu phía trên đã điền sẵn <strong>AI MASTER 360</strong> với ảnh <strong>logo.nhat.jpg</strong> — nhấn <strong>"Xuất bản / Lưu công cụ mới"</strong> để hiển thị ngay ngoài Trang chủ!</div>'}
      </div>
    `;

    // Live color sync on Name input
    el.querySelector('#tf-color')?.addEventListener('input', (e) => {
      el.querySelector('#tf-name').style.color = e.target.value;
    });

    // Helper for reading dropped/pasted/selected image
    const applyAvatarFile = (file) => {
      if (!file || !file.type.startsWith('image/')) return;
      if (file.size > 1500 * 1024) { showToast('Ảnh lớn hơn 1.5MB. Nên nén nhẹ trước khi lưu.', 'warning'); return; }
      const r = new FileReader();
      r.onload = () => {
        avatarPreview = r.result;
        el.querySelector('#tf-avatar-img').src = avatarPreview;
        showToast(`Đã cập nhật ảnh đại diện "${file.name || 'từ Clipboard'}"!`, 'success');
      };
      r.readAsDataURL(file);
    };

    const applyHtmlFile = (file) => {
      if (!file) return;
      if (file.size > 512 * 1024) { showToast('Tệp HTML vượt quá 500KB.', 'warning'); return; }
      const r = new FileReader();
      r.onload = () => {
        uploadedHtml = String(r.result || '');
        uploadedHtmlName = file.name;
        el.querySelector('#tf-html-info').textContent = `Đã nạp: ${file.name} (${(file.size / 1024).toFixed(1)} KB)`;
        showToast(`Đã nạp tệp HTML "${file.name}" (chạy cách ly an toàn).`, 'success');
      };
      r.readAsText(file);
    };

    const applyResourceFile = (file) => {
      if (!file) return;
      if (file.size > 2048 * 1024) { showToast('Tệp học liệu vượt quá 2MB (cho tệp lớn nên dùng liên kết Google Drive).', 'warning'); return; }
      uploadedResName = `${file.name} (${(file.size / 1024).toFixed(1)} KB)`;
      el.querySelector('#tf-res-info').textContent = `Đã đính kèm: ${uploadedResName}`;
      showToast(`Đã gắn tệp học liệu "${file.name}"!`, 'success');
    };

    // Drag & Drop helper
    const wireDrop = (zoneEl, handler) => {
      if (!zoneEl) return;
      ['dragenter', 'dragover'].forEach((ev) => zoneEl.addEventListener(ev, (e) => { e.preventDefault(); zoneEl.style.background = 'var(--orange-50)'; }));
      ['dragleave', 'drop'].forEach((ev) => zoneEl.addEventListener(ev, (e) => { e.preventDefault(); zoneEl.style.background = ''; }));
      zoneEl.addEventListener('drop', (e) => { const f = e.dataTransfer?.files?.[0]; if (f) handler(f); });
    };
    wireDrop(el.querySelector('#tf-avatar-dropzone'), applyAvatarFile);
    wireDrop(el.querySelector('#tf-html-drop'), applyHtmlFile);
    wireDrop(el.querySelector('#tf-res-drop'), applyResourceFile);

    // Clipboard paste image directly into form
    el.querySelector('#cms-tool-form')?.addEventListener('paste', (e) => {
      const items = e.clipboardData?.items || [];
      for (const it of items) {
        if (it.type.startsWith('image/')) { applyAvatarFile(it.getAsFile()); break; }
      }
    });

    el.querySelector('#tf-avatar-file')?.addEventListener('change', (e) => applyAvatarFile(e.target.files?.[0]));
    el.querySelector('#tf-use-nhat')?.addEventListener('click', () => {
      avatarPreview = './assets/images/logo.nhat.jpg';
      el.querySelector('#tf-avatar-img').src = avatarPreview;
    });
    el.querySelector('#tf-html-file')?.addEventListener('change', (e) => applyHtmlFile(e.target.files?.[0]));
    el.querySelector('#tf-res-file')?.addEventListener('change', (e) => applyResourceFile(e.target.files?.[0]));
    el.querySelector('#tf-cancel-edit')?.addEventListener('click', () => { editingToolId = null; mountToolsManager(el); });

    el.querySelector('#cms-toggle-cover-mode')?.addEventListener('click', async () => {
      const nextVal = !(store.getState().siteConfig?.portalCoverMode !== false);
      store.update((s) => {
        s.siteConfig.portalCoverMode = nextVal;
        s.siteConfig.portalCoverModeV2 = nextVal;
      });
      try {
        await supabaseService.adminSaveSiteSettings();
        showToast(nextVal ? 'Đã bật Chế độ Website Bìa và đồng bộ lên Supabase!' : 'Đã chuyển sang Chế độ Đầy đủ và đồng bộ lên Supabase!', 'success');
      } catch {
        showToast(nextVal ? 'Đã bật Chế độ Website Bìa (lưu cục bộ).' : 'Đã chuyển sang Chế độ Đầy đủ (lưu cục bộ).', 'info');
      }
      mountToolsManager(el);
    });

    const refreshQrPreview = () => {
      const link = el.querySelector('#tf-web')?.value.trim()
        || el.querySelector('#tf-aistudio')?.value.trim()
        || el.querySelector('#tf-drive')?.value.trim()
        || el.querySelector('#tf-yt')?.value.trim() || '';
      const stage = el.querySelector('#tf-qr-preview');
      if (stage) stage.innerHTML = buildQrVisualHtml(link, qrImagePreview, 130);
    };
    ['#tf-web', '#tf-aistudio', '#tf-drive', '#tf-yt'].forEach((sel) => {
      el.querySelector(sel)?.addEventListener('input', refreshQrPreview);
    });
    el.querySelector('#tf-qr-file')?.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file || !file.type.startsWith('image/')) return;
      if (file.size > 800 * 1024) { showToast('Ảnh QR nên nhỏ hơn 800KB.', 'warning'); return; }
      const r = new FileReader();
      r.onload = () => { qrImagePreview = r.result; refreshQrPreview(); showToast('Đã nạp ảnh Mã QR riêng!', 'success'); };
      r.readAsDataURL(file);
    });
    el.querySelector('#tf-qr-auto')?.addEventListener('click', () => {
      qrImagePreview = '';
      refreshQrPreview();
      showToast('Đã chuyển sang Mã QR tự động tạo từ đường dẫn.', 'info');
    });

    const normUrl = (raw) => extractCleanUrl(raw);

    wirePasteLinkInput(el.querySelector('#tf-web'), el.querySelector('#tf-paste-web'), refreshQrPreview);
    wirePasteLinkInput(el.querySelector('#tf-aistudio'), el.querySelector('#tf-paste-ai'), refreshQrPreview);
    wirePasteLinkInput(el.querySelector('#tf-drive'), el.querySelector('#tf-paste-drive'), refreshQrPreview);
    wirePasteLinkInput(el.querySelector('#tf-yt'), el.querySelector('#tf-paste-yt'), refreshQrPreview);

    // Live Video platform detection + direct video file upload in Tab 1
    const tfYtInput = el.querySelector('#tf-yt');
    const tfVidBadge = el.querySelector('#tf-vid-badge');
    const tfVidNote = el.querySelector('#tf-vid-note');
    const tfVidPrev = el.querySelector('#tf-vid-preview');
    const tfVidClear = el.querySelector('#tf-vid-clear');
    const tfVidProgWrap = el.querySelector('#tf-vid-prog-wrap');
    const tfVidProgTxt = el.querySelector('#tf-vid-prog-txt');
    const tfVidProgPct = el.querySelector('#tf-vid-prog-pct');
    const tfVidProgBar = el.querySelector('#tf-vid-prog-bar');

    const syncTfVideoUi = () => {
      const v = normUrl(tfYtInput?.value || '');
      const info = getVideoEmbedInfo(v, uploadedVideoMeta);
      if (tfVidBadge) tfVidBadge.textContent = info ? `✓ ${info.label}` : 'YouTube · TikTok · Facebook · MP4/WebM';
      if (tfVidPrev) tfVidPrev.style.display = info ? '' : 'none';
      if (tfVidClear) tfVidClear.style.display = uploadedVideoMeta ? '' : 'none';
    };
    tfYtInput?.addEventListener('input', syncTfVideoUi);
    syncTfVideoUi();

    el.querySelector('#tf-video-file')?.addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const ext = resourceStorage.getFileExtension(file.name);
      if (!['mp4', 'webm'].includes(ext)) {
        showToast('Chỉ hỗ trợ tải tệp video .MP4 hoặc .WEBM (tối đa 50 MB), hoặc dán link YouTube / TikTok / Facebook.', 'warning', 4500);
        e.target.value = '';
        return;
      }
      if (tfVidProgWrap) tfVidProgWrap.style.display = 'block';
      if (tfVidProgTxt) tfVidProgTxt.textContent = `Đang tải video "${file.name}"...`;
      try {
        const meta = await resourceStorage.storeFile(file, (pct) => {
          if (tfVidProgPct) tfVidProgPct.textContent = `${pct}%`;
          if (tfVidProgBar) tfVidProgBar.style.width = `${pct}%`;
        });
        uploadedVideoMeta = meta;
        if (meta.publicUrl && tfYtInput && !tfYtInput.value.trim()) tfYtInput.value = meta.publicUrl;
        if (tfVidNote) {
          tfVidNote.innerHTML = `✓ Đã tải video: <strong>${escapeHtml(meta.name)}</strong> (${escapeHtml(meta.sizeLabel)})${meta.storage === 'supabase' ? ' · ☁ Đã lưu trực tuyến Supabase!' : ' · 💾 Đã lưu cục bộ.'}`;
        }
        syncTfVideoUi();
        showToast(`Đã tải tệp video hướng dẫn "${meta.name}"!`, 'success');
      } catch (err) {
        showToast(`Tải video thất bại: ${err.message}`, 'error', 5000);
      } finally {
        setTimeout(() => { if (tfVidProgWrap) tfVidProgWrap.style.display = 'none'; }, 700);
        e.target.value = '';
      }
    });
    tfVidClear?.addEventListener('click', () => {
      if (uploadedVideoMeta?.publicUrl && tfYtInput?.value.trim() === uploadedVideoMeta.publicUrl) tfYtInput.value = '';
      uploadedVideoMeta = null;
      if (tfVidNote) tfVidNote.textContent = 'Đã gỡ tệp video. Bạn có thể chọn tệp mới hoặc dán link YouTube / TikTok / Facebook.';
      syncTfVideoUi();
    });
    tfVidPrev?.addEventListener('click', () => {
      const v = normUrl(tfYtInput?.value || '');
      openVideoModal({ title: el.querySelector('#tf-name')?.value.trim() || 'Video hướng dẫn', videoUrl: v, videoFileMeta: uploadedVideoMeta });
    });

    el.querySelector('#cms-tool-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const finalVideoUrl = normUrl(el.querySelector('#tf-yt').value) || uploadedVideoMeta?.publicUrl || '';
      const payload = {
        id: editing ? editing.id : 'ct-' + Date.now(),
        name: el.querySelector('#tf-name').value.trim(),
        titleColor: el.querySelector('#tf-color').value,
        avatarUrl: avatarPreview,
        desc: el.querySelector('#tf-desc').value.trim(),
        category: el.querySelector('#tf-cat').value,
        guide: el.querySelector('#tf-guide').value.trim(),
        websiteUrl: normUrl(el.querySelector('#tf-web').value),
        aiStudioUrl: normUrl(el.querySelector('#tf-aistudio').value),
        driveUrl: normUrl(el.querySelector('#tf-drive').value),
        youtubeUrl: finalVideoUrl,
        videoUrl: finalVideoUrl,
        videoFileMeta: uploadedVideoMeta || null,
        qrImageUrl: qrImagePreview,
        htmlContent: uploadedHtml,
        htmlFileName: uploadedHtmlName,
        resourceFileName: uploadedResName,
        resourceFileData: uploadedResData,
        promptText: el.querySelector('#tf-prompt').value.trim(),
        price: Number(el.querySelector('#tf-price').value) || 0,
        accessType: el.querySelector('#tf-access').value,
        status: el.querySelector('#tf-status').value,
        order: editing ? (editing.order ?? 1) : 1,
        color: '#FFF7ED'
      };

      store.update((s) => {
        if (editing) {
          const i = s.customTools.findIndex((x) => x.id === editing.id);
          if (i >= 0) s.customTools[i] = payload;
        } else {
          s.customTools.unshift(payload);
        }
        s.customTools.forEach((t, i) => { t.order = i + 1; });
      });
      editingToolId = null;

      let syncedOk = false;
      try {
        const synced = await supabaseService.adminUpsertTool(payload, payload.order);
        if (synced?.ok) {
          syncedOk = true;
          showToast(`Đã xuất bản "${payload.name}" và đồng bộ trực tuyến lên Supabase! Mọi người truy cập sẽ thấy ngay.`, 'success', 4200);
        } else {
          showToast(payload.status === 'published'
            ? `Đã xuất bản "${payload.name}" cục bộ (hãy đăng nhập Google Admin để đồng bộ lên Supabase)!`
            : `Đã lưu bản nháp "${payload.name}"!`, 'info', 4500);
        }
      } catch (err) {
        showToast(`Đã lưu trên máy (chưa đẩy được lên Supabase: ${err.message}).`, 'warning', 4500);
      }
      if (!syncedOk) {
        store.update((s) => {
          const t = (s.customTools || []).find((x) => x.id === payload.id);
          if (t) t._unsynced = true;
        });
      }
      render();
    });

    el.querySelectorAll('.t-toggle-st').forEach((b) => b.addEventListener('click', async () => {
      let target = null;
      store.update((s) => {
        const t = s.customTools.find((x) => x.id === b.dataset.id);
        if (t) {
          t.status = t.status === 'draft' ? 'published' : 'draft';
          target = { ...t };
        }
      });
      if (target) {
        try { await supabaseService.adminUpsertTool(target, target.order || 1); } catch { /* ignore */ }
      }
      render();
    }));

    el.querySelectorAll('.t-mv-up, .t-mv-dn').forEach((b) => b.addEventListener('click', () => {
      const idx = Number(b.dataset.idx);
      const dir = b.classList.contains('t-mv-up') ? -1 : 1;
      store.update((s) => {
        const j = idx + dir;
        if (j >= 0 && j < s.customTools.length) {
          [s.customTools[idx], s.customTools[j]] = [s.customTools[j], s.customTools[idx]];
          s.customTools.forEach((t, i) => { t.order = i + 1; });
        }
      });
      render();
    }));

    el.querySelectorAll('.t-edit').forEach((b) => b.addEventListener('click', () => {
      editingToolId = b.dataset.id;
      mountToolsManager(el);
    }));

    el.querySelectorAll('.t-del').forEach((b) => b.addEventListener('click', async () => {
      const delId = b.dataset.id;
      store.update((s) => { s.customTools = s.customTools.filter((x) => x.id !== delId); });
      try { await supabaseService.adminDeleteTool(delId); } catch { /* ignore */ }
      showToast('Đã xóa mục khỏi danh sách và máy chủ.', 'info');
      render();
    }));
  }

  /* ==================== 2. THƯƠNG HIỆU, LOGO, BANNER & LIÊN HỆ ==================== */
  function mountBrandAndContacts(el) {
    const cfg = store.getState().siteConfig;
    const c = cfg.contacts || {};
    el.innerHTML = `
      <form id="cms-brand-form" class="card">
        <h2 style="color:var(--orange-700);">Thương hiệu, Logo, Slogan, Banner & Thông tin Liên hệ</h2>
        <div class="grid-2">
          <div class="form-group"><label class="form-label">Tên thương hiệu</label><input type="text" id="cb-name" class="form-control" value="${escapeHtml(cfg.brandName)}" required /></div>
          <div class="form-group"><label class="form-label">Slogan</label><input type="text" id="cb-slogan" class="form-control" value="${escapeHtml(cfg.slogan)}" required /></div>
          <div class="form-group"><label class="form-label">Tiêu đề Banner Trang chủ</label><input type="text" id="cb-htitle" class="form-control" value="${escapeHtml(cfg.heroTitle)}" /></div>
          <div class="form-group"><label class="form-label">Thông điệp Banner</label><input type="text" id="cb-hmsg" class="form-control" value="${escapeHtml(cfg.heroMessage)}" /></div>
          <div class="form-group">
            <label class="form-label">Logo thương hiệu</label>
            <div class="flex gap-2 items-center mb-1">
              <button type="button" class="btn btn-secondary btn-sm" id="cb-set-nhat-logo">Dùng ảnh logo.nhat.jpg làm Logo</button>
            </div>
            <input type="file" id="cb-logo-file" class="form-control" accept="image/*" />
          </div>
          <div class="form-group">
            <label class="form-label">Tải ảnh Banner Trang chủ mới</label>
            <input type="file" id="cb-banner-file" class="form-control" accept="image/*" />
          </div>
        </div>
        <h3 style="color:var(--orange-700);margin-top:12px;">Thông tin Liên hệ chân trang</h3>
        <div class="grid-3">
          <div class="form-group"><label class="form-label">Facebook</label><input type="text" id="cb-fb" class="form-control" value="${escapeHtml(c.facebook || '')}" /></div>
          <div class="form-group"><label class="form-label">Zalo</label><input type="text" id="cb-zalo" class="form-control" value="${escapeHtml(c.zalo || '')}" /></div>
          <div class="form-group"><label class="form-label">TikTok</label><input type="text" id="cb-tt" class="form-control" value="${escapeHtml(c.tiktok || '')}" /></div>
          <div class="form-group"><label class="form-label">YouTube</label><input type="text" id="cb-yt" class="form-control" value="${escapeHtml(c.youtube || '')}" /></div>
          <div class="form-group"><label class="form-label">Email</label><input type="email" id="cb-email" class="form-control" value="${escapeHtml(c.email || '')}" /></div>
          <div class="form-group"><label class="form-label">Màu cam chủ đạo</label><input type="color" id="cb-color" class="form-control" style="height:46px;" value="${escapeHtml(cfg.primaryColor || '#EA580C')}" /></div>
        </div>
        <h3 style="color:var(--orange-700);margin-top:12px;">Chế độ Khách xem mẫu &amp; Dùng thử miễn phí trên Trang chủ</h3>
        <div class="card-soft mb-2">
          <label class="flex items-center gap-2 mb-2" style="font-weight:700;">
            <input type="checkbox" id="cb-trial-en" ${cfg.guestTrialConfig?.enabled !== false ? 'checked' : ''} style="width:19px;height:19px;" />
            Hiển thị khu vực "Xem mẫu &amp; Dùng thử trực tiếp (30 giây – Không cần đăng nhập)" ngay trên Trang chủ
          </label>
          <div class="grid-2">
            <div class="form-group"><label class="form-label">Nhãn chế độ dùng thử</label><input type="text" id="cb-trial-badge" class="form-control" value="${escapeHtml(cfg.guestTrialConfig?.badgeText || 'Cho xem & Dùng thử miễn phí – Không cần đăng nhập')}" /></div>
            <div class="form-group"><label class="form-label">Tiêu đề khung Dùng thử</label><input type="text" id="cb-trial-head" class="form-control" value="${escapeHtml(cfg.guestTrialConfig?.headline || 'Trải nghiệm trực tiếp AI MASTER 360 trong 30 giây')}" /></div>
          </div>
          <div class="form-group" style="margin-bottom:0;"><label class="form-label">Mô tả quyền lợi khách xem &amp; dùng thử</label><input type="text" id="cb-trial-sub" class="form-control" value="${escapeHtml(cfg.guestTrialConfig?.subtitle || 'Khách truy cập được xem trước 100% mẫu thực tế và dùng thử ngay trò chơi lớp học, soạn giáo án GDPT 2018, công văn A4 xuất DOCX mà không bắt buộc đăng ký.')}" /></div>
        </div>
        <button type="submit" class="btn btn-primary">Lưu &amp; Cập nhật toàn website</button>
      </form>
    `;

    el.querySelector('#cb-set-nhat-logo')?.addEventListener('click', () => {
      store.update((s) => { s.siteConfig.logoUrl = './assets/images/logo.nhat.jpg'; });
      showToast('Đã đặt logo.nhat.jpg làm Logo thương hiệu!', 'success');
    });

    const uploadImg = (id, key) => {
      el.querySelector(id)?.addEventListener('change', (e) => {
        const f = e.target.files?.[0];
        if (!f || f.size > 1500 * 1024) { showToast('Ảnh cần nhỏ hơn 1.5MB.', 'warning'); return; }
        const r = new FileReader();
        r.onload = () => { store.update((s) => { s.siteConfig[key] = r.result; }); showToast('Đã cập nhật ảnh thành công!', 'success'); };
        r.readAsDataURL(f);
      });
    };
    uploadImg('#cb-logo-file', 'logoUrl');
    uploadImg('#cb-banner-file', 'heroBannerUrl');

    el.querySelector('#cms-brand-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      store.update((s) => {
        s.siteConfig.brandName = el.querySelector('#cb-name').value.trim();
        s.siteConfig.slogan = el.querySelector('#cb-slogan').value.trim();
        s.siteConfig.heroTitle = el.querySelector('#cb-htitle').value.trim();
        s.siteConfig.heroMessage = el.querySelector('#cb-hmsg').value.trim();
        s.siteConfig.primaryColor = el.querySelector('#cb-color').value;
        s.siteConfig.contacts = {
          ...(s.siteConfig.contacts || {}),
          facebook: el.querySelector('#cb-fb').value.trim(),
          zalo: el.querySelector('#cb-zalo').value.trim(),
          tiktok: el.querySelector('#cb-tt').value.trim(),
          youtube: el.querySelector('#cb-yt').value.trim(),
          email: el.querySelector('#cb-email').value.trim()
        };
        s.siteConfig.guestTrialConfig = {
          enabled: el.querySelector('#cb-trial-en').checked,
          badgeText: el.querySelector('#cb-trial-badge').value.trim(),
          headline: el.querySelector('#cb-trial-head').value.trim(),
          subtitle: el.querySelector('#cb-trial-sub').value.trim()
        };
      });
      showToast('Đã lưu thay đổi Thương hiệu & Liên hệ!', 'success');
    });
  }

  /* ==================== 3. MENU, CHUYÊN MỤC & THÔNG BÁO ==================== */
  function mountMenuAndAnnouncements(el) {
    const s = store.getState();
    const sorted = [...s.menuItems].sort((a, b) => a.order - b.order);
    el.innerHTML = `
      <div class="grid-2" style="align-items:start;">
        <div class="card">
          <h3 style="color:var(--orange-700);">Sắp xếp & Ẩn/Hiện Thanh Menu chính</h3>
          ${sorted.map((m, idx) => `
            <div class="card-soft mb-1 flex justify-between items-center gap-2" style="padding:8px 12px;">
              <div><strong>${idx + 1}. ${escapeHtml(m.label)}</strong> <small class="text-muted">(${escapeHtml(m.route)})</small></div>
              <div class="flex gap-1">
                <button type="button" class="btn btn-ghost btn-sm mv-up" data-id="${m.id}">⬆</button>
                <button type="button" class="btn btn-ghost btn-sm mv-dn" data-id="${m.id}">⬇</button>
                <button type="button" class="btn ${m.visible !== false ? 'btn-secondary' : 'btn-danger'} btn-sm mv-vis" data-id="${m.id}">${m.visible !== false ? 'Hiện' : 'Ẩn'}</button>
              </div>
            </div>
          `).join('')}
        </div>

        <div class="card">
          <form id="cms-add-ann">
            <h3 style="color:var(--orange-700);">Đăng Thông báo Thực tế tới Nút Chuông (${(s.announcements || []).length})</h3>
            <div class="form-group"><label class="form-label">Tiêu đề thông báo</label><input type="text" id="an-title" class="form-control" placeholder="VD: Đã cập nhật kho giáo án mới tuần 15" required /></div>
            <div class="form-group"><label class="form-label">Phân loại</label><select id="an-type" class="form-select"><option>Cập nhật mới</option><option>Hướng dẫn</option><option>Sự kiện</option><option>Bảo mật &amp; Chi phí</option></select></div>
            <div class="form-group"><label class="form-label">Nội dung</label><textarea id="an-content" class="form-textarea" placeholder="Nhập nội dung thông báo thực tế gửi tới người dùng..." required></textarea></div>
            <button type="submit" class="btn btn-primary btn-sm">Đăng thông báo &amp; Đồng bộ Supabase</button>
          </form>
          ${(s.announcements || []).length ? `
            <hr style="border:none;border-top:1px dashed var(--border-subtle);margin:14px 0;" />
            <div style="font-weight:700;color:var(--orange-700);margin-bottom:8px;">Thông báo thực đang phát hành:</div>
            ${(s.announcements || []).map((a) => `
              <div class="flex justify-between items-center gap-2" style="padding:6px 0;border-bottom:1px solid var(--border-subtle);">
                <div><strong>${escapeHtml(a.title)}</strong> <small class="text-muted">(${escapeHtml(a.date || '')})</small></div>
                <button type="button" class="btn btn-danger btn-sm del-ann" data-id="${escapeHtml(a.id)}">Xóa</button>
              </div>
            `).join('')}
          ` : '<p class="text-muted mt-2" style="font-size:14.5px;">Chưa đăng thông báo thủ công nào (nút chuông vẫn tự động báo khi có App mới, Học liệu mới, Đơn hàng &amp; Thành viên mới).</p>'}
        </div>
      </div>
    `;
    const swap = (id, dir) => {
      store.update((st) => {
        st.menuItems.sort((a, b) => a.order - b.order);
        const i = st.menuItems.findIndex((x) => x.id === id);
        const j = i + dir;
        if (j >= 0 && j < st.menuItems.length) { [st.menuItems[i].order, st.menuItems[j].order] = [st.menuItems[j].order, st.menuItems[i].order]; }
      });
      mountMenuAndAnnouncements(el);
    };
    el.querySelectorAll('.mv-up').forEach((b) => b.addEventListener('click', () => swap(b.dataset.id, -1)));
    el.querySelectorAll('.mv-dn').forEach((b) => b.addEventListener('click', () => swap(b.dataset.id, 1)));
    el.querySelectorAll('.mv-vis').forEach((b) => b.addEventListener('click', () => {
      store.update((st) => { const m = st.menuItems.find((x) => x.id === b.dataset.id); if (m) m.visible = m.visible === false; });
      mountMenuAndAnnouncements(el);
    }));
    el.querySelector('#cms-add-ann')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      store.update((st) => {
        st.announcements.unshift({ id: 'ann-' + Date.now(), date: new Date().toLocaleString('vi-VN'), type: el.querySelector('#an-type').value, title: el.querySelector('#an-title').value.trim(), content: el.querySelector('#an-content').value.trim() });
      });
      try {
        await supabaseService.adminSaveSiteSettings();
        showToast('Đã đăng thông báo thực và đồng bộ lên Supabase tới mọi người dùng!', 'success');
      } catch {
        showToast('Đã đăng thông báo thực (lưu cục bộ).', 'success');
      }
      render();
    });
    el.querySelectorAll('.del-ann').forEach((b) => b.addEventListener('click', async () => {
      store.update((st) => { st.announcements = (st.announcements || []).filter((x) => x.id !== b.dataset.id); });
      try { await supabaseService.adminSaveSiteSettings(); } catch { /* ignore */ }
      showToast('Đã xóa thông báo.', 'info');
      render();
    }));
  }

  /* ==================== 4. QUẢN LÝ KHO HỌC LIỆU (THÊM/SỬA/DUYỆT/DANH MỤC ĐỘNG) & MEDIA ==================== */
  function mountMediaAndResources(el) {
    let subTab = 'list'; // 'list' | 'pending' | 'taxonomy' | 'media'
    let taxSelectedLvl = (store.getState().resourceTaxonomy?.levels?.[0]?.id) || 'mam-non';

    const renderSub = () => {
      const s = store.getState();
      const taxonomy = s.resourceTaxonomy || DEFAULT_RESOURCE_TAXONOMY;
      const levels = taxonomy.levels || [];
      const allRes = s.resources || [];
      const pendingRes = allRes.filter((r) => r.status === 'pending');
      const hubCfg = s.siteConfig?.resourceHubConfig || { allowMemberSubmissions: true };

      el.innerHTML = `
        <div class="card mb-3" style="border:2px solid var(--orange-500);background:linear-gradient(90deg,#FFF7ED,#FFFFFF);">
          <div class="flex justify-between items-center flex-wrap gap-2">
            <div>
              <h2 style="margin:0;color:var(--orange-700);">${iconSvg('folder', 22)} QUẢN LÝ KHO HỌC LIỆU SỐ</h2>
              <p class="text-muted" style="margin:4px 0 0;font-size:15px;">Toàn quyền thêm, sửa, thay thế tệp, di chuyển thư mục, duyệt bài thành viên gửi và tùy chỉnh danh mục Cấp học · Lớp · Môn · Chủ đề không cần sửa mã nguồn.</p>
            </div>
            <div class="flex gap-2 flex-wrap">
              <button type="button" class="btn btn-primary btn-sm" id="cms-res-open-upload">${iconSvg('upload', 15)} + Tải học liệu mới</button>
              <a href="#kho-hoc-lieu" class="btn btn-gold btn-sm">${iconSvg('external', 15)} Mở trang Kho Học liệu</a>
            </div>
          </div>
          <div class="tabs-bar mt-2" style="margin-bottom:0;">
            <button type="button" class="tab-btn ${subTab === 'list' ? 'active' : ''}" data-rstab="list">📚 Danh sách Học liệu (${allRes.length})</button>
            <button type="button" class="tab-btn ${subTab === 'pending' ? 'active' : ''}" data-rstab="pending">⏳ Duyệt bài thành viên (${pendingRes.length})</button>
            <button type="button" class="tab-btn ${subTab === 'taxonomy' ? 'active' : ''}" data-rstab="taxonomy">🗂 Danh mục Cấp · Lớp · Môn · Chủ đề</button>
            <button type="button" class="tab-btn ${subTab === 'media' ? 'active' : ''}" data-rstab="media">🎬 Thư viện Media &amp; Lưu trữ</button>
          </div>
        </div>

        <div id="cms-res-stage"></div>
      `;

      el.querySelector('#cms-res-open-upload')?.addEventListener('click', () => {
        openResourceUploadModal({ onSaved: () => renderSub() });
      });

      el.querySelectorAll('[data-rstab]').forEach((b) => {
        b.addEventListener('click', () => { subTab = b.dataset.rstab; renderSub(); });
      });

      const stage = el.querySelector('#cms-res-stage');

      if (subTab === 'list') {
        stage.innerHTML = `
          <div class="card">
            <div class="flex justify-between items-center flex-wrap gap-2 mb-2">
              <h3 style="margin:0;color:var(--orange-700);">Tất cả học liệu trong hệ thống (${allRes.length})</h3>
              <label class="flex items-center gap-2" style="font-weight:700;font-size:15px;cursor:pointer;">
                <input type="checkbox" id="cms-allow-mem-sub" ${hubCfg.allowMemberSubmissions !== false ? 'checked' : ''} style="width:18px;height:18px;" />
                Cho phép Thành viên gửi học liệu (trạng thái Chờ duyệt)
              </label>
            </div>
            <div class="table-wrap">
              <table class="data-table">
                <thead><tr><th>Tên học liệu</th><th>Cấp · Lớp · Môn</th><th>Loại &amp; Định dạng</th><th>Trạng thái</th><th>Xem / Tải</th><th>Thao tác Quản trị</th></tr></thead>
                <tbody>
                  ${allRes.map((r) => `
                    <tr>
                      <td>
                        <strong>${escapeHtml(r.title)}</strong>
                        <div class="text-muted" style="font-size:13px;">Tác giả: ${escapeHtml(r.author || 'AI MASTER 360')} · ${escapeHtml(r.updatedAt || '')}</div>
                      </td>
                      <td style="font-size:14px;">${escapeHtml(r.level)} › ${escapeHtml(r.grade || 'Đa lớp')}<br/><small class="text-muted">${escapeHtml(r.subject || 'Tổng hợp')}</small></td>
                      <td style="font-size:14px;">${escapeHtml(r.resourceType || r.format)}<br/><small class="text-muted">${escapeHtml(r.size || '')}</small></td>
                      <td>
                        <span class="badge ${r.status === 'pending' ? 'badge-featured' : (r.status === 'hidden' || r.status === 'draft' ? 'badge-pro' : 'badge-free')}">
                          ${r.status === 'pending' ? 'Chờ duyệt' : (r.status === 'draft' ? 'Bản nháp' : (r.status === 'hidden' ? 'Đã ẩn' : 'Đã xuất bản'))}
                        </span>
                      </td>
                      <td style="font-size:14px;">👁 ${Number(r.views || 0)} · 📥 ${Number(r.downloads || 0)}</td>
                      <td>
                        <div class="flex flex-wrap gap-1">
                          <button type="button" class="btn btn-secondary btn-sm cmr-prev" data-id="${escapeHtml(r.id)}">Xem</button>
                          <button type="button" class="btn btn-secondary btn-sm cmr-edit" data-id="${escapeHtml(r.id)}">Sửa</button>
                          <button type="button" class="btn btn-secondary btn-sm cmr-rep" data-id="${escapeHtml(r.id)}">Thay tệp</button>
                          <button type="button" class="btn btn-secondary btn-sm cmr-mov" data-id="${escapeHtml(r.id)}">Di chuyển</button>
                          <button type="button" class="btn btn-gold btn-sm cmr-pub" data-id="${escapeHtml(r.id)}">${r.status === 'published' ? 'Ẩn' : 'Xuất bản'}</button>
                          <button type="button" class="btn btn-danger btn-sm cmr-del" data-id="${escapeHtml(r.id)}">Xóa</button>
                        </div>
                      </td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        `;

        stage.querySelector('#cms-allow-mem-sub')?.addEventListener('change', async (e) => {
          store.update((st) => {
            if (!st.siteConfig.resourceHubConfig) st.siteConfig.resourceHubConfig = {};
            st.siteConfig.resourceHubConfig.allowMemberSubmissions = e.target.checked;
          });
          try { await supabaseService.adminSaveSiteSettings(); } catch { /* ignore */ }
          showToast(e.target.checked ? 'Đã bật quyền Thành viên gửi học liệu (chờ duyệt).' : 'Đã tắt quyền Thành viên gửi học liệu.', 'success');
        });

        const getR = (id) => (store.getState().resources || []).find((x) => x.id === id);
        stage.querySelectorAll('.cmr-prev').forEach((b) => b.addEventListener('click', () => { const it = getR(b.dataset.id); if (it) openResourcePreviewModal(it, renderSub); }));
        stage.querySelectorAll('.cmr-edit').forEach((b) => b.addEventListener('click', () => { const it = getR(b.dataset.id); if (it) openResourceUploadModal({ editingResource: it, onSaved: renderSub }); }));
        stage.querySelectorAll('.cmr-rep').forEach((b) => b.addEventListener('click', () => { const it = getR(b.dataset.id); if (it) openResourceUploadModal({ editingResource: it, focusFiles: true, onSaved: renderSub }); }));
        stage.querySelectorAll('.cmr-mov').forEach((b) => b.addEventListener('click', () => { const it = getR(b.dataset.id); if (it) openMoveResourceModal(it, renderSub); }));
        stage.querySelectorAll('.cmr-pub').forEach((b) => b.addEventListener('click', async () => {
          let upd = null;
          store.update((st) => {
            const it = st.resources.find((x) => x.id === b.dataset.id);
            if (it) { it.status = it.status === 'published' ? 'hidden' : 'published'; upd = { ...it }; }
          });
          if (upd) { try { await supabaseService.adminUpsertResource(upd); } catch { /* ignore */ } }
          showToast('Đã cập nhật trạng thái hiển thị học liệu!', 'success');
          renderSub();
        }));
        stage.querySelectorAll('.cmr-del').forEach((b) => b.addEventListener('click', async () => {
          const it = getR(b.dataset.id);
          if (!it || !confirm(`Xóa vĩnh viễn học liệu "${it.title}"?`)) return;
          for (const f of (it.files || [])) await resourceStorage.removeFile(f);
          store.update((st) => { st.resources = st.resources.filter((x) => x.id !== it.id); });
          try { await supabaseService.adminDeleteResource(it.id); } catch { /* ignore */ }
          showToast('Đã xóa học liệu.', 'info');
          renderSub();
        }));
      } else if (subTab === 'pending') {
        stage.innerHTML = `
          <div class="card">
            <h3 style="color:var(--orange-700);">Học liệu Thành viên gửi chờ duyệt (${pendingRes.length})</h3>
            ${pendingRes.length ? pendingRes.map((r) => `
              <div class="card-soft mb-2 flex justify-between items-center flex-wrap gap-2" style="background:#FFF7ED;">
                <div>
                  <strong>${escapeHtml(r.title)}</strong>
                  <div class="text-muted" style="font-size:14px;">${escapeHtml(r.level)} · ${escapeHtml(r.grade)} · ${escapeHtml(r.subject)} · Tác giả: ${escapeHtml(r.author || 'Thành viên')}</div>
                  <div style="font-size:14.5px;margin-top:4px;">${escapeHtml(r.desc)}</div>
                </div>
                <div class="flex gap-2">
                  <button type="button" class="btn btn-secondary btn-sm pnd-prev" data-id="${escapeHtml(r.id)}">Xem trước</button>
                  <button type="button" class="btn btn-primary btn-sm pnd-approve" data-id="${escapeHtml(r.id)}">✓ Duyệt &amp; Xuất bản</button>
                  <button type="button" class="btn btn-danger btn-sm pnd-reject" data-id="${escapeHtml(r.id)}">Từ chối &amp; Xóa</button>
                </div>
              </div>
            `).join('') : '<div class="notice notice-info">Hiện không có học liệu nào đang chờ duyệt.</div>'}
          </div>
        `;
        stage.querySelectorAll('.pnd-prev').forEach((b) => b.addEventListener('click', () => {
          const it = (store.getState().resources || []).find((x) => x.id === b.dataset.id);
          if (it) openResourcePreviewModal(it, renderSub);
        }));
        stage.querySelectorAll('.pnd-approve').forEach((b) => b.addEventListener('click', async () => {
          let upd = null;
          store.update((st) => {
            const it = st.resources.find((x) => x.id === b.dataset.id);
            if (it) { it.status = 'published'; upd = { ...it }; }
          });
          if (upd) { try { await supabaseService.adminUpsertResource(upd); } catch { /* ignore */ } }
          showToast(`Đã duyệt và xuất bản công khai "${upd?.title}"!`, 'success');
          renderSub();
        }));
        stage.querySelectorAll('.pnd-reject').forEach((b) => b.addEventListener('click', async () => {
          const it = (store.getState().resources || []).find((x) => x.id === b.dataset.id);
          if (!it) return;
          for (const f of (it.files || [])) await resourceStorage.removeFile(f);
          store.update((st) => { st.resources = st.resources.filter((x) => x.id !== it.id); });
          try { await supabaseService.adminDeleteResource(it.id); } catch { /* ignore */ }
          showToast('Đã từ chối và xóa học liệu chờ duyệt.', 'info');
          renderSub();
        }));
      } else if (subTab === 'taxonomy') {
        const curLvl = levels.find((l) => l.id === taxSelectedLvl) || levels[0];
        stage.innerHTML = `
          <div class="grid-2" style="align-items:start;">
            <div class="card">
              <h3 style="color:var(--orange-700);">Quản lý Cấp học (${levels.length})</h3>
              <div class="flex flex-wrap gap-1 mb-2">
                ${levels.map((l) => `
                  <button type="button" class="btn ${l.id === curLvl?.id ? 'btn-primary' : 'btn-secondary'} btn-sm tax-pick-lvl" data-lid="${escapeHtml(l.id)}">${escapeHtml(l.name)}</button>
                `).join('')}
              </div>
              <form id="tax-add-lvl-form" class="card-soft mb-2">
                <label class="form-label">Thêm Cấp học / Nhóm thư mục mới</label>
                <div class="flex gap-1">
                  <input type="text" id="tax-new-lvl-name" class="form-control" placeholder="VD: Giáo dục thường xuyên" required />
                  <button type="submit" class="btn btn-gold btn-sm">+ Thêm cấp</button>
                </div>
              </form>
              ${curLvl ? `
                <div class="card-soft">
                  <div class="flex justify-between items-center mb-2">
                    <strong>Chỉnh sửa cấp: ${escapeHtml(curLvl.name)}</strong>
                    ${levels.length > 1 ? `<button type="button" class="btn btn-danger btn-sm" id="tax-del-lvl">Xóa cấp này</button>` : ''}
                  </div>
                  <div class="mb-2">
                    <label class="form-label">Danh sách ${escapeHtml(curLvl.gradeLabel || 'Lớp / Độ tuổi')} (${(curLvl.grades || []).length})</label>
                    <div class="flex flex-wrap gap-1 mb-2">
                      ${(curLvl.grades || []).map((g, gi) => `<span class="badge badge-featured" style="gap:6px;">${escapeHtml(g)} <button type="button" class="tax-del-gr" data-gi="${gi}" style="border:none;background:none;color:inherit;cursor:pointer;font-weight:700;">✕</button></span>`).join('')}
                    </div>
                    <form id="tax-add-gr-form" class="flex gap-1">
                      <input type="text" id="tax-new-gr" class="form-control" placeholder="Thêm lớp / độ tuổi mới..." required />
                      <button type="submit" class="btn btn-primary btn-sm">+ Thêm</button>
                    </form>
                  </div>
                  <div>
                    <label class="form-label">Danh sách ${escapeHtml(curLvl.subjectLabel || 'Môn / Lĩnh vực')} (${(curLvl.subjects || []).length})</label>
                    <div class="flex flex-wrap gap-1 mb-2">
                      ${(curLvl.subjects || []).map((sb, si) => `<span class="badge badge-free" style="gap:6px;">${escapeHtml(sb)} <button type="button" class="tax-del-sb" data-si="${si}" style="border:none;background:none;color:inherit;cursor:pointer;font-weight:700;">✕</button></span>`).join('')}
                    </div>
                    <form id="tax-add-sb-form" class="flex gap-1">
                      <input type="text" id="tax-new-sb" class="form-control" placeholder="Thêm môn học / lĩnh vực mới..." required />
                      <button type="submit" class="btn btn-primary btn-sm">+ Thêm</button>
                    </form>
                  </div>
                </div>
              ` : ''}
            </div>

            <div class="card">
              <h3 style="color:var(--orange-700);">Quản lý Chủ đề học liệu (${(taxonomy.topics || []).length})</h3>
              <form id="tax-add-tp-form" class="flex gap-1 mb-2">
                <input type="text" id="tax-new-tp" class="form-control" placeholder="Thêm chủ đề mới..." required />
                <button type="submit" class="btn btn-primary btn-sm">+ Thêm chủ đề</button>
              </form>
              <div class="flex flex-wrap gap-1 mb-3">
                ${(taxonomy.topics || []).map((tp, ti) => `<span class="badge badge-featured" style="gap:6px;">${escapeHtml(tp)} <button type="button" class="tax-del-tp" data-ti="${ti}" style="border:none;background:none;color:inherit;cursor:pointer;font-weight:700;">✕</button></span>`).join('')}
              </div>
              <div class="flex gap-2 flex-wrap">
                <button type="button" class="btn btn-gold btn-sm" id="tax-sync-cloud">☁ Lưu &amp; Đồng bộ Danh mục lên Supabase</button>
                <button type="button" class="btn btn-ghost btn-sm" id="tax-reset-default">↺ Khôi phục danh mục chuẩn 4 cấp</button>
              </div>
            </div>
          </div>
        `;

        const persistTax = async (msg) => {
          try { await supabaseService.adminSaveSiteSettings(); } catch { /* ignore */ }
          showToast(msg, 'success');
          renderSub();
        };

        stage.querySelectorAll('.tax-pick-lvl').forEach((b) => b.addEventListener('click', () => { taxSelectedLvl = b.dataset.lid; renderSub(); }));
        stage.querySelector('#tax-add-lvl-form')?.addEventListener('submit', (e) => {
          e.preventDefault();
          const name = stage.querySelector('#tax-new-lvl-name').value.trim();
          const id = 'lvl-' + Date.now();
          store.update((st) => {
            st.resourceTaxonomy.levels.push({ id, name, fullTitle: `KHO HỌC LIỆU ${name.toUpperCase()}`, shortDesc: `Kho học liệu chuyên biệt cho ${name}.`, image: './assets/images/edu-digital.jpg', gradeLabel: 'Lớp / Nhóm', subjectLabel: 'Môn học', grades: ['Nhóm chung'], subjects: ['Tổng hợp'] });
          });
          taxSelectedLvl = id;
          persistTax(`Đã thêm cấp học "${name}"!`);
        });
        stage.querySelector('#tax-del-lvl')?.addEventListener('click', () => {
          if (!curLvl || !confirm(`Xóa cấp học "${curLvl.name}"?`)) return;
          store.update((st) => { st.resourceTaxonomy.levels = st.resourceTaxonomy.levels.filter((l) => l.id !== curLvl.id); });
          taxSelectedLvl = store.getState().resourceTaxonomy.levels[0]?.id || '';
          persistTax(`Đã xóa cấp học "${curLvl.name}".`);
        });
        stage.querySelector('#tax-add-gr-form')?.addEventListener('submit', (e) => {
          e.preventDefault();
          const val = stage.querySelector('#tax-new-gr').value.trim();
          store.update((st) => { const lv = st.resourceTaxonomy.levels.find((l) => l.id === curLvl.id); if (lv && !lv.grades.includes(val)) lv.grades.push(val); });
          persistTax(`Đã thêm "${val}"!`);
        });
        stage.querySelectorAll('.tax-del-gr').forEach((b) => b.addEventListener('click', () => {
          const gi = Number(b.dataset.gi);
          store.update((st) => { const lv = st.resourceTaxonomy.levels.find((l) => l.id === curLvl.id); if (lv) lv.grades.splice(gi, 1); });
          persistTax('Đã xóa thư mục lớp/độ tuổi.');
        }));
        stage.querySelector('#tax-add-sb-form')?.addEventListener('submit', (e) => {
          e.preventDefault();
          const val = stage.querySelector('#tax-new-sb').value.trim();
          store.update((st) => { const lv = st.resourceTaxonomy.levels.find((l) => l.id === curLvl.id); if (lv && !lv.subjects.includes(val)) lv.subjects.push(val); });
          persistTax(`Đã thêm môn/lĩnh vực "${val}"!`);
        });
        stage.querySelectorAll('.tax-del-sb').forEach((b) => b.addEventListener('click', () => {
          const si = Number(b.dataset.si);
          store.update((st) => { const lv = st.resourceTaxonomy.levels.find((l) => l.id === curLvl.id); if (lv) lv.subjects.splice(si, 1); });
          persistTax('Đã xóa môn học / lĩnh vực.');
        }));
        stage.querySelector('#tax-add-tp-form')?.addEventListener('submit', (e) => {
          e.preventDefault();
          const val = stage.querySelector('#tax-new-tp').value.trim();
          store.update((st) => { if (!st.resourceTaxonomy.topics) st.resourceTaxonomy.topics = []; if (!st.resourceTaxonomy.topics.includes(val)) st.resourceTaxonomy.topics.push(val); });
          persistTax(`Đã thêm chủ đề "${val}"!`);
        });
        stage.querySelectorAll('.tax-del-tp').forEach((b) => b.addEventListener('click', () => {
          const ti = Number(b.dataset.ti);
          store.update((st) => { st.resourceTaxonomy.topics.splice(ti, 1); });
          persistTax('Đã xóa chủ đề.');
        }));
        stage.querySelector('#tax-sync-cloud')?.addEventListener('click', () => persistTax('Đã đồng bộ Danh mục Kho Học liệu lên Supabase!'));
        stage.querySelector('#tax-reset-default')?.addEventListener('click', () => {
          store.update((st) => { st.resourceTaxonomy = JSON.parse(JSON.stringify(DEFAULT_RESOURCE_TAXONOMY)); });
          taxSelectedLvl = 'mam-non';
          persistTax('Đã khôi phục danh mục chuẩn 4 cấp học!');
        });
      } else {
        const storageBucketSql = `-- Tạo Storage Bucket 'learning-resources' trên Supabase (chạy 1 lần trong SQL Editor)
insert into storage.buckets (id, name, public)
values ('learning-resources', 'learning-resources', true)
on conflict (id) do nothing;

drop policy if exists "Public read learning-resources" on storage.objects;
create policy "Public read learning-resources" on storage.objects
  for select using (bucket_id = 'learning-resources');

drop policy if exists "Authenticated upload learning-resources" on storage.objects;
create policy "Authenticated upload learning-resources" on storage.objects
  for insert with check (bucket_id = 'learning-resources' and auth.role() = 'authenticated');

drop policy if exists "Admin delete learning-resources" on storage.objects;
create policy "Admin delete learning-resources" on storage.objects
  for delete using (bucket_id = 'learning-resources' and public.is_admin());`;

        stage.innerHTML = `
          <div class="grid-2" style="align-items:start;">
            <div class="card">
              <h3 style="color:var(--orange-700);">Thư viện Hình ảnh, Âm thanh &amp; Video (${(s.mediaLibrary || []).length})</h3>
              <form id="cms-add-media" class="card-soft mb-2">
                <div class="grid-2">
                  <div class="form-group"><label class="form-label">Tên tệp Media</label><input type="text" id="md-name" class="form-control" placeholder="VD: Video hướng dẫn 7991" required /></div>
                  <div class="form-group"><label class="form-label">Loại Media</label><select id="md-type" class="form-select"><option value="image">Hình ảnh</option><option value="audio">Âm thanh</option><option value="video">Video (YouTube/MP4)</option></select></div>
                </div>
                <div class="form-group"><label class="form-label">URL hình ảnh / YouTube / Âm thanh</label><input type="text" id="md-url" class="form-control" placeholder="https://... hoặc ./assets/images/logo.nhat.jpg" required /></div>
                <button type="submit" class="btn btn-primary btn-sm">Lưu vào Thư viện Media</button>
              </form>
              ${(s.mediaLibrary || []).map((m) => `
                <div class="flex justify-between items-center gap-2" style="padding:7px 0;border-bottom:1px solid var(--border-subtle);">
                  <div><strong>${escapeHtml(m.name)}</strong> <span class="badge badge-new">${escapeHtml(m.type)}</span></div>
                  <button type="button" class="btn btn-danger btn-sm del-med" data-id="${escapeHtml(m.id)}">Xóa</button>
                </div>
              `).join('')}
            </div>

            <div class="card">
              <h3 style="color:var(--orange-700);">Dung lượng &amp; Bật Lưu trữ Tệp Supabase Storage</h3>
              <div id="cms-storage-meter" class="notice notice-info mb-2">Đang kiểm tra dung lượng...</div>
              <p class="text-muted" style="font-size:14.5px;">Để các tệp tải lên trực tiếp (PDF, Word, MP4, HTML...) đồng bộ giữa máy tính và điện thoại qua Supabase Storage, chạy 1 lần đoạn SQL tạo Bucket <code>learning-resources</code> bên dưới:</p>
              <textarea class="form-textarea" style="min-height:170px;font-family:monospace;font-size:13px;" readonly>${escapeHtml(storageBucketSql)}</textarea>
              <button type="button" class="btn btn-gold btn-sm mt-2" id="cms-copy-bucket-sql">${iconSvg('copy', 14)} Sao chép SQL tạo Storage Bucket</button>
            </div>
          </div>
        `;
        resourceStorage.getQuotaStatus().then((q) => {
          const m = stage.querySelector('#cms-storage-meter');
          if (m) m.innerHTML = `Kho tệp IndexedDB cục bộ: <strong>${q.idbCount} tệp (${escapeHtml(q.idbLabel)})</strong> · Tổng trình duyệt: <strong>${escapeHtml(q.usageLabel)} / ${escapeHtml(q.quotaLabel)} (${q.percent}%)</strong>${q.nearLimit ? ' — <strong style="color:#DC2626;">⚠️ Gần đầy hạn mức!</strong>' : ''}`;
        }).catch(() => {});
        stage.querySelector('#cms-copy-bucket-sql')?.addEventListener('click', () => copyToClipboard(storageBucketSql, 'Đã sao chép SQL tạo Supabase Storage Bucket!'));
        stage.querySelector('#cms-add-media')?.addEventListener('submit', (e) => {
          e.preventDefault();
          store.update((st) => { st.mediaLibrary.unshift({ id: 'med-' + Date.now(), name: stage.querySelector('#md-name').value.trim(), type: stage.querySelector('#md-type').value, url: stage.querySelector('#md-url').value.trim(), uploadedAt: new Date().toLocaleDateString('vi-VN') }); });
          showToast('Đã thêm tệp vào Thư viện Media!', 'success'); renderSub();
        });
        stage.querySelectorAll('.del-med').forEach((b) => b.addEventListener('click', () => { store.update((st) => { st.mediaLibrary = st.mediaLibrary.filter((x) => x.id !== b.dataset.id); }); renderSub(); }));
      }
    };

    renderSub();
  }

  /* ==================== 5. PROMPT & SKILL · BÀI VIẾT · KHÓA HỌC ==================== */
  function mountPromptsArticlesCourses(el) {
    const s = store.getState();
    el.innerHTML = `
      <div class="grid-3" style="align-items:start;">
        <form id="cms-add-pr" class="card">
          <h3 style="color:var(--orange-700);">Quản lý Prompt & Skill (${s.prompts.length})</h3>
          <div class="form-group"><label class="form-label">Tên Prompt / Skill</label><input type="text" id="cp-name" class="form-control" required /></div>
          <div class="form-group"><label class="form-label">Danh mục</label><input type="text" id="cp-cat" class="form-control" value="Skill Giáo dục" required /></div>
          <div class="form-group"><label class="form-label">Mô tả</label><input type="text" id="cp-desc" class="form-control" required /></div>
          <div class="form-group"><label class="form-label">Câu lệnh mẫu</label><textarea id="cp-text" class="form-textarea" style="min-height:85px;" required></textarea></div>
          <button type="submit" class="btn btn-primary btn-sm w-full">Xuất bản Prompt / Skill</button>
        </form>

        <form id="cms-add-art" class="card">
          <h3 style="color:var(--orange-700);">Quản lý Bài viết (${(s.articles || []).length})</h3>
          <div class="form-group"><label class="form-label">Tiêu đề bài viết</label><input type="text" id="ar-title" class="form-control" required /></div>
          <div class="grid-2">
            <div class="form-group"><label class="form-label">Chuyên mục</label><input type="text" id="ar-cat" class="form-control" value="Giáo dục số" /></div>
            <div class="form-group"><label class="form-label">Trạng thái</label><select id="ar-st" class="form-select"><option value="published">Xuất bản</option><option value="draft">Bản nháp</option></select></div>
          </div>
          <div class="form-group"><label class="form-label">Nội dung tóm tắt / chi tiết</label><textarea id="ar-body" class="form-textarea" style="min-height:85px;" required></textarea></div>
          <button type="submit" class="btn btn-primary btn-sm w-full">Lưu Bài viết</button>
          <div class="mt-2">
            ${(s.articles || []).map((a) => `<div class="flex justify-between items-center gap-1" style="padding:5px 0;border-bottom:1px solid var(--border-subtle);font-size:15px;"><span>${escapeHtml(a.title.slice(0, 32))}...</span><span class="badge ${a.status === 'draft' ? 'badge-api' : 'badge-free'}">${a.status === 'draft' ? 'Nháp' : 'Xuất bản'}</span></div>`).join('')}
          </div>
        </form>

        <form id="cms-add-cr" class="card">
          <h3 style="color:var(--orange-700);">Quản lý Khóa học (${s.courses.length})</h3>
          <div class="form-group"><label class="form-label">Tên khóa học</label><input type="text" id="cc-title" class="form-control" required /></div>
          <div class="form-group"><label class="form-label">Chuyên mục</label><input type="text" id="cc-cat" class="form-control" value="Ứng dụng AI" required /></div>
          <div class="form-group"><label class="form-label">Link Video YouTube</label><input type="text" id="cc-vid" class="form-control" placeholder="https://youtube.com/..." /></div>
          <div class="form-group"><label class="form-label">Bài học (mỗi bài 1 dòng)</label><textarea id="cc-lessons" class="form-textarea" style="min-height:80px;" required>Bài 1: Giới thiệu\nBài 2: Thực hành</textarea></div>
          <button type="submit" class="btn btn-primary btn-sm w-full">Xuất bản Khóa học</button>
        </form>
      </div>
    `;
    el.querySelector('#cms-add-pr')?.addEventListener('submit', (e) => {
      e.preventDefault();
      store.update((st) => { st.prompts.unshift({ id: 'pr-' + Date.now(), name: el.querySelector('#cp-name').value.trim(), category: el.querySelector('#cp-cat').value.trim(), version: 'v1.0', isPaid: false, desc: el.querySelector('#cp-desc').value.trim(), guide: 'Sao chép và sử dụng.', prompt: el.querySelector('#cp-text').value.trim() }); });
      showToast('Đã xuất bản Prompt/Skill!', 'success'); render();
    });
    el.querySelector('#cms-add-art')?.addEventListener('submit', (e) => {
      e.preventDefault();
      store.update((st) => { st.articles.unshift({ id: 'art-' + Date.now(), title: el.querySelector('#ar-title').value.trim(), category: el.querySelector('#ar-cat').value.trim(), status: el.querySelector('#ar-st').value, date: new Date().toLocaleDateString('vi-VN'), summary: el.querySelector('#ar-body').value.trim(), content: el.querySelector('#ar-body').value.trim() }); });
      showToast('Đã lưu bài viết!', 'success'); render();
    });
    el.querySelector('#cms-add-cr')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const lessons = el.querySelector('#cc-lessons').value.split('\n').map((x) => x.trim()).filter(Boolean);
      store.update((st) => { st.courses.unshift({ id: 'cr-' + Date.now(), title: el.querySelector('#cc-title').value.trim(), category: el.querySelector('#cc-cat').value.trim(), lessonsCount: lessons.length, isPaid: false, duration: `${lessons.length} bài`, desc: 'Khóa học từ Trang Quản trị.', videoUrl: el.querySelector('#cc-vid').value.trim(), lessons }); });
      showToast('Đã xuất bản Khóa học!', 'success'); render();
    });
  }

  /* ==================== 6. GÓI CƯỚC NĂM/VĨNH VIỄN, SẢN PHẨM SỐ, ĐƠN HÀNG & QR ==================== */
  function mountShopAndOrders(el) {
    const s = store.getState();
    const pay = s.siteConfig.paymentConfig || {};
    const mCfg = s.siteConfig.membershipConfig || {};
    el.innerHTML = `
      <!-- CẤU HÌNH GÓI TRẢI NGHIỆM -> TRẢ PHÍ THEO NĂM & VĨNH VIỄN -->
      <form id="cms-mem-cfg" class="card mb-3" style="border:2px solid var(--orange-500);">
        <div class="flex justify-between items-center flex-wrap gap-2 mb-2">
          <h3 style="color:var(--orange-700);margin:0;">Cấu hình Chế độ Trải nghiệm → Gói Theo Năm &amp; Gói Vĩnh viễn</h3>
          <span class="badge badge-featured">Đang dùng thử: ${s.trialUsage?.count || 0}/${mCfg.trialLimit || 5} lượt</span>
        </div>
        <label class="flex items-center gap-2 mb-2" style="font-weight:700;">
          <input type="checkbox" id="mc-en" ${mCfg.enabled !== false ? 'checked' : ''} style="width:19px;height:19px;" />
          Bật giới hạn lượt trải nghiệm miễn phí (hết lượt sẽ tự động mở Bảng giá Gói Theo Năm / Vĩnh viễn)
        </label>
        <div class="grid-3">
          <div class="form-group">
            <label class="form-label">Số lượt trải nghiệm miễn phí</label>
            <input type="number" id="mc-limit" class="form-control" min="1" max="50" value="${Number(mCfg.trialLimit || 5)}" />
          </div>
          <div class="form-group">
            <label class="form-label">Giá Gói Theo Năm (VNĐ / 1 năm)</label>
            <input type="number" id="mc-yr-price" class="form-control" min="0" step="1000" value="${Number(mCfg.yearlyPrice || 299000)}" />
          </div>
          <div class="form-group">
            <label class="form-label">Giá Gói Vĩnh viễn (VNĐ / trọn đời)</label>
            <input type="number" id="mc-lt-price" class="form-control" min="0" step="1000" value="${Number(mCfg.lifetimePrice || 699000)}" />
          </div>
        </div>
        <div class="grid-2">
          <div class="form-group"><label class="form-label">Giá gốc hiển thị gạch ngang – Gói Năm</label><input type="number" id="mc-yr-orig" class="form-control" min="0" step="1000" value="${Number(mCfg.yearlyOriginalPrice || 499000)}" /></div>
          <div class="form-group"><label class="form-label">Giá gốc hiển thị gạch ngang – Gói Vĩnh viễn</label><input type="number" id="mc-lt-orig" class="form-control" min="0" step="1000" value="${Number(mCfg.lifetimeOriginalPrice || 1290000)}" /></div>
        </div>
        <div class="flex flex-wrap gap-2">
          <button type="submit" class="btn btn-primary btn-sm">Lưu cấu hình Gói Trải nghiệm / Năm / Vĩnh viễn</button>
          <button type="button" class="btn btn-secondary btn-sm" id="mc-reset-trial">Đặt lại lượt trải nghiệm máy này về 0</button>
        </div>
      </form>

      <div class="grid-2" style="align-items:start;">
        <form id="cms-add-prod" class="card">
          <h3 style="color:var(--orange-700);">Thêm Sản phẩm số (${s.products.length})</h3>
          <div class="form-group"><label class="form-label">Tên sản phẩm</label><input type="text" id="sp-name" class="form-control" required /></div>
          <div class="grid-3">
            <div class="form-group"><label class="form-label">Danh mục</label><input type="text" id="sp-cat" class="form-control" value="Bộ giáo án" /></div>
            <div class="form-group"><label class="form-label">Giá gốc</label><input type="number" id="sp-price" class="form-control" value="200000" /></div>
            <div class="form-group"><label class="form-label">Giá ưu đãi</label><input type="number" id="sp-sale" class="form-control" value="120000" /></div>
          </div>
          <div class="form-group"><label class="form-label">Mô tả</label><textarea id="sp-desc" class="form-textarea" style="min-height:65px;" required></textarea></div>
          <button type="submit" class="btn btn-primary btn-sm">Đăng sản phẩm số</button>
        </form>

        <form id="cms-pay-cfg" class="card">
          <h3 style="color:var(--orange-700);">Cấu hình Thanh toán VietQR &amp; Webhook Tự động</h3>
          <label class="flex items-center gap-2 mb-2" style="font-weight:700;"><input type="checkbox" id="pay-en" ${pay.enabled !== false ? 'checked' : ''} style="width:19px;height:19px;" /> Hiển thị số tài khoản &amp; mã VietQR chuyển khoản trong Cửa hàng</label>
          <div class="grid-2">
            <div class="form-group"><label class="form-label">Tên ngân hàng</label><input type="text" id="pay-bank" class="form-control" value="${escapeHtml(pay.bankName || 'Ngân hàng TMCP Đầu tư và Phát triển Việt Nam (BIDV)')}" placeholder="VD: Ngân hàng TMCP Đầu tư và Phát triển Việt Nam (BIDV)" /></div>
            <div class="form-group"><label class="form-label">Mã VietQR (BIDV, MB, VCB, TCB, ACB...)</label><input type="text" id="pay-bcode" class="form-control" value="${escapeHtml(pay.bankCode || 'BIDV')}" placeholder="BIDV" /></div>
          </div>
          <div class="grid-2">
            <div class="form-group"><label class="form-label">Số tài khoản</label><input type="text" id="pay-acc" class="form-control" value="${escapeHtml(pay.accountNumber || '3450248876')}" /></div>
            <div class="form-group"><label class="form-label">Chủ tài khoản</label><input type="text" id="pay-holder" class="form-control" value="${escapeHtml(pay.accountHolder || 'LUC THI NHAT')}" /></div>
          </div>
          <div class="grid-2" style="align-items:center;">
            <div class="form-group">
              <label class="form-label">Ảnh mã QR chính thức (URL hoặc tải ảnh từ máy)</label>
              <input type="text" id="pay-qr-url" class="form-control mb-1" value="${escapeHtml(pay.qrImageUrl || './assets/images/bidv-vietqr.jpg')}" placeholder="./assets/images/bidv-vietqr.jpg" />
              <input type="file" id="pay-qr-file" accept="image/*" class="form-control" style="font-size:13.5px;" />
            </div>
            <div class="text-center">
              <img id="pay-qr-preview" src="${escapeHtml(pay.qrImageUrl || './assets/images/bidv-vietqr.jpg')}" alt="Ảnh QR BIDV" style="width:115px;height:auto;border-radius:10px;border:1.5px solid var(--border-orange);background:#FFF;" />
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">URL Supabase Edge Function Webhook (SePay / Casso / PayOS – tùy chọn)</label>
            <input type="text" id="pay-wh" class="form-control" value="${escapeHtml(pay.webhookUrl || '')}" placeholder="https://your-project.supabase.co/functions/v1/payment-webhook" />
          </div>
          <label class="flex items-center gap-2 mb-2" style="font-size:15.5px;"><input type="checkbox" id="pay-wh-en" ${pay.webhookActive ? 'checked' : ''} style="width:18px;height:18px;" /> Đã triển khai &amp; kiểm thử Webhook tự động (<code>supabase/functions/payment-webhook/index.ts</code>)</label>
          <button type="submit" class="btn btn-gold btn-sm">💾 Lưu &amp; Đồng bộ VietQR toàn hệ thống</button>
        </form>
      </div>

      <div class="card mt-3">
        <div class="flex justify-between items-center flex-wrap gap-2 mb-2">
          <h3 style="color:var(--orange-700);margin:0;">Bảng giá Các Dịch vụ &amp; Sản phẩm số (${s.products.length})</h3>
          <span class="badge badge-free">Chỉnh giá trực tiếp → Đồng bộ Supabase</span>
        </div>
        ${s.products.length ? `
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th>Tên dịch vụ / Sản phẩm số</th><th>Danh mục</th><th>Giá gốc (VNĐ)</th><th>Giá bán (VNĐ)</th><th>Thao tác</th></tr></thead>
              <tbody>
                ${s.products.map((p) => `
                  <tr>
                    <td><strong>${escapeHtml(p.name)}</strong></td>
                    <td>${escapeHtml(p.category || 'Học liệu số')}</td>
                    <td><input type="number" class="form-control cms-prod-orig" data-pid="${escapeHtml(p.id)}" min="0" step="1000" value="${Number(p.price || 0)}" style="width:130px;padding:4px 8px;" /></td>
                    <td><input type="number" class="form-control cms-prod-sale" data-pid="${escapeHtml(p.id)}" min="0" step="1000" value="${Number(p.salePrice ?? 0)}" style="width:130px;padding:4px 8px;" /></td>
                    <td>
                      <div class="flex gap-2">
                        <button type="button" class="btn btn-primary btn-sm cms-prod-save" data-pid="${escapeHtml(p.id)}">💾 Lưu giá</button>
                        <button type="button" class="btn btn-danger btn-sm cms-prod-del" data-pid="${escapeHtml(p.id)}">🗑️ Xóa</button>
                      </div>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        ` : '<p class="text-muted">Chưa có dịch vụ / sản phẩm số nào.</p>'}
      </div>

      <div class="card mt-3">
        <h3 style="color:var(--orange-700);">Quản lý Đơn hàng &amp; Kích hoạt Gói (${s.orders.length})</h3>
        ${s.orders.length ? `<div class="table-wrap"><table class="data-table"><thead><tr><th>Mã đơn</th><th>Khách hàng</th><th>Gói / Liên hệ</th><th>Tổng tiền</th><th>Trạng thái</th><th>Đối soát Admin</th></tr></thead><tbody>${s.orders.map((o) => `<tr><td><strong>${escapeHtml(o.id)}</strong></td><td>${escapeHtml(o.customerName)}</td><td><div>${escapeHtml(o.planType === 'lifetime' ? 'Gói Vĩnh viễn' : o.planType === 'yearly' ? 'Gói Theo Năm' : 'Sản phẩm số')}</div><small class="text-muted">${escapeHtml(o.contact)}</small></td><td><strong>${formatCurrency(o.total)}</strong></td><td><span class="badge ${o.status.includes('Đã kích hoạt') ? 'badge-free' : 'badge-featured'}">${escapeHtml(o.status)}</span></td><td>${o.status.includes('Đã kích hoạt') ? '✓ Hoàn tất' : `<button type="button" class="btn btn-primary btn-sm ord-approve" data-oid="${escapeHtml(o.id)}">Xác nhận &amp; Kích hoạt</button>`}</td></tr>`).join('')}</tbody></table></div>` : '<p class="text-muted">Chưa có đơn hàng nào.</p>'}
      </div>
    `;
    el.querySelector('#cms-mem-cfg')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      store.update((st) => {
        st.siteConfig.membershipConfig = {
          ...(st.siteConfig.membershipConfig || {}),
          enabled: el.querySelector('#mc-en').checked,
          trialLimit: Math.max(1, Number(el.querySelector('#mc-limit').value) || 5),
          yearlyPrice: Math.max(0, Number(el.querySelector('#mc-yr-price').value) || 0),
          yearlyOriginalPrice: Math.max(0, Number(el.querySelector('#mc-yr-orig').value) || 0),
          lifetimePrice: Math.max(0, Number(el.querySelector('#mc-lt-price').value) || 0),
          lifetimeOriginalPrice: Math.max(0, Number(el.querySelector('#mc-lt-orig').value) || 0)
        };
      });
      let synced = false;
      try { synced = Boolean((await supabaseService.adminSaveSiteSettings())?.ok); } catch {}
      showToast(synced ? 'Đã cập nhật giá Gói Trải nghiệm / Năm / Vĩnh viễn và đồng bộ toàn hệ thống!' : 'Đã lưu cấu hình Gói trên máy này!', 'success');
      render();
    });
    el.querySelector('#mc-reset-trial')?.addEventListener('click', () => {
      store.update((st) => { st.trialUsage = { count: 0, usedTools: [] }; });
      showToast('Đã đặt lại số lượt trải nghiệm trên trình duyệt này về 0.', 'info');
      render();
    });
    el.querySelectorAll('.ord-approve').forEach((b) => {
      b.addEventListener('click', () => {
        const oid = b.dataset.oid;
        let approvedOrder = null;
        store.update((st) => {
          const ord = st.orders.find((x) => x.id === oid);
          if (!ord) return;
          ord.status = 'Đã kích hoạt (Admin xác nhận)';
          approvedOrder = { ...ord };
          if (ord.planType === 'yearly' || ord.planType === 'lifetime') {
            const expIso = ord.planType === 'yearly'
              ? new Date(Date.now() + Number(st.siteConfig.membershipConfig?.yearlyDays || 365) * 86400000).toISOString()
              : '';
            // Add or update member record
            const existingMem = st.members.find((m) => ord.email && m.email === ord.email);
            if (existingMem) {
              existingMem.role = 'pro';
              existingMem.planType = ord.planType;
              existingMem.planExpiresAt = expIso;
            } else {
              st.members.push({
                id: 'mem-' + Date.now(),
                name: ord.customerName,
                email: ord.email || ord.contact,
                role: 'pro',
                planType: ord.planType,
                planExpiresAt: expIso,
                status: 'Hoạt động',
                joinedAt: new Date().toLocaleDateString('vi-VN')
              });
            }
            // If matching currently active browser user email, activate immediately locally
            if (st.user?.email && ord.email && st.user.email.toLowerCase() === ord.email.toLowerCase()) {
              st.user.role = st.user.role === 'admin' ? 'admin' : 'pro';
              st.user.planType = ord.planType;
              st.user.planExpiresAt = expIso;
            }
            // Credit Affiliate / CTV commission automatically if order carries a valid referralCode
            const refCode = (ord.referralCode || '').trim().toUpperCase();
            if (refCode) {
              const ctv = st.members.find((m) => (m.referralCode || '').toUpperCase() === refCode);
              const rate = Number(ctv?.commissionRate || st.siteConfig.membershipConfig?.defaultCommissionRate || 25);
              const commAmount = Math.round(Number(ord.total || 0) * rate / 100);
              if (!Array.isArray(st.affiliateCommissions)) st.affiliateCommissions = [];
              if (!st.affiliateCommissions.some((c) => c.orderId === ord.id)) {
                st.affiliateCommissions.unshift({
                  id: 'comm-' + Date.now(),
                  orderId: ord.id,
                  referralCode: refCode,
                  ctvName: ctv?.name || `Mã ${refCode}`,
                  customerName: ord.customerName,
                  orderTotal: Number(ord.total || 0),
                  commissionRate: rate,
                  commissionAmount: commAmount,
                  status: 'Chờ chi trả',
                  createdAt: new Date().toLocaleString('vi-VN')
                });
              }
            }
          }
        });
        if (approvedOrder) adminNotifyService.notifyPaymentSuccess(approvedOrder);
        showToast(`Đã xác nhận thanh toán, kích hoạt gói, ghi nhận hoa hồng CTV & gửi thông báo Thanh toán thành công cho đơn ${oid}!`, 'success');
        render();
      });
    });
    el.querySelector('#pay-qr-url')?.addEventListener('input', (ev) => {
      const prev = el.querySelector('#pay-qr-preview');
      if (prev && ev.target.value.trim()) prev.src = ev.target.value.trim();
    });
    el.querySelector('#pay-qr-file')?.addEventListener('change', (ev) => {
      const f = ev.target.files?.[0];
      if (!f) return;
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = String(reader.result || '');
        const inp = el.querySelector('#pay-qr-url');
        const prev = el.querySelector('#pay-qr-preview');
        if (inp) inp.value = dataUrl;
        if (prev) prev.src = dataUrl;
      };
      reader.readAsDataURL(f);
    });
    el.querySelectorAll('.cms-prod-save').forEach((b) => {
      b.addEventListener('click', async () => {
        const pid = b.dataset.pid;
        const origVal = Math.max(0, Number(el.querySelector(`.cms-prod-orig[data-pid="${pid}"]`)?.value || 0));
        const saleVal = Math.max(0, Number(el.querySelector(`.cms-prod-sale[data-pid="${pid}"]`)?.value || 0));
        store.update((st) => {
          const item = (st.products || []).find((x) => x.id === pid);
          if (item) { item.price = origVal; item.salePrice = saleVal; }
        });
        let synced = false;
        try { synced = Boolean((await supabaseService.adminSaveSiteSettings())?.ok); } catch {}
        showToast(synced ? 'Đã cập nhật giá dịch vụ và đồng bộ toàn hệ thống!' : 'Đã cập nhật giá dịch vụ!', 'success');
      });
    });
    el.querySelectorAll('.cms-prod-del').forEach((b) => {
      b.addEventListener('click', async () => {
        const pid = b.dataset.pid;
        if (!confirm('Xóa sản phẩm / dịch vụ này?')) return;
        store.update((st) => { st.products = (st.products || []).filter((x) => x.id !== pid); });
        try { await supabaseService.adminSaveSiteSettings(); } catch {}
        showToast('Đã xóa sản phẩm số!', 'info');
        render();
      });
    });
    el.querySelector('#cms-add-prod')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      store.update((st) => { st.products.unshift({ id: 'sp-' + Date.now(), name: el.querySelector('#sp-name').value.trim(), category: el.querySelector('#sp-cat').value.trim(), price: Math.max(0, Number(el.querySelector('#sp-price').value) || 0), salePrice: Math.max(0, Number(el.querySelector('#sp-sale').value) || 0), desc: el.querySelector('#sp-desc').value.trim(), preview: 'Sản phẩm từ Trang Quản trị.' }); });
      let synced = false;
      try { synced = Boolean((await supabaseService.adminSaveSiteSettings())?.ok); } catch {}
      showToast(synced ? 'Đã thêm sản phẩm số và đồng bộ toàn hệ thống!' : 'Đã thêm sản phẩm số!', 'success');
      render();
    });
    el.querySelector('#cms-pay-cfg')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      store.update((st) => {
        st.siteConfig.paymentConfig = {
          ...st.siteConfig.paymentConfig,
          enabled: el.querySelector('#pay-en').checked,
          bankName: el.querySelector('#pay-bank').value.trim(),
          bankCode: el.querySelector('#pay-bcode').value.trim().toUpperCase(),
          accountNumber: el.querySelector('#pay-acc').value.trim(),
          accountHolder: el.querySelector('#pay-holder').value.trim(),
          qrImageUrl: (el.querySelector('#pay-qr-url')?.value || '').trim(),
          webhookUrl: el.querySelector('#pay-wh').value.trim(),
          webhookActive: el.querySelector('#pay-wh-en').checked && Boolean(el.querySelector('#pay-wh').value.trim())
        };
      });
      let synced = false;
      try { synced = Boolean((await supabaseService.adminSaveSiteSettings())?.ok); } catch {}
      showToast(synced ? 'Đã lưu cấu hình VietQR & đồng bộ toàn hệ thống!' : 'Đã lưu cấu hình VietQR & Webhook!', 'success');
      render();
    });
  }

  /* ==================== 7. QUẢN LÝ TÀI KHOẢN ĐĂNG NHẬP, CẤP QUYỀN & CỘNG TÁC VIÊN QUA MÃ MỜI ==================== */
  function mountMembersAndRoles(el) {
    const s = store.getState();
    const members = s.members || [];
    const commissions = s.affiliateCommissions || [];
    const mCfg = s.siteConfig.membershipConfig || {};
    const ctvList = members.filter((m) => m.referralCode || m.role === 'ctv');
    const baseSiteUrl = window.location.href.split('#')[0];

    el.innerHTML = `
      <!-- PHẦN A: QUẢN LÝ TÀI KHOẢN ĐĂNG NHẬP & CẤP QUYỀN -->
      <div class="card mb-3">
        <div class="flex justify-between items-center flex-wrap gap-2 mb-2">
          <h2 style="color:var(--orange-700);margin:0;">Quản lý Tài khoản Đăng nhập &amp; Cấp quyền (${members.length})</h2>
          <div class="flex flex-wrap gap-2">
            <button type="button" class="btn btn-gold btn-sm" id="mm-sync-cloud">${iconSvg('download', 15)} Tải danh sách tài khoản từ Supabase</button>
          </div>
        </div>

        <div class="notice notice-info mb-3" style="font-size:15.5px;">
          <strong>Quản trị viên toàn quyền quản lý:</strong> Theo dõi mọi tài khoản đã đăng nhập (cục bộ hoặc qua Email/Google khi bật Supabase), cấp hoặc thu hồi vai trò (<strong>Thành viên Trải nghiệm / Cộng tác viên / Gói Theo Năm / Gói Vĩnh viễn / Quản trị viên</strong>), <strong>Khóa / Mở khóa tài khoản</strong> và cấp <strong>Mã mời Cộng tác viên riêng</strong>.
        </div>

        <form id="cms-add-mem" class="card-soft mb-3">
          <h4 style="color:var(--orange-700);margin-bottom:8px;">Thêm tài khoản / Cấp quyền &amp; Mã mời nhanh</h4>
          <div class="grid-3">
            <input type="text" id="mm-name" class="form-control" placeholder="Họ tên tài khoản..." required />
            <input type="email" id="mm-email" class="form-control" placeholder="Email đăng nhập..." required />
            <select id="mm-role" class="form-select">
              <option value="free">Thành viên Trải nghiệm</option>
              <option value="ctv">Cộng tác viên (CTV – Có mã mời)</option>
              <option value="pro">Thành viên Trả phí (Năm / Vĩnh viễn)</option>
              <option value="admin">Quản trị viên</option>
            </select>
          </div>
          <div class="grid-3 mt-2">
            <select id="mm-plan" class="form-select">
              <option value="trial">Gói: Trải nghiệm miễn phí</option>
              <option value="yearly">Gói: Theo Năm (365 ngày)</option>
              <option value="lifetime">Gói: Vĩnh viễn (Trọn đời)</option>
            </select>
            <input type="text" id="mm-refcode" class="form-control" placeholder="Mã mời CTV riêng (VD: CTV-LAN01 – tùy chọn)" style="text-transform:uppercase;" />
            <input type="number" id="mm-rate" class="form-control" min="0" max="80" value="${Number(mCfg.defaultCommissionRate || 25)}" placeholder="% Hoa hồng CTV" />
          </div>
          <button type="submit" class="btn btn-primary btn-sm mt-2">Thêm &amp; Cấp quyền tài khoản</button>
        </form>

        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Tài khoản &amp; Đăng nhập gần nhất</th>
                <th>Vai trò (Cấp quyền)</th>
                <th>Gói cước</th>
                <th>Mã mời CTV &amp; Giới thiệu</th>
                <th>Trạng thái</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              ${members.map((m) => `
                <tr>
                  <td>
                    <strong>${escapeHtml(m.name)}</strong>
                    <div class="text-muted" style="font-size:13.5px;">${escapeHtml(m.email)}</div>
                    <small class="text-muted">Nguồn: ${escapeHtml(m.authSource === 'supabase' ? 'Supabase Auth' : 'Cục bộ')} · ĐN: ${escapeHtml(m.lastLoginAt || m.joinedAt || '—')}</small>
                  </td>
                  <td>
                    <select class="form-select mm-role-sel" data-id="${escapeHtml(m.id)}" style="padding:4px 8px;font-size:14.5px;min-width:140px;">
                      <option value="free" ${['free', 'member'].includes(m.role) ? 'selected' : ''}>Thành viên</option>
                      <option value="ctv" ${m.role === 'ctv' ? 'selected' : ''}>Cộng tác viên (CTV)</option>
                      <option value="pro" ${m.role === 'pro' ? 'selected' : ''}>Thành viên Trả phí</option>
                      <option value="admin" ${m.role === 'admin' ? 'selected' : ''}>Quản trị viên</option>
                    </select>
                  </td>
                  <td>
                    <select class="form-select mm-plan-sel" data-id="${escapeHtml(m.id)}" style="padding:4px 8px;font-size:14.5px;min-width:135px;">
                      <option value="trial" ${(m.planType || 'trial') === 'trial' ? 'selected' : ''}>Trải nghiệm</option>
                      <option value="yearly" ${m.planType === 'yearly' ? 'selected' : ''}>Theo Năm (365 ngày)</option>
                      <option value="lifetime" ${m.planType === 'lifetime' ? 'selected' : ''}>Vĩnh viễn</option>
                    </select>
                  </td>
                  <td>
                    ${m.referralCode
                      ? `<div><code style="font-weight:700;color:#C2410C;">${escapeHtml(m.referralCode)}</code> (${Number(m.commissionRate || mCfg.defaultCommissionRate || 25)}%)</div>`
                      : `<button type="button" class="btn btn-ghost btn-sm mm-gen-code" data-id="${escapeHtml(m.id)}" style="padding:2px 8px;font-size:13.5px;">+ Cấp mã CTV</button>`}
                    ${m.referredBy ? `<small class="text-muted">Qua mã: <strong>${escapeHtml(m.referredBy)}</strong></small>` : ''}
                  </td>
                  <td>
                    <button type="button" class="btn ${m.status === 'Tạm khóa' ? 'btn-danger' : 'btn-secondary'} btn-sm mm-toggle-lock" data-id="${escapeHtml(m.id)}" style="padding:3px 9px;font-size:13.5px;">
                      ${m.status === 'Tạm khóa' ? '🔒 Tạm khóa' : '✓ Hoạt động'}
                    </button>
                  </td>
                  <td><button type="button" class="btn btn-danger btn-sm mm-del" data-id="${escapeHtml(m.id)}">Xóa</button></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <!-- PHẦN B: QUẢN LÝ CỘNG TÁC VIÊN QUA MÃ MỜI & ĐỐI SOÁT HOA HỒNG -->
      <div class="card">
        <div class="flex justify-between items-center flex-wrap gap-2 mb-2">
          <h2 style="color:var(--orange-700);margin:0;">Quản lý Cộng tác viên (CTV) qua Mã mời (${ctvList.length} CTV)</h2>
          <div class="flex items-center gap-2">
            <label style="font-weight:700;font-size:15px;">Hoa hồng mặc định (%):</label>
            <input type="number" id="ctv-def-rate" class="form-control" style="width:82px;padding:4px 8px;" min="0" max="80" value="${Number(mCfg.defaultCommissionRate || 25)}" />
            <button type="button" class="btn btn-gold btn-sm" id="ctv-save-rate">Lưu %</button>
          </div>
        </div>

        <div class="table-wrap mb-3">
          <table class="data-table">
            <thead>
              <tr>
                <th>Cộng tác viên</th>
                <th>Mã mời &amp; Link chia sẻ</th>
                <th>Hoa hồng (%)</th>
                <th>Khách mời</th>
                <th>Đơn thành công</th>
                <th>Tổng hoa hồng</th>
              </tr>
            </thead>
            <tbody>
              ${ctvList.length ? ctvList.map((ctv) => {
                const code = (ctv.referralCode || '').toUpperCase();
                const link = `${baseSiteUrl}#trang-chu?ref=${encodeURIComponent(code)}`;
                const refUsers = members.filter((x) => (x.referredBy || '').toUpperCase() === code).length;
                const ctvComms = commissions.filter((c) => (c.referralCode || '').toUpperCase() === code);
                const sumAmt = ctvComms.reduce((acc, c) => acc + Number(c.commissionAmount || 0), 0);
                return `
                  <tr>
                    <td><strong>${escapeHtml(ctv.name)}</strong><div class="text-muted" style="font-size:13.5px;">${escapeHtml(ctv.email)}</div></td>
                    <td>
                      <code style="font-weight:700;color:#C2410C;font-size:16px;">${escapeHtml(code)}</code>
                      <button type="button" class="btn btn-secondary btn-sm ctv-copy-link" data-link="${escapeHtml(link)}" style="margin-left:6px;padding:2px 8px;font-size:13.5px;">Sao chép Link mời</button>
                    </td>
                    <td><strong>${Number(ctv.commissionRate || mCfg.defaultCommissionRate || 25)}%</strong></td>
                    <td><strong>${refUsers}</strong></td>
                    <td><strong>${ctvComms.length}</strong></td>
                    <td><strong style="color:var(--orange-700);">${formatCurrency(sumAmt)}</strong></td>
                  </tr>
                `;
              }).join('') : '<tr><td colspan="6" class="text-muted text-center">Chưa có Cộng tác viên nào. Nhấn "+ Cấp mã CTV" ở bảng tài khoản phía trên để tạo mã mời ngay.</td></tr>'}
            </tbody>
          </table>
        </div>

        <h3 style="color:var(--orange-700);">Lịch sử Hoa hồng Cộng tác viên (${commissions.length})</h3>
        ${commissions.length ? `
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th>Mã đơn</th><th>Mã CTV</th><th>Khách hàng</th><th>Giá trị đơn</th><th>Hoa hồng</th><th>Trạng thái</th><th>Chi trả</th></tr></thead>
              <tbody>
                ${commissions.map((c) => `
                  <tr>
                    <td><strong>${escapeHtml(c.orderId)}</strong></td>
                    <td><code>${escapeHtml(c.referralCode)}</code> (${escapeHtml(c.ctvName)})</td>
                    <td>${escapeHtml(c.customerName)}</td>
                    <td>${formatCurrency(c.orderTotal)}</td>
                    <td><strong style="color:var(--orange-700);">${formatCurrency(c.commissionAmount)} (${c.commissionRate}%)</strong></td>
                    <td><span class="badge ${c.status === 'Đã chi trả' ? 'badge-free' : 'badge-featured'}">${escapeHtml(c.status)}</span></td>
                    <td>${c.status === 'Đã chi trả' ? '✓ Đã trả' : `<button type="button" class="btn btn-primary btn-sm ctv-pay-comm" data-cid="${escapeHtml(c.id)}">Đánh dấu đã trả</button>`}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        ` : '<p class="text-muted">Chưa có giao dịch hoa hồng CTV. Khi khách đăng ký Gói Năm/Vĩnh viễn có gắn mã mời và Quản trị viên xác nhận đơn tại Mục 6, hoa hồng sẽ tự động tính tại đây.</p>'}
      </div>
    `;

    const syncMemberToCurrentSession = (st, m) => {
      if (st.user?.email && m.email && st.user.email.toLowerCase() === m.email.toLowerCase()) {
        st.user.role = m.role;
        st.user.planType = m.planType || 'trial';
        st.user.planExpiresAt = m.planExpiresAt || '';
        st.user.referralCode = m.referralCode || '';
      }
    };

    el.querySelector('#mm-sync-cloud')?.addEventListener('click', async () => {
      if (!supabaseService.isConfigured()) {
        showToast('Chưa kết nối Supabase. Vào Mục 8 để dán Project URL & Anon Key miễn phí để tải danh sách tài khoản trực tuyến.', 'warning', 4800);
        return;
      }
      try {
        const profiles = await supabaseService.adminListProfiles();
        store.update((st) => {
          st.members = (profiles || []).map((p) => ({
            id: p.id,
            name: p.full_name || p.email || 'Thành viên',
            email: p.email || '',
            role: p.role || 'member',
            planType: p.plan_type || 'trial',
            planExpiresAt: p.plan_expires_at || '',
            referralCode: p.referral_code || '',
            referredBy: p.referred_by || '',
            commissionRate: Number(p.commission_rate || st.siteConfig.membershipConfig?.defaultCommissionRate || 25),
            status: p.is_blocked ? 'Tạm khóa' : 'Hoạt động',
            authSource: 'supabase',
            lastLoginAt: p.last_login_at ? new Date(p.last_login_at).toLocaleString('vi-VN') : '',
            joinedAt: p.created_at ? new Date(p.created_at).toLocaleDateString('vi-VN') : ''
          }));
        });
        showToast(`Đã tải ${profiles.length} tài khoản thực tế từ Supabase!`, 'success');
        render();
      } catch (err) {
        showToast(`Không thể tải danh sách từ Supabase: ${err.message}`, 'error', 4800);
      }
    });

    el.querySelector('#cms-add-mem')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const role = el.querySelector('#mm-role').value;
      const planType = el.querySelector('#mm-plan').value;
      const customCode = el.querySelector('#mm-refcode').value.trim().toUpperCase();
      const rate = Math.max(0, Math.min(80, Number(el.querySelector('#mm-rate').value) || 25));
      const autoCode = (role === 'ctv' && !customCode) ? ('CTV-' + Date.now().toString().slice(-4)) : customCode;
      const expIso = planType === 'yearly' ? new Date(Date.now() + Number(mCfg.yearlyDays || 365) * 86400000).toISOString() : '';
      store.update((st) => {
        st.members.unshift({
          id: 'mem-' + Date.now(),
          name: el.querySelector('#mm-name').value.trim(),
          email: el.querySelector('#mm-email').value.trim(),
          role,
          planType,
          planExpiresAt: expIso,
          referralCode: autoCode,
          referredBy: '',
          commissionRate: rate,
          status: 'Hoạt động',
          authSource: 'local',
          lastLoginAt: new Date().toLocaleString('vi-VN'),
          joinedAt: new Date().toLocaleDateString('vi-VN')
        });
      });
      showToast(autoCode ? `Đã cấp quyền tài khoản & mã mời ${autoCode}!` : 'Đã thêm & cấp quyền tài khoản!', 'success');
      render();
    });

    el.querySelectorAll('.mm-role-sel').forEach((sel) => sel.addEventListener('change', async () => {
      const id = sel.dataset.id;
      const newRole = sel.value;
      let targetMem = null;
      store.update((st) => {
        const m = st.members.find((x) => x.id === id);
        if (!m) return;
        m.role = newRole;
        if (newRole === 'ctv' && !m.referralCode) m.referralCode = 'CTV-' + Date.now().toString().slice(-4);
        targetMem = { ...m };
        syncMemberToCurrentSession(st, m);
      });
      if (targetMem?.authSource === 'supabase' && supabaseService.isConfigured()) {
        try { await supabaseService.adminUpdateProfile(id, { role: newRole === 'free' ? 'member' : newRole, referral_code: targetMem.referralCode || null }); } catch { /* ignore */ }
      }
      showToast('Đã cập nhật quyền cho tài khoản!', 'success');
      render();
    }));

    el.querySelectorAll('.mm-plan-sel').forEach((sel) => sel.addEventListener('change', async () => {
      const id = sel.dataset.id;
      const newPlan = sel.value;
      const expIso = newPlan === 'yearly' ? new Date(Date.now() + Number(mCfg.yearlyDays || 365) * 86400000).toISOString() : '';
      let targetMem = null;
      store.update((st) => {
        const m = st.members.find((x) => x.id === id);
        if (!m) return;
        m.planType = newPlan;
        m.planExpiresAt = expIso;
        if ((newPlan === 'yearly' || newPlan === 'lifetime') && m.role === 'free') m.role = 'pro';
        targetMem = { ...m };
        syncMemberToCurrentSession(st, m);
      });
      if (targetMem?.authSource === 'supabase' && supabaseService.isConfigured()) {
        try { await supabaseService.adminUpdateProfile(id, { plan_type: newPlan, plan_expires_at: expIso || null, role: targetMem.role === 'free' ? 'member' : targetMem.role }); } catch { /* ignore */ }
      }
      showToast(`Đã cấp gói ${newPlan === 'lifetime' ? 'Vĩnh viễn' : newPlan === 'yearly' ? 'Theo Năm (365 ngày)' : 'Trải nghiệm'}!`, 'success');
      render();
    }));

    el.querySelectorAll('.mm-gen-code').forEach((b) => b.addEventListener('click', async () => {
      const id = b.dataset.id;
      const code = 'CTV-' + Math.random().toString(36).slice(2, 7).toUpperCase();
      let targetMem = null;
      store.update((st) => {
        const m = st.members.find((x) => x.id === id);
        if (!m) return;
        m.referralCode = code;
        if (m.role === 'free' || m.role === 'member') m.role = 'ctv';
        if (!m.commissionRate) m.commissionRate = Number(mCfg.defaultCommissionRate || 25);
        targetMem = { ...m };
        syncMemberToCurrentSession(st, m);
      });
      if (targetMem?.authSource === 'supabase' && supabaseService.isConfigured()) {
        try { await supabaseService.adminUpdateProfile(id, { referral_code: code, role: targetMem.role === 'free' ? 'ctv' : targetMem.role }); } catch { /* ignore */ }
      }
      showToast(`Đã cấp mã mời Cộng tác viên: ${code}!`, 'success');
      render();
    }));

    el.querySelectorAll('.mm-toggle-lock').forEach((b) => b.addEventListener('click', async () => {
      const id = b.dataset.id;
      let nextLocked = false;
      let isCloud = false;
      store.update((st) => {
        const m = st.members.find((x) => x.id === id);
        if (!m) return;
        nextLocked = m.status !== 'Tạm khóa';
        m.status = nextLocked ? 'Tạm khóa' : 'Hoạt động';
        isCloud = m.authSource === 'supabase';
      });
      if (isCloud && supabaseService.isConfigured()) {
        try { await supabaseService.adminUpdateProfile(id, { is_blocked: nextLocked }); } catch { /* ignore */ }
      }
      showToast(nextLocked ? 'Đã tạm khóa tài khoản.' : 'Đã mở khóa tài khoản.', 'info');
      render();
    }));

    el.querySelectorAll('.mm-del').forEach((b) => b.addEventListener('click', () => {
      store.update((st) => { st.members = st.members.filter((x) => x.id !== b.dataset.id); });
      render();
    }));

    el.querySelector('#ctv-save-rate')?.addEventListener('click', () => {
      const rate = Math.max(0, Math.min(80, Number(el.querySelector('#ctv-def-rate').value) || 25));
      store.update((st) => { st.siteConfig.membershipConfig.defaultCommissionRate = rate; });
      showToast(`Đã lưu tỷ lệ hoa hồng CTV mặc định: ${rate}%!`, 'success');
      render();
    });

    el.querySelectorAll('.ctv-copy-link').forEach((b) => b.addEventListener('click', () => {
      copyToClipboard(b.dataset.link, 'Đã sao chép Link mời Cộng tác viên!');
    }));

    el.querySelectorAll('.ctv-pay-comm').forEach((b) => b.addEventListener('click', () => {
      store.update((st) => {
        const c = (st.affiliateCommissions || []).find((x) => x.id === b.dataset.cid);
        if (c) c.status = 'Đã chi trả';
      });
      showToast('Đã đánh dấu chi trả hoa hồng CTV!', 'success');
      render();
    }));
  }

  /* ==================== 8. CSDL TRỰC TUYẾN (SUPABASE), BẢO MẬT & SAO LƯU ==================== */
  function mountDbSecurityBackup(el) {
    const s = store.getState();
    const cloud = s.siteConfig.cloudDbConfig || {};
    const hasLock = Boolean(s.adminSecurity?.lockHashSha256);
    const isConfigured = supabaseService.isConfigured();

    el.innerHTML = `
      <div class="grid-2 mb-3" style="align-items:start;">
        <!-- Local SHA-256 Admin Lock -->
        <div class="card">
          <h3 style="color:var(--orange-700);">Khóa bảo mật Trang Quản trị (Không dùng mật khẩu mặc định)</h3>
          <p class="text-muted">Hệ thống <strong>không đặt bất kỳ mật khẩu quản trị công khai nào trong mã nguồn</strong>. Chủ sở hữu có thể tự đặt mã khóa riêng (băm bằng Web Crypto SHA-256 trên trình duyệt).</p>
          <form id="cms-set-lock">
            <div class="form-group"><label class="form-label">${hasLock ? 'Đổi mã khóa Quản trị mới' : 'Đặt mã khóa Quản trị cục bộ (>= 6 ký tự)'}</label><input type="password" id="lk-pw" class="form-control" minlength="6" placeholder="Nhập mã bí mật riêng của bạn..." required /></div>
            <div class="flex flex-wrap gap-2">
              <button type="submit" class="btn btn-primary btn-sm">Thiết lập / Cập nhật mã khóa</button>
              ${hasLock ? '<button type="button" class="btn btn-danger btn-sm" id="lk-remove">Gỡ mã khóa cục bộ</button>' : ''}
            </div>
          </form>
        </div>

        <!-- Backup & Restore -->
        <div class="card">
          <h3 style="color:var(--orange-700);">Sao lưu &amp; Khôi phục toàn bộ dữ liệu (.json)</h3>
          <p><strong>Khuyến nghị bắt buộc trước khi chuyển đổi CSDL:</strong> Tải tệp sao lưu toàn bộ công cụ, thương hiệu, bài viết, học liệu, prompt, khóa học, sản phẩm, sổ chủ nhiệm và quản trị nhà trường.</p>
          <button type="button" class="btn btn-gold mb-2" id="sys-dl-backup">${iconSvg('download', 16)} Bước 1: Tải tệp Sao lưu LocalStorage (.json)</button>
          <div class="form-group">
            <label class="form-label">Khôi phục từ tệp Sao lưu (.json)</label>
            <input type="file" id="sys-restore-file" class="form-control" accept=".json" />
          </div>
        </div>
      </div>

      <!-- LIVE AI ENGINE (CLOUDFLARE WORKER PROXY / GEMINI BYOK) -->
      <div class="card mb-3">
        <div class="flex justify-between items-center flex-wrap gap-2 mb-2">
          <h3 style="color:var(--orange-700);margin:0;">Kết nối AI Trực tiếp (Cloudflare Worker Proxy &amp; Gemini API Miễn phí)</h3>
          <span class="badge ${aiService.getConfig().isReady ? 'badge-free' : 'badge-paid'}">${escapeHtml(aiService.getModeLabel())}</span>
        </div>
        <div class="notice notice-info mb-2">
          <strong>Bảo mật khóa API:</strong> Để toàn bộ giáo viên dùng AI trực tiếp ngay trong hệ thống <strong>AI MASTER 360</strong> mà <strong>không lộ GEMINI_API_KEY</strong>, hãy triển khai tệp <code>cloudflare-worker/ai-proxy-worker.js</code> miễn phí (100.000 lượt/ngày) rồi dán URL Worker vào ô bên dưới. Xem hướng dẫn tại <code>docs/HUONG-DAN-AI-PROXY-VA-VIETQR.md</code>.
        </div>
        <div class="grid-3 mb-2">
          <div class="form-group">
            <label class="form-label">Chế độ AI toàn hệ thống</label>
            <select id="cms-ai-mode" class="form-select">
              <option value="offline" ${(s.siteConfig.apiConfig?.aiMode || 'offline') === 'offline' ? 'selected' : ''}>Mẫu ngoại tuyến (0 đồng)</option>
              <option value="proxy" ${s.siteConfig.apiConfig?.aiMode === 'proxy' ? 'selected' : ''}>Cloudflare Worker Proxy (Khuyên dùng)</option>
              <option value="byok" ${s.siteConfig.apiConfig?.aiMode === 'byok' ? 'selected' : ''}>BYOK (Giáo viên tự nhập Key)</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Mô hình Gemini mặc định</label>
            <select id="cms-ai-model" class="form-select">
              ${GEMINI_MODELS.map((m) => `<option value="${m.id}" ${(s.siteConfig.apiConfig?.model || 'gemini-2.5-flash') === m.id ? 'selected' : ''}>${escapeHtml(m.label)}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">URL Cloudflare Worker Proxy</label>
            <input type="text" id="cms-ai-proxy" class="form-control" value="${escapeHtml(s.siteConfig.apiConfig?.endpointProxyUrl || '')}" placeholder="https://ai-master-360-proxy.yourname.workers.dev" />
          </div>
        </div>
        <div class="flex flex-wrap gap-2 mb-2">
          <button type="button" class="btn btn-primary btn-sm" id="cms-save-ai">Lưu cấu hình AI Proxy</button>
          <button type="button" class="btn btn-gold btn-sm" id="cms-test-ai">${iconSvg('check', 15)} Kiểm tra kết nối AI thực tế</button>
        </div>
        <div id="cms-ai-test-out" class="notice notice-warning" style="font-size:15px;">
          ${s.siteConfig.apiConfig?.lastAiVerifiedAt ? `Lần kiểm thử AI thành công gần nhất: ${escapeHtml(s.siteConfig.apiConfig.lastAiVerifiedAt)}` : 'Chưa kiểm thử kết nối AI trực tiếp. Chỉ xác nhận hoạt động sau khi bấm "Kiểm tra kết nối AI thực tế" thành công.'}
        </div>
      </div>

      <!-- Online Database Migration Plan (Supabase Free Tier + PostgreSQL RLS) -->
      <div class="card">
        <div class="flex justify-between items-center flex-wrap gap-2 mb-2">
          <h3 style="color:var(--orange-700);margin:0;">Kết nối Cơ sở dữ liệu Trực tuyến, Xác thực &amp; Phân quyền (Supabase Miễn phí)</h3>
          <span class="badge ${cloud.lastVerifiedAt && isConfigured ? 'badge-free' : 'badge-paid'}">
            ${isConfigured ? (cloud.lastVerifiedAt ? 'Đã kiểm thử kết nối' : 'Đã nhập cấu hình – Chưa kiểm thử') : 'Chưa kết nối Supabase (Đang dùng LocalStorage)'}
          </span>
        </div>

        <div class="notice notice-info mb-3">
          <strong>Nguyên tắc an toàn:</strong> Chỉ nhập <strong>Project URL</strong> và <strong>Anon Public Key</strong> (khóa công khai được bảo vệ bởi PostgreSQL Row-Level Security). <strong>TUYỆT ĐỐI không dán</strong> <code>service_role</code> key hay mật khẩu cơ sở dữ liệu vào trình duyệt. Mọi dữ liệu LocalStorage hiện có được <strong>giữ nguyên</strong> khi đồng bộ.<br/>
          Tệp lược đồ đầy đủ 13 bảng + RLS đã tạo sẵn tại: <code>supabase/schema.sql</code> · Hướng dẫn 8 bước chi tiết tại: <code>docs/HUONG-DAN-KET-NOI-SUPABASE.md</code>.
        </div>

        <div class="grid-2 mb-2">
          <div class="form-group"><label class="form-label">Supabase Project URL</label><input type="text" id="db-url" class="form-control" value="${escapeHtml(cloud.supabaseUrl || '')}" placeholder="https://your-project-id.supabase.co" /></div>
          <div class="form-group"><label class="form-label">Supabase Publishable / Anon Public Key (Khóa công khai có RLS)</label><input type="text" id="db-key" class="form-control" value="${escapeHtml(cloud.supabaseAnonKey || '')}" placeholder="sb_publishable_... hoặc eyJhbGciOiJIUzI1NiIs..." /></div>
        </div>

        <div class="flex flex-wrap gap-2 mb-2">
          <button type="button" class="btn btn-primary btn-sm" id="db-save-cfg">Lưu thông số kết nối</button>
          <button type="button" class="btn btn-gold btn-sm" id="db-test-conn">${iconSvg('check', 15)} Kiểm tra kết nối Supabase thực tế</button>
          <button type="button" class="btn btn-secondary btn-sm" id="db-push-cloud">${iconSvg('upload', 15)} Bước 2: Đẩy LocalStorage lên Supabase (Giữ LocalStorage)</button>
          <button type="button" class="btn btn-secondary btn-sm" id="db-pull-cloud">${iconSvg('download', 15)} Kéo dữ liệu từ Supabase về máy</button>
          <button type="button" class="btn btn-ghost btn-sm" id="db-copy-sql">${iconSvg('copy', 15)} Sao chép SQL tóm tắt</button>
        </div>

        <div id="db-test-output" class="notice notice-warning mb-3" style="font-size:15.5px;">
          <strong>Trạng thái kiểm thử thực tế:</strong> ${cloud.lastVerifiedAt && isConfigured
            ? `Đã kiểm thử thành công lúc ${escapeHtml(cloud.lastVerifiedAt)}.`
            : 'Chưa kết nối & kiểm thử thực tế với máy chủ Supabase. Chỉ xác nhận hoạt động trực tuyến sau khi nhấn "Kiểm tra kết nối Supabase thực tế" thành công.'}
        </div>

        <label class="form-label">Tóm tắt cấu trúc bảng &amp; Row-Level Security (Bản đầy đủ 13 bảng + Trigger chống tự nâng quyền nằm trong <code>supabase/schema.sql</code>):</label>
        <pre style="background:var(--surface-alt);padding:14px;border-radius:12px;border:1.5px solid var(--border-soft);overflow-x:auto;font-size:14.5px;line-height:1.5;">${escapeHtml(SUPABASE_SCHEMA_SQL)}</pre>
      </div>
    `;

    el.querySelector('#cms-set-lock')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const pw = el.querySelector('#lk-pw').value;
      const hash = await sha256Hex(pw);
      store.update((st) => { st.adminSecurity = { lockHashSha256: hash, sessionUnlocked: true }; });
      showToast('Đã thiết lập mã khóa SHA-256 bảo vệ Trang Quản trị!', 'success');
      render();
    });
    el.querySelector('#lk-remove')?.addEventListener('click', () => {
      store.update((st) => { st.adminSecurity = { lockHashSha256: '', sessionUnlocked: true }; });
      showToast('Đã gỡ mã khóa cục bộ.', 'info'); render();
    });
    el.querySelector('#sys-dl-backup')?.addEventListener('click', () => {
      exportTextFile(`edu-ai-pro-backup-${new Date().toISOString().slice(0, 10)}.json`, store.exportBackupJson(), 'application/json;charset=utf-8');
      store.recordDownload();
      showToast('Đã xuất tệp sao lưu LocalStorage (.json)!', 'success');
    });
    el.querySelector('#sys-restore-file')?.addEventListener('change', (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      const r = new FileReader();
      r.onload = () => {
        try { store.importBackupJson(String(r.result || '')); showToast('Khôi phục dữ liệu thành công!', 'success'); render(); }
        catch (err) { showToast(err.message || 'Tệp không hợp lệ.', 'error'); }
      };
      r.readAsText(f);
    });
    el.querySelector('#db-save-cfg')?.addEventListener('click', () => {
      const url = el.querySelector('#db-url').value.trim();
      const key = el.querySelector('#db-key').value.trim();
      store.update((st) => {
        st.siteConfig.cloudDbConfig = {
          mode: url && key ? 'supabase' : 'localStorage',
          supabaseUrl: url,
          supabaseAnonKey: key,
          lastSyncAt: st.siteConfig.cloudDbConfig?.lastSyncAt || '',
          lastVerifiedAt: ''
        };
      });
      showToast(url && key ? 'Đã lưu thông số Supabase! Hãy nhấn "Kiểm tra kết nối Supabase thực tế".' : 'Đã chuyển về chế độ lưu trữ LocalStorage.', 'success');
      render();
    });

    const outBox = el.querySelector('#db-test-output');
    el.querySelector('#db-test-conn')?.addEventListener('click', async () => {
      if (outBox) {
        outBox.className = 'notice notice-info mb-3';
        outBox.innerHTML = '<strong>Đang kiểm tra kết nối trực tiếp tới Supabase...</strong>';
      }
      const res = await supabaseService.testConnection();
      if (res.ok) {
        const nowStr = new Date().toLocaleString('vi-VN');
        store.update((st) => { st.siteConfig.cloudDbConfig.lastVerifiedAt = nowStr; });
        if (outBox) {
          outBox.className = 'notice notice-success mb-3';
          outBox.innerHTML = `<strong>Kiểm thử thành công (${escapeHtml(nowStr)}):</strong> ${escapeHtml(res.message)}`;
        }
        showToast('Kết nối Supabase thành công!', 'success');
      } else {
        if (outBox) {
          outBox.className = 'notice notice-warning mb-3';
          outBox.innerHTML = `<strong>Chưa kết nối được Supabase:</strong> ${escapeHtml(res.message)}`;
        }
        showToast(res.message, 'warning');
      }
    });

    el.querySelector('#db-push-cloud')?.addEventListener('click', async () => {
      try {
        const r = await supabaseService.pushLocalToCloud();
        if (outBox) {
          outBox.className = 'notice notice-success mb-3';
          outBox.innerHTML = `<strong>Đồng bộ lên Supabase thành công:</strong> Đã đẩy ${r.favSynced} mục yêu thích, hồ sơ riêng tư và ${r.adminSyncedTools} công cụ quản trị. Dữ liệu LocalStorage vẫn nguyên vẹn.`;
        }
        showToast('Đã đồng bộ LocalStorage lên Supabase thành công!', 'success');
      } catch (err) {
        if (outBox) {
          outBox.className = 'notice notice-warning mb-3';
          outBox.innerHTML = `<strong>Chưa thể đẩy dữ liệu lên Supabase:</strong> ${escapeHtml(err.message)}`;
        }
        showToast(err.message, 'warning');
      }
    });

    el.querySelector('#db-pull-cloud')?.addEventListener('click', async () => {
      try {
        const r = await supabaseService.pullFromCloud();
        if (outBox) {
          outBox.className = 'notice notice-success mb-3';
          outBox.innerHTML = `<strong>Đồng bộ từ Supabase thành công:</strong> Đã nhận ${r.toolsCount} công cụ và ${r.favCount} mục yêu thích.`;
        }
        showToast('Đã kéo dữ liệu mới nhất từ Supabase!', 'success');
        render();
      } catch (err) {
        if (outBox) {
          outBox.className = 'notice notice-warning mb-3';
          outBox.innerHTML = `<strong>Chưa thể kéo dữ liệu từ Supabase:</strong> ${escapeHtml(err.message)}`;
        }
        showToast(err.message, 'warning');
      }
    });

    el.querySelector('#cms-save-ai')?.addEventListener('click', () => {
      const aiMode = el.querySelector('#cms-ai-mode').value;
      const model = el.querySelector('#cms-ai-model').value;
      const endpointProxyUrl = el.querySelector('#cms-ai-proxy').value.trim();
      store.update((st) => {
        st.noPaidApiMode = aiMode === 'offline';
        st.siteConfig.apiConfig = {
          ...(st.siteConfig.apiConfig || {}),
          aiMode,
          model,
          endpointProxyUrl
        };
      });
      showToast('Đã lưu cấu hình AI! Nhấn "Kiểm tra kết nối AI thực tế" để xác minh.', 'success');
      render();
    });
    el.querySelector('#cms-test-ai')?.addEventListener('click', async () => {
      const box = el.querySelector('#cms-ai-test-out');
      if (box) { box.className = 'notice notice-info'; box.textContent = 'Đang gửi yêu cầu kiểm thử thực tế tới Gemini AI...'; }
      const res = await aiService.testConnection();
      if (res.ok) {
        const nowStr = new Date().toLocaleString('vi-VN');
        store.update((st) => { st.siteConfig.apiConfig.lastAiVerifiedAt = nowStr; });
        if (box) { box.className = 'notice notice-success'; box.textContent = res.message; }
        showToast('Kiểm thử AI trực tiếp thành công!', 'success');
      } else {
        if (box) { box.className = 'notice notice-warning'; box.textContent = res.message; }
        showToast(res.message, 'warning');
      }
    });

    el.querySelector('#db-copy-sql')?.addEventListener('click', () => copyToClipboard(SUPABASE_SCHEMA_SQL, 'Đã sao chép mã SQL khởi tạo bảng & bảo mật RLS!'));
  }

  /* ==================== 9. TRUNG TÂM THÔNG BÁO TRUY CẬP & THANH TOÁN THÀNH CÔNG ==================== */
  function mountAdminAlertsCenter(el) {
    let filterType = 'all';

    function draw() {
      const s = store.getState();
      const cfg = adminNotifyService.getConfig();
      const alerts = s.adminAlerts || [];
      const toolRequests = s.toolRequests || [];
      const filtered = filterType === 'all' ? alerts : alerts.filter((a) => a.type === filterType);
      const visitCnt = alerts.filter((a) => a.type === 'visit').length;
      const orderCnt = alerts.filter((a) => a.type === 'order_new').length;
      const payCnt = alerts.filter((a) => a.type === 'payment_success').length;
      const browserPerm = typeof Notification !== 'undefined' ? Notification.permission : 'unsupported';

      el.innerHTML = `
        <!-- CẤU HÌNH THÔNG BÁO CHỦ WEBSITE -->
        <form id="cms-notify-cfg" class="card mb-3" style="border:2px solid var(--orange-500);">
          <div class="flex justify-between items-center flex-wrap gap-2 mb-2">
            <h2 style="color:var(--orange-700);margin:0;">Cấu hình Thông báo Truy cập &amp; Thanh toán Thành công</h2>
            <span class="badge badge-featured">${adminNotifyService.getUnreadCount()} chưa đọc</span>
          </div>

          <div class="grid-2 mb-2">
            <label class="flex items-center gap-2" style="font-weight:700;cursor:pointer;"><input type="checkbox" id="nf-visit" ${cfg.notifyOnVisit ? 'checked' : ''} style="width:19px;height:19px;" /> Thông báo khi có người truy cập mới</label>
            <label class="flex items-center gap-2" style="font-weight:700;cursor:pointer;"><input type="checkbox" id="nf-pay" ${cfg.notifyOnPayment ? 'checked' : ''} style="width:19px;height:19px;" /> Thông báo khi có đơn mới &amp; thanh toán thành công</label>
            <label class="flex items-center gap-2" style="font-weight:700;cursor:pointer;"><input type="checkbox" id="nf-sound" ${cfg.soundEnabled ? 'checked' : ''} style="width:19px;height:19px;" /> Phát âm thanh chuông/cộng tiền khi thanh toán thành công</label>
            <label class="flex items-center gap-2" style="font-weight:700;cursor:pointer;"><input type="checkbox" id="nf-browser" ${cfg.browserPushEnabled ? 'checked' : ''} style="width:19px;height:19px;" /> Thông báo nổi trình duyệt (Quyền: <code>${escapeHtml(browserPerm)}</code>)</label>
          </div>

          <div class="form-group">
            <label class="form-label">URL Cloudflare Worker Đẩy tin về Điện thoại Telegram (Tùy chọn – Giấu 100% Bot Token trên máy chủ)</label>
            <input type="text" id="nf-worker" class="form-control" value="${escapeHtml(cfg.workerNotifyUrl)}" placeholder="https://ai-master-360-proxy.yourname.workers.dev" />
            <small class="text-muted">Trong Cloudflare Worker (<code>cloudflare-worker/ai-proxy-worker.js</code>) hoặc Supabase Edge Function (<code>payment-webhook/index.ts</code>), chỉ cần cài 2 biến bí mật <code>TELEGRAM_BOT_TOKEN</code> và <code>TELEGRAM_CHAT_ID</code> để nhận tin nhắn Telegram miễn phí ngay trên điện thoại.</small>
          </div>

          <div class="flex flex-wrap gap-2">
            <button type="submit" class="btn btn-primary btn-sm">Lưu cấu hình Thông báo</button>
            <button type="button" class="btn btn-gold btn-sm" id="nf-req-perm">Xin quyền Thông báo Trình duyệt</button>
            <button type="button" class="btn btn-secondary btn-sm" id="nf-send-test">${iconSvg('bell', 15)} Gửi thông báo kiểm thử</button>
          </div>
          <div id="nf-test-res" class="mt-2"></div>
        </form>

        <!-- HỘP ĐỀ XUẤT CÔNG CỤ / APP MỚI TỪ GIÁO VIÊN -->
        <div class="card mb-3" style="border:2px solid #F59E0B;">
          <div class="flex justify-between items-center flex-wrap gap-2 mb-2">
            <h3 style="color:var(--orange-700);margin:0;">💡 Đề xuất Công cụ / Link App mới từ Giáo viên (${toolRequests.length})</h3>
            <span class="badge badge-featured">Gợi ý ưu tiên cập nhật cho Admin</span>
          </div>
          ${toolRequests.length ? `
            <div class="table-wrap">
              <table class="data-table">
                <thead><tr><th>Công cụ đề xuất</th><th>Chuyên mục · Cấp</th><th>Người gửi</th><th>Trạng thái</th><th>Thao tác</th></tr></thead>
                <tbody>
                  ${toolRequests.map((rq) => `
                    <tr>
                      <td>
                        <strong>${escapeHtml(rq.title)}</strong>
                        <div class="text-muted" style="font-size:13.5px;">${escapeHtml(rq.detail)}</div>
                      </td>
                      <td><div>${escapeHtml(rq.category)}</div><small class="text-muted">${escapeHtml(rq.level)}</small></td>
                      <td><div>${escapeHtml(rq.requester)}</div><small class="text-muted">${escapeHtml(rq.contact || rq.createdAt)}</small></td>
                      <td><span class="badge ${rq.status === 'Đã cập nhật' ? 'badge-free' : 'badge-featured'}">${escapeHtml(rq.status)}</span></td>
                      <td>
                        <div class="flex gap-1 flex-wrap">
                          <button type="button" class="btn btn-gold btn-sm trq-toggle-st" data-id="${escapeHtml(rq.id)}">${rq.status === 'Đã cập nhật' ? 'Mở lại' : '✓ Đã cập nhật'}</button>
                          <button type="button" class="btn btn-danger btn-sm trq-del" data-id="${escapeHtml(rq.id)}">🗑️</button>
                        </div>
                      </td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          ` : '<p class="text-muted" style="margin:0;">Chưa có đề xuất công cụ mới nào từ giáo viên. Khi giáo viên bấm nút "💡 Đề xuất Công cụ mới" ngoài Trang chủ, yêu cầu sẽ hiển thị ngay tại đây.</p>'}
        </div>

        <!-- NHẬT KÝ THÔNG BÁO THỜI GIAN THỰC -->
        <div class="card">
          <div class="flex justify-between items-center flex-wrap gap-2 mb-3">
            <h3 style="color:var(--orange-700);margin:0;">Nhật ký Truy cập &amp; Thanh toán (${alerts.length})</h3>
            <div class="flex flex-wrap gap-2">
              <button type="button" class="btn btn-secondary btn-sm" id="nf-mark-read">Đánh dấu đã đọc tất cả</button>
              <button type="button" class="btn btn-danger btn-sm" id="nf-clear-all">Xóa nhật ký</button>
            </div>
          </div>

          <div class="flex flex-wrap gap-2 mb-3">
            <button type="button" class="btn ${filterType === 'all' ? 'btn-primary' : 'btn-secondary'} btn-sm nf-flt" data-ft="all">Tất cả (${alerts.length})</button>
            <button type="button" class="btn ${filterType === 'visit' ? 'btn-primary' : 'btn-secondary'} btn-sm nf-flt" data-ft="visit">👀 Truy cập (${visitCnt})</button>
            <button type="button" class="btn ${filterType === 'order_new' ? 'btn-primary' : 'btn-secondary'} btn-sm nf-flt" data-ft="order_new">🛒 Đơn mới (${orderCnt})</button>
            <button type="button" class="btn ${filterType === 'payment_success' ? 'btn-primary' : 'btn-secondary'} btn-sm nf-flt" data-ft="payment_success">💰 Thanh toán thành công (${payCnt})</button>
          </div>

          ${filtered.length ? `
            <div style="display:flex;flex-direction:column;gap:8px;max-height:460px;overflow-y:auto;">
              ${filtered.map((a) => `
                <div class="card-soft" style="padding:12px 14px;border-left:4px solid ${a.type === 'payment_success' ? '#16A34A' : a.type === 'order_new' ? '#F59E0B' : '#EA580C'};background:${a.read ? 'var(--surface)' : '#FFF7ED'};">
                  <div class="flex justify-between items-center flex-wrap gap-1">
                    <strong>${escapeHtml(a.title)} ${!a.read ? '<span class="badge badge-new">Mới</span>' : ''}</strong>
                    <small class="text-muted">${escapeHtml(a.at)}</small>
                  </div>
                  <div style="font-size:15.5px;margin-top:4px;">${escapeHtml(a.message)}</div>
                </div>
              `).join('')}
            </div>
          ` : '<p class="text-muted">Chưa có thông báo nào trong nhóm lọc này.</p>'}
        </div>
      `;

      el.querySelectorAll('.trq-toggle-st').forEach((b) => {
        b.addEventListener('click', () => {
          store.update((st) => {
            const rq = (st.toolRequests || []).find((x) => x.id === b.dataset.id);
            if (rq) rq.status = rq.status === 'Đã cập nhật' ? 'Mới gửi' : 'Đã cập nhật';
          });
          draw();
        });
      });
      el.querySelectorAll('.trq-del').forEach((b) => {
        b.addEventListener('click', () => {
          store.update((st) => { st.toolRequests = (st.toolRequests || []).filter((x) => x.id !== b.dataset.id); });
          showToast('Đã xóa đề xuất công cụ.', 'info');
          draw();
        });
      });

      el.querySelector('#cms-notify-cfg')?.addEventListener('submit', (e) => {
        e.preventDefault();
        store.update((st) => {
          st.siteConfig.notifyConfig = {
            notifyOnVisit: el.querySelector('#nf-visit').checked,
            notifyOnPayment: el.querySelector('#nf-pay').checked,
            soundEnabled: el.querySelector('#nf-sound').checked,
            browserPushEnabled: el.querySelector('#nf-browser').checked,
            workerNotifyUrl: el.querySelector('#nf-worker').value.trim()
          };
        });
        showToast('Đã lưu cấu hình Thông báo Truy cập & Thanh toán!', 'success');
        draw();
      });

      el.querySelector('#nf-req-perm')?.addEventListener('click', async () => {
        if (typeof Notification === 'undefined') {
          showToast('Trình duyệt hiện tại không hỗ trợ Web Notification API.', 'warning');
          return;
        }
        const perm = await Notification.requestPermission();
        if (perm === 'granted') {
          store.update((st) => { st.siteConfig.notifyConfig.browserPushEnabled = true; });
          showToast('Đã cấp quyền Thông báo nổi trên trình duyệt!', 'success');
        } else {
          showToast('Trình duyệt chưa cấp quyền hiển thị thông báo nổi.', 'warning');
        }
        draw();
      });

      el.querySelector('#nf-send-test')?.addEventListener('click', async () => {
        const res = await adminNotifyService.sendTestNotification();
        const box = el.querySelector('#nf-test-res');
        if (box) {
          box.innerHTML = `<div class="notice ${res.pushed ? 'notice-success' : 'notice-info'}" style="margin:0;font-size:15px;">
            <strong>Đã ghi nhận thông báo cục bộ &amp; phát chuông!</strong> ${res.pushed ? 'Đã đẩy thành công sang Telegram qua Cloudflare Worker!' : `Đẩy sang Telegram điện thoại: ${escapeHtml(res.reason)}`}
          </div>`;
        }
        showToast('Đã phát thông báo kiểm thử Quản trị!', 'success');
        setTimeout(draw, 400);
      });

      el.querySelector('#nf-mark-read')?.addEventListener('click', () => {
        adminNotifyService.markAllRead();
        showToast('Đã đánh dấu đã đọc toàn bộ thông báo.', 'info');
        render();
      });

      el.querySelector('#nf-clear-all')?.addEventListener('click', () => {
        store.update((st) => { st.adminAlerts = []; });
        showToast('Đã xóa nhật ký thông báo.', 'info');
        render();
      });

      el.querySelectorAll('.nf-flt').forEach((b) => {
        b.addEventListener('click', () => { filterType = b.dataset.ft; draw(); });
      });
    }

    draw();
  }

  render();
}
