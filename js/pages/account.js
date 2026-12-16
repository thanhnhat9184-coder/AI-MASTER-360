/**
 * AI MASTER 360 - LUỒNG 1: CỔNG TÀI KHOẢN NGƯỜI DÙNG (BẮT BUỘC ĐĂNG NHẬP BẰNG GOOGLE)
 * - Bắt buộc xác thực duy nhất bằng tài khoản Google (Google OAuth 2.0 qua Supabase Auth)
 * - Không cho phép đăng nhập tự do bằng tên/email giả lập cục bộ hay mật khẩu mặc định
 * - Đồng bộ Yêu thích, Lịch sử, Gói Theo Năm / Vĩnh viễn và Mã mời CTV đa thiết bị khi đã kết nối Supabase
 */
import { store } from '../store.js';
import { escapeHtml, showToast, copyToClipboard, formatCurrency } from '../utils/ui.js';
import { iconSvg } from '../utils/icons.js';
import { exportTextFile } from '../utils/export.js';
import { supabaseService } from '../services/supabaseClient.js';
import { openUpgradeModal } from '../components/pricingModal.js';

const GOOGLE_G_SVG = `<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47a5.53 5.53 0 0 1-2.4 3.63v3h3.88c2.27-2.09 3.54-5.17 3.54-8.87z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.28 14.29A7.22 7.22 0 0 1 4.9 12c0-.79.14-1.56.38-2.29V6.62H1.29A12 12 0 0 0 0 12c0 1.94.46 3.77 1.29 5.38l3.99-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.09c.95-2.85 3.6-4.96 6.72-4.96z"/></svg>`;

export function renderAccountPage(container) {
  let consentChecked = true;
  let authFeedback = null; // { type: 'success'|'error'|'info', text: string }

  function render() {
    const state = store.getState();
    const { user, favorites, history } = state;
    const isCloudReady = supabaseService.isConfigured();
    const isGoogleSignedIn = isCloudReady && user.authSource === 'supabase' && user.signedIn;
    const lastSync = state.siteConfig?.cloudDbConfig?.lastSyncAt || '';

    const roleLabels = {
      guest: 'Khách trải nghiệm (Chưa đăng nhập Google)',
      free: 'Thành viên Trải nghiệm',
      member: 'Thành viên Google',
      ctv: 'Cộng tác viên (CTV)',
      pro: 'Thành viên Trả phí (Năm / Vĩnh viễn)',
      admin: isGoogleSignedIn ? 'Quản trị viên (Google + RLS)' : 'Quản trị viên cục bộ'
    };

    const matchedMem = (state.members || []).find((m) => user.email && (m.email || '').toLowerCase() === user.email.toLowerCase());
    const myRefCode = user.referralCode || matchedMem?.referralCode || '';
    const myInviteLink = myRefCode ? `${window.location.href.split('#')[0]}#trang-chu?ref=${encodeURIComponent(myRefCode)}` : '';
    const myRefUsers = myRefCode ? (state.members || []).filter((m) => (m.referredBy || '').toUpperCase() === myRefCode.toUpperCase()).length : 0;
    const myCommissions = myRefCode ? (state.affiliateCommissions || []).filter((c) => (c.referralCode || '').toUpperCase() === myRefCode.toUpperCase()) : [];
    const myTotalComm = myCommissions.reduce((sum, c) => sum + Number(c.commissionAmount || 0), 0);

    container.innerHTML = `
      <div class="container">
        <section class="page-banner">
          <div>
            <div class="hero-pill" style="margin-bottom:8px;">
              ${iconSvg('shield', 15)} Chính sách xác thực: Bắt buộc đăng nhập bằng Tài khoản Google
            </div>
            <h1>CỔNG TÀI KHOẢN NGƯỜI DÙNG – ĐĂNG NHẬP GOOGLE</h1>
            <p>Xác thực an toàn 1 chạm bằng Tài khoản Google để đồng bộ công cụ yêu thích, lịch sử, gói Năm/Vĩnh viễn và quyền Cộng tác viên giữa máy tính &amp; điện thoại.</p>
          </div>
          <span class="badge badge-featured" style="font-size:16px;padding:8px 14px;">
            ${escapeHtml(roleLabels[user.role] || user.role)}
          </span>
        </section>

        <!-- TRẠNG THÁI GÓI TRẢI NGHIỆM · THEO NĂM · VĨNH VIỄN -->
        <div class="card mb-3" style="border:2px solid var(--orange-500);background:linear-gradient(90deg,#FFF7ED,#FFFFFF);">
          <div class="flex justify-between items-center flex-wrap gap-2">
            <div>
              <div style="font-weight:700;color:var(--orange-700);font-size:20px;">${iconSvg('award', 19)} Gói dịch vụ hiện tại: ${escapeHtml(store.getMembershipStatus().label)}</div>
              <div class="text-muted" style="font-size:15.5px;">
                ${store.getMembershipStatus().isUnlimited
                  ? 'Tài khoản của bạn đang được mở khóa không giới hạn toàn bộ hệ sinh thái AI MASTER 360.'
                  : 'Trải nghiệm miễn phí trước — nâng cấp Gói Theo Năm hoặc Gói Vĩnh viễn để mở khóa không giới hạn mọi công cụ.'}
              </div>
            </div>
            <div class="flex flex-wrap gap-2">
              <button type="button" class="btn btn-primary btn-sm" id="acc-open-upgrade">${iconSvg('star', 15)} Xem Bảng giá Năm / Vĩnh viễn</button>
              <a href="#cua-hang" class="btn btn-gold btn-sm">Mở Cửa hàng</a>
            </div>
          </div>
        </div>

        <div class="grid-2" style="align-items:start;">
          <!-- CỘT 1: ĐĂNG NHẬP BẮT BUỘC BẰNG GOOGLE -->
          <div>
            <div class="card mb-3" style="border:2px solid var(--orange-500);">
              <div class="flex justify-between items-center flex-wrap gap-2 mb-2">
                <h3 style="color:var(--orange-700);margin:0;">${iconSvg('shield', 19)} 1. Đăng nhập bắt buộc bằng Google</h3>
                <span class="badge ${isGoogleSignedIn ? 'badge-free' : (isCloudReady ? 'badge-featured' : 'badge-paid')}">
                  ${isGoogleSignedIn ? 'Đã xác thực Google' : (isCloudReady ? 'Sẵn sàng Google SSO' : 'Chờ kết nối Google OAuth')}
                </span>
              </div>

              ${authFeedback ? `
                <div class="notice ${authFeedback.type === 'error' ? 'notice-warning' : 'notice-success'}" style="margin-bottom:14px;">
                  ${escapeHtml(authFeedback.text)}
                </div>
              ` : ''}

              ${isGoogleSignedIn ? `
                <div class="card-soft mb-3" style="background:#FFF7ED;">
                  <div style="font-size:20px;font-weight:700;color:var(--orange-700);">${escapeHtml(user.name)}</div>
                  <div class="text-muted">${escapeHtml(user.email)} (Tài khoản Google đã xác thực)</div>
                  <div class="mt-1"><strong>Quyền máy chủ:</strong> <span class="badge badge-featured">${escapeHtml(roleLabels[user.role] || user.role)}</span></div>
                  ${lastSync ? `<div class="text-muted mt-1" style="font-size:14px;">Đồng bộ gần nhất: ${escapeHtml(lastSync)}</div>` : ''}
                </div>
                <div class="flex flex-wrap gap-2 mb-2">
                  <button type="button" class="btn btn-primary btn-sm" id="cloud-push-btn">${iconSvg('upload', 15)} Đồng bộ lên Đám mây</button>
                  <button type="button" class="btn btn-gold btn-sm" id="cloud-pull-btn">${iconSvg('download', 15)} Tải từ Đám mây</button>
                  ${(myRefCode || user.role === 'ctv') ? `<a href="#cong-tac-vien" class="btn btn-secondary btn-sm">${iconSvg('share', 15)} Mở Cổng CTV</a>` : ''}
                  ${user.role === 'admin' ? `<a href="#quan-tri" class="btn btn-secondary btn-sm">${iconSvg('shield', 15)} Vào Cổng Admin</a>` : ''}
                  <button type="button" class="btn btn-danger btn-sm" id="cloud-signout-btn">Đăng xuất Google</button>
                </div>
              ` : `
                <div class="notice ${isCloudReady ? 'notice-info' : 'notice-warning'} mb-3" style="font-size:15.5px;">
                  ${isCloudReady
                    ? 'Hệ thống chỉ chấp nhận đăng nhập duy nhất bằng <strong>Tài khoản Google chính chủ</strong>. Không cần tạo mật khẩu mới, tự động đồng bộ quyền &amp; gói cước trên mọi thiết bị.'
                    : 'Website đã bật chính sách <strong>bắt buộc đăng nhập bằng Tài khoản Google</strong> (đã tắt hoàn toàn đăng nhập thủ công/giả lập). Để nút Đăng nhập Google hoạt động trực tuyến, Quản trị viên cần nối dự án Supabase miễn phí &amp; bật Google Provider tại <code>docs/HUONG-DAN-KET-NOI-SUPABASE.md</code>.'}
                </div>

                <label class="flex items-start gap-2 mb-3" style="cursor:pointer;font-size:15.5px;line-height:1.5;background:var(--surface-alt);padding:12px;border-radius:12px;border:1.5px solid var(--border-soft);">
                  <input type="checkbox" id="google-consent-cb" ${consentChecked ? 'checked' : ''} style="width:19px;height:19px;margin-top:2px;flex-shrink:0;" />
                  <span>Tôi đồng ý với <a href="#huong-dan?sec=terms" style="text-decoration:underline;font-weight:700;">Điều khoản sử dụng</a> &amp; <a href="#huong-dan?sec=privacy" style="text-decoration:underline;font-weight:700;">Chính sách bảo mật dữ liệu</a> của <strong>AI MASTER 360</strong> khi đăng nhập bằng Tài khoản Google.</span>
                </label>

                <button type="button" id="ca-google-btn" class="btn btn-lg w-full" style="background:#FFFFFF;color:#292524;border:2px solid var(--orange-500);box-shadow:0 6px 16px rgba(234,88,12,0.14);justify-content:center;gap:10px;opacity:${consentChecked ? '1' : '0.6'};" ${consentChecked ? '' : 'disabled'}>
                  ${GOOGLE_G_SVG}
                  <strong>Đăng nhập bằng Tài khoản Google</strong>
                </button>
                <p class="text-muted text-center mt-2" style="font-size:14.5px;margin-bottom:0;">
                  Không hỗ trợ đăng nhập bằng mật khẩu tự đặt. Tài khoản Google mới mặc định nhận vai trò <strong>Thành viên</strong> và gói <strong>Trải nghiệm miễn phí</strong>.
                </p>

                <!-- MẸO MỞ TRÌNH DUYỆT TỪ ZALO / FACEBOOK MESSENGER -->
                <div class="zalo-tip-box">
                  <div style="font-weight:700;margin-bottom:4px;">💡 Mẹo cho Thầy/Cô mở link từ Zalo hoặc Facebook:</div>
                  <div>Trình duyệt tích hợp bên trong Zalo / Messenger thường chặn nút đăng nhập Google. Nếu bấm không vào được, hãy chạm dấu <strong>⋮</strong> (hoặc <strong>⋯</strong>) ở góc trên bên phải màn hình → chọn <strong>"Mở bằng trình duyệt Chrome / Safari"</strong> rồi đăng nhập lại chỉ trong 1 chạm.</div>
                  <button type="button" id="acc-copy-login-url" class="btn btn-secondary btn-sm mt-2">${iconSvg('copy', 14)} Sao chép link web để dán sang Chrome / Safari</button>
                </div>
              `}
            </div>

            <!-- 5 QUYỀN LỢI KHI ĐĂNG NHẬP GOOGLE -->
            <div class="card mb-3" style="border:1.5px solid var(--border-orange);">
              <h3 style="color:var(--orange-700);margin-bottom:4px;">${iconSvg('sparkles', 18)} 5 Quyền lợi khi đăng nhập Google</h3>
              <ul class="auth-value-list">
                <li><span>✓</span><span><strong>Đồng bộ máy tính ↔ điện thoại:</strong> Giữ nguyên mục Yêu thích và Lịch sử trên mọi thiết bị.</span></li>
                <li><span>✓</span><span><strong>Lưu gói Thành viên an toàn:</strong> Gói Theo Năm / Vĩnh viễn gắn trực tiếp với email Google, không bao giờ mất quyền.</span></li>
                <li><span>✓</span><span><strong>Tải lên &amp; quản lý Học liệu:</strong> Đóng góp hoặc lưu trữ tài liệu trực tuyến trong Kho Học liệu Số.</span></li>
                <li><span>✓</span><span><strong>Nhận Link mời Cộng tác viên:</strong> Theo dõi số người giới thiệu và hoa hồng minh bạch theo thời gian thực.</span></li>
                <li><span>✓</span><span><strong>Bảo mật 1 chạm:</strong> Xác thực chuẩn Google OAuth 2.0, không phải nhớ thêm mật khẩu mới.</span></li>
              </ul>
            </div>

            <!-- SAO LƯU & XÓA DỮ LIỆU CÁ NHÂN -->
            <div class="card">
              <h3 style="color:var(--orange-700);">${iconSvg('shield', 18)} 2. Quyền sao lưu &amp; Xóa dữ liệu cá nhân</h3>
              <p class="text-muted" style="font-size:15.5px;">Tải bản sao lưu <code>.json</code> toàn bộ dữ liệu trên trình duyệt này hoặc xóa sạch dữ liệu cá nhân (yêu thích, lịch sử, sổ chủ nhiệm, bản nháp) bất kỳ lúc nào.</p>
              <div class="flex flex-wrap gap-2">
                <button type="button" class="btn btn-gold btn-sm" id="acc-backup-json">${iconSvg('download', 15)} Sao lưu LocalStorage (.json)</button>
                <button type="button" class="btn btn-danger btn-sm" id="acc-wipe">Xóa toàn bộ dữ liệu trên thiết bị</button>
              </div>
            </div>
          </div>

          <!-- CỘT 2: MÃ MỜI / CỘNG TÁC VIÊN + YÊU THÍCH & LỊCH SỬ -->
          <div>
            <div class="card mb-3" style="border:2px solid var(--border-orange);">
              <div class="flex justify-between items-center flex-wrap gap-2 mb-2">
                <h3 style="color:var(--orange-700);margin:0;">${iconSvg('share', 19)} Mã mời &amp; Cộng tác viên</h3>
                <a href="#cong-tac-vien" class="btn btn-secondary btn-sm">Mở Cổng CTV riêng</a>
              </div>
              ${myRefCode ? `
                <div class="card-soft mb-2" style="background:#FFF7ED;">
                  <div><strong>Mã mời CTV của bạn:</strong> <code style="font-size:18px;font-weight:700;color:#C2410C;padding:2px 8px;background:#FFFFFF;border:1px solid var(--orange-400);border-radius:6px;">${escapeHtml(myRefCode)}</code></div>
                  <div class="flex flex-wrap gap-2 mt-2">
                    <button type="button" class="btn btn-primary btn-sm" id="acc-copy-ref-link">${iconSvg('copy', 14)} Sao chép Link mời</button>
                    <button type="button" class="btn btn-secondary btn-sm" id="acc-copy-ref-code">Sao chép Mã</button>
                  </div>
                </div>
                <div class="grid-3 mb-2">
                  <div class="card-soft text-center" style="padding:8px;"><strong style="font-size:20px;color:var(--orange-700);">${myRefUsers}</strong><div style="font-size:13.5px;">Người mời</div></div>
                  <div class="card-soft text-center" style="padding:8px;"><strong style="font-size:20px;color:var(--info);">${myCommissions.length}</strong><div style="font-size:13.5px;">Đơn thành công</div></div>
                  <div class="card-soft text-center" style="padding:8px;"><strong style="font-size:17px;color:var(--success);">${formatCurrency(myTotalComm)}</strong><div style="font-size:13.5px;">Hoa hồng</div></div>
                </div>
              ` : `
                <p class="text-muted" style="font-size:15px;">Nếu bạn có mã mời từ Cộng tác viên, hãy nhập vào ô bên dưới để gắn tự động khi đăng nhập Google hoặc nâng cấp gói.</p>
              `}
              <div class="flex gap-2 items-end flex-wrap mt-2">
                <div class="form-group" style="flex:1;margin-bottom:0;">
                  <label class="form-label" style="font-size:14.5px;">Mã mời giới thiệu (nếu có)</label>
                  <input type="text" id="acc-ref-in" class="form-control" value="${escapeHtml(state.activeReferralCode || user.referredBy || '')}" placeholder="VD: CTV-NHAT01" style="text-transform:uppercase;" />
                </div>
                <button type="button" class="btn btn-gold btn-sm" id="acc-save-ref">Áp dụng mã mời</button>
              </div>
            </div>

            <div class="card mb-3">
              <h3 style="color:var(--orange-700);">${iconSvg('heart', 19)} Công cụ &amp; Học liệu yêu thích (${favorites.length})</h3>
              ${favorites.length ? favorites.map((f) => `
                <div class="card-soft mb-1 flex justify-between items-center gap-2" style="padding:10px 14px;">
                  <div>
                    <strong>${escapeHtml(f.name)}</strong>
                    <div class="text-muted" style="font-size:14px;">${escapeHtml(f.category)}</div>
                  </div>
                  <div class="flex gap-1">
                    <a href="${escapeHtml(f.route || '#trang-chu')}" class="btn btn-primary btn-sm">Mở</a>
                    <button type="button" class="btn btn-ghost btn-sm rm-fav" data-id="${escapeHtml(f.id)}">✕</button>
                  </div>
                </div>
              `).join('') : '<p class="text-muted">Chưa có mục yêu thích nào. Nhấn biểu tượng trái tim trên thẻ công cụ để lưu nhanh.</p>'}
            </div>

            <div class="card">
              <h3 style="color:var(--orange-700);">${iconSvg('clock', 19)} Lịch sử sử dụng gần đây (${history.length})</h3>
              ${history.length ? `
                <div style="max-height:320px;overflow-y:auto;">
                  ${history.map((h) => `
                    <div class="flex justify-between items-center" style="padding:8px 0;border-bottom:1px solid var(--border-subtle);font-size:16px;">
                      <a href="${escapeHtml(h.route || '#trang-chu')}"><strong>${escapeHtml(h.title)}</strong></a>
                      <small class="text-muted">${escapeHtml(h.at)}</small>
                    </div>
                  `).join('')}
                </div>
              ` : '<p class="text-muted">Chưa ghi nhận lịch sử sử dụng nào.</p>'}
            </div>
          </div>
        </div>
      </div>
    `;

    container.querySelector('#acc-open-upgrade')?.addEventListener('click', () => openUpgradeModal());
    container.querySelector('#acc-copy-login-url')?.addEventListener('click', () => {
      copyToClipboard(window.location.href, 'Đã sao chép đường dẫn! Hãy mở Chrome hoặc Safari rồi dán vào thanh địa chỉ để đăng nhập Google.');
    });

    container.querySelector('#google-consent-cb')?.addEventListener('change', (e) => {
      consentChecked = e.target.checked;
      const gBtn = container.querySelector('#ca-google-btn');
      if (gBtn) {
        gBtn.disabled = !consentChecked;
        gBtn.style.opacity = consentChecked ? '1' : '0.6';
      }
    });

    container.querySelector('#ca-google-btn')?.addEventListener('click', () => {
      if (!consentChecked) {
        showToast('Vui lòng tích đồng ý Điều khoản & Chính sách bảo mật trước khi đăng nhập Google.', 'warning');
        return;
      }
      if (!supabaseService.isConfigured()) {
        authFeedback = {
          type: 'error',
          text: 'Chưa kết nối Supabase Google OAuth. Quản trị viên vui lòng vào Cổng Quản trị (#quan-tri) → Mục 8 để dán Supabase Project URL & Anon Public Key và bật Google Provider trong Supabase Dashboard → Authentication → Providers.'
        };
        showToast('Chưa cấu hình Google OAuth trên máy chủ Supabase!', 'warning', 4800);
        render();
        return;
      }
      const url = supabaseService.getGoogleOAuthUrl();
      if (url) window.location.href = url;
    });

    container.querySelector('#cloud-push-btn')?.addEventListener('click', async () => {
      try {
        const r = await supabaseService.pushLocalToCloud();
        authFeedback = { type: 'success', text: `Đã đồng bộ an toàn lên Supabase (${r.favSynced} mục yêu thích, hồ sơ riêng tư${r.adminSyncedTools ? `, ${r.adminSyncedTools} công cụ quản trị` : ''}).` };
        showToast('Đồng bộ lên Supabase thành công!', 'success');
      } catch (err) {
        authFeedback = { type: 'error', text: `Đồng bộ lên thất bại: ${err.message}` };
        showToast(err.message, 'error');
      }
      render();
    });

    container.querySelector('#cloud-pull-btn')?.addEventListener('click', async () => {
      try {
        const r = await supabaseService.pullFromCloud();
        authFeedback = { type: 'success', text: `Đã tải dữ liệu từ Supabase (${r.toolsCount} công cụ, ${r.favCount} mục yêu thích).` };
        showToast('Đã đồng bộ dữ liệu từ Đám mây!', 'success');
      } catch (err) {
        authFeedback = { type: 'error', text: `Tải từ Đám mây thất bại: ${err.message}` };
        showToast(err.message, 'error');
      }
      render();
    });

    container.querySelector('#cloud-signout-btn')?.addEventListener('click', async () => {
      await supabaseService.signOut();
      authFeedback = { type: 'info', text: 'Đã đăng xuất khỏi Tài khoản Google.' };
      showToast('Đã đăng xuất Tài khoản Google.', 'info');
      render();
    });

    container.querySelector('#acc-copy-ref-link')?.addEventListener('click', () => copyToClipboard(myInviteLink, 'Đã sao chép Link mời Cộng tác viên!'));
    container.querySelector('#acc-copy-ref-code')?.addEventListener('click', () => copyToClipboard(myRefCode, `Đã sao chép Mã mời ${myRefCode}!`));
    container.querySelector('#acc-save-ref')?.addEventListener('click', () => {
      const code = (container.querySelector('#acc-ref-in')?.value || '').trim().toUpperCase();
      store.update((s) => {
        s.activeReferralCode = code;
        if (s.user) s.user.referredBy = code;
      });
      showToast(code ? `Đã ghi nhận mã mời giới thiệu: ${code}!` : 'Đã xóa mã mời đang áp dụng.', 'success');
      render();
    });

    container.querySelector('#acc-backup-json')?.addEventListener('click', () => {
      exportTextFile(`ai-master-360-backup-${new Date().toISOString().slice(0, 10)}.json`, store.exportBackupJson(), 'application/json;charset=utf-8');
      store.recordDownload();
      showToast('Đã tải tệp sao lưu LocalStorage (.json)!', 'success');
    });

    container.querySelectorAll('.rm-fav').forEach((b) => {
      b.addEventListener('click', () => {
        store.toggleFavorite({ id: b.dataset.id });
        render();
      });
    });

    container.querySelector('#acc-wipe')?.addEventListener('click', () => {
      if (confirm('Bạn có chắc chắn muốn xóa toàn bộ dữ liệu cá nhân, sổ chủ nhiệm và cấu hình đã lưu trên trình duyệt này?')) {
        supabaseService.saveSession(null);
        store.wipePersonalData();
        showToast('Đã xóa sạch toàn bộ dữ liệu cá nhân và khôi phục mặc định.', 'success');
        render();
      }
    });
  }

  render();
}
