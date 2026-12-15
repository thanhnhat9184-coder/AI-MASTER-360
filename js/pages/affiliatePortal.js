/**
 * AI MASTER 360 - LUỒNG 2: CỔNG CỘNG TÁC VIÊN ĐỘC LẬP (#cong-tac-vien)
 * - Tách bạch hoàn toàn với Trang Người dùng (#tai-khoan) và Trang Quản trị (#quan-tri).
 * - Chỉ tài khoản được Admin cấp vai trò 'ctv' / mã mời referralCode (hoặc 'admin' giám sát) mới vào Bảng điều khiển CTV.
 * - Khách hoặc Thành viên thường thấy Cổng giới thiệu & đăng ký Cộng tác viên minh bạch.
 */
import { store } from '../store.js';
import { escapeHtml, formatCurrency, showToast, copyToClipboard } from '../utils/ui.js';
import { iconSvg } from '../utils/icons.js';
import { renderQRSvg } from '../utils/qr.js';

export function renderAffiliatePortalPage(container) {
  function render() {
    const state = store.getState();
    const user = state.user || {};
    const members = state.members || [];
    const commissions = state.affiliateCommissions || [];
    const mCfg = state.siteConfig.membershipConfig || {};
    const contacts = state.siteConfig.contacts || {};

    const matchedMem = members.find((m) => user.email && (m.email || '').toLowerCase() === user.email.toLowerCase());
    const myRefCode = (user.referralCode || matchedMem?.referralCode || '').trim().toUpperCase();
    const isCtvAllowed = user.signedIn && (user.role === 'ctv' || user.role === 'admin' || Boolean(myRefCode));

    if (!isCtvAllowed) {
      container.innerHTML = `
        <div class="container" style="max-width:860px;padding-top:16px;">
          <section class="page-banner">
            <div>
              <div class="hero-pill" style="margin-bottom:8px;">${iconSvg('share', 15)} Phân luồng Cộng tác viên (CTV) · Tách biệt với Người dùng &amp; Quản trị</div>
              <h1>CỔNG CỘNG TÁC VIÊN AI MASTER 360</h1>
              <p>Chia sẻ hệ sinh thái Giáo dục – Hành chính – AI qua Mã mời riêng và nhận hoa hồng ${Number(mCfg.defaultCommissionRate || 25)}% minh bạch cho mỗi đơn Theo Năm / Vĩnh viễn.</p>
            </div>
            <span class="badge badge-gold" style="background:#FEF3C7;color:#9A3412;font-size:15.5px;padding:7px 14px;">Hoa hồng mặc định: ${Number(mCfg.defaultCommissionRate || 25)}%</span>
          </section>

          <div class="notice notice-warning mb-3">
            <strong>Khu vực dành riêng cho Cộng tác viên đã được cấp Mã mời:</strong>
            ${user.signedIn
              ? `Tài khoản hiện tại (<strong>${escapeHtml(user.name)}</strong> – vai trò <code>${escapeHtml(user.role)}</code>) chưa được cấp Mã mời Cộng tác viên. Hãy gửi yêu cầu bên dưới để Quản trị viên duyệt cấp mã tại Mục 7.`
              : 'Bạn chưa đăng nhập bằng tài khoản Cộng tác viên. Vui lòng đăng nhập tại <strong>Cổng Tài khoản</strong> hoặc gửi yêu cầu đăng ký làm Cộng tác viên ngay bên dưới.'}
          </div>

          <div class="grid-2" style="align-items:start;">
            <form id="ctv-apply-form" class="card">
              <h3 style="color:var(--orange-700);">Đăng ký trở thành Cộng tác viên</h3>
              <div class="form-group"><label class="form-label">Họ và tên</label><input type="text" id="ca-name" class="form-control" value="${escapeHtml(user.signedIn ? user.name : '')}" required /></div>
              <div class="form-group"><label class="form-label">Email đăng nhập</label><input type="email" id="ca-email" class="form-control" value="${escapeHtml(user.email || '')}" required /></div>
              <div class="form-group"><label class="form-label">Số Zalo liên hệ</label><input type="text" id="ca-phone" class="form-control" placeholder="09xx..." required /></div>
              <div class="form-group"><label class="form-label">Mã mời mong muốn (VD: CTV-MINHANH)</label><input type="text" id="ca-want" class="form-control" placeholder="Để trống hệ thống tự gợi ý" style="text-transform:uppercase;" /></div>
              <button type="submit" class="btn btn-primary w-full">Gửi đăng ký Cộng tác viên (Chờ Admin duyệt)</button>
            </form>

            <div class="card-soft">
              <h3 style="color:var(--orange-700);">Quyền lợi &amp; Cách hoạt động của CTV</h3>
              <ol style="padding-left:20px;line-height:1.75;font-size:16px;">
                <li>Quản trị viên duyệt tài khoản và cấp <strong>Mã mời riêng</strong> (VD: <code>CTV-NHAT01</code>) cùng Link chia sẻ + Mã QR.</li>
                <li>Khi giáo viên / cán bộ bấm vào link mời và nâng cấp <strong>Gói Theo Năm</strong> hoặc <strong>Gói Vĩnh viễn</strong>, hệ thống tự động gắn mã của bạn.</li>
                <li>Sau khi đơn hàng được đối soát, hoa hồng <strong>${Number(mCfg.defaultCommissionRate || 25)}%</strong> tự động cộng vào Bảng điều khiển CTV của bạn.</li>
              </ol>
              <div class="flex flex-wrap gap-2 mt-3">
                <a href="#tai-khoan" class="btn btn-gold btn-sm">${iconSvg('user', 15)} Đăng nhập tài khoản CTV</a>
                <a href="#trang-chu" class="btn btn-secondary btn-sm">${iconSvg('home', 15)} Về giao diện Người dùng</a>
                ${contacts.facebook ? `<a href="${escapeHtml(contacts.facebook)}" target="_blank" rel="noopener noreferrer" class="btn btn-ghost btn-sm">Nhắn Facebook hỗ trợ</a>` : ''}
              </div>
            </div>
          </div>
        </div>
      `;

      container.querySelector('#ctv-apply-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = container.querySelector('#ca-name').value.trim();
        const email = container.querySelector('#ca-email').value.trim();
        const phone = container.querySelector('#ca-phone').value.trim();
        const want = container.querySelector('#ca-want').value.trim().toUpperCase();
        store.update((s) => {
          const exists = s.members.find((m) => (m.email || '').toLowerCase() === email.toLowerCase());
          if (exists) {
            exists.ctvRequestNote = `Yêu cầu CTV (Zalo: ${phone}${want ? `, mã đề xuất: ${want}` : ''})`;
          } else {
            s.members.unshift({
              id: 'mem-' + Date.now(),
              name,
              email,
              role: 'free',
              planType: 'trial',
              planExpiresAt: '',
              referralCode: '',
              referredBy: s.activeReferralCode || '',
              commissionRate: Number(mCfg.defaultCommissionRate || 25),
              ctvRequestNote: `Đăng ký CTV (Zalo: ${phone}${want ? `, mã đề xuất: ${want}` : ''})`,
              status: 'Hoạt động',
              authSource: 'local',
              lastLoginAt: new Date().toLocaleString('vi-VN'),
              joinedAt: new Date().toLocaleDateString('vi-VN')
            });
          }
        });
        showToast('Đã gửi hồ sơ đăng ký Cộng tác viên! Quản trị viên sẽ xem xét và cấp mã mời tại Mục 7.', 'success', 5200);
        render();
      });
      return;
    }

    // AUTHENTICATED CTV DASHBOARD
    const effectiveCode = myRefCode || 'CTV-NHAT01';
    const baseUrl = window.location.href.split('#')[0];
    const inviteLink = `${baseUrl}#trang-chu?ref=${encodeURIComponent(effectiveCode)}`;
    const rate = Number(matchedMem?.commissionRate || mCfg.defaultCommissionRate || 25);
    const myInvitedUsers = members.filter((m) => (m.referredBy || '').toUpperCase() === effectiveCode);
    const myComms = commissions.filter((c) => (c.referralCode || '').toUpperCase() === effectiveCode);
    const totalPending = myComms.filter((c) => c.status !== 'Đã chi trả').reduce((a, c) => a + Number(c.commissionAmount || 0), 0);
    const totalPaid = myComms.filter((c) => c.status === 'Đã chi trả').reduce((a, c) => a + Number(c.commissionAmount || 0), 0);
    const samplePost = `Giới thiệu hệ sinh thái AI MASTER 360 dành cho giáo viên & cán bộ văn phòng: 42 Trò chơi lớp học ngoại tuyến, 22 Tiện ích, Soạn văn bản A4 chuẩn NĐ 30 xuất DOCX & Trợ lý AI! Trải nghiệm miễn phí ngay tại: ${inviteLink} (Mã mời: ${effectiveCode})`;

    container.innerHTML = `
      <div class="container">
        <section class="page-banner" style="background:linear-gradient(135deg,#9A3412 0%,#EA580C 55%,#F59E0B 100%);">
          <div>
            <div class="hero-pill" style="margin-bottom:8px;">${iconSvg('share', 15)} Bảng điều khiển riêng của Cộng tác viên · Tách biệt với Quản trị Admin</div>
            <h1>CỔNG CỘNG TÁC VIÊN – ${escapeHtml(user.name)}</h1>
            <p>Quản lý mã mời cá nhân, liên kết chia sẻ, mã QR giới thiệu và theo dõi đối soát hoa hồng minh bạch.</p>
          </div>
          <div class="flex flex-wrap gap-2">
            <span class="badge badge-featured" style="font-size:16px;padding:8px 14px;">Mã mời: ${escapeHtml(effectiveCode)} (${rate}%)</span>
            <a href="#trang-chu" class="btn btn-secondary btn-sm">${iconSvg('home', 15)} Về giao diện Người dùng</a>
          </div>
        </section>

        <!-- 4 KPI CTV -->
        <div class="grid-4 mb-3">
          <div class="card-soft text-center"><div style="font-size:30px;font-weight:700;color:var(--orange-700);">${myInvitedUsers.length}</div><div>Người dùng đã mời</div></div>
          <div class="card-soft text-center"><div style="font-size:30px;font-weight:700;color:var(--info);">${myComms.length}</div><div>Đơn nâng cấp thành công</div></div>
          <div class="card-soft text-center"><div style="font-size:26px;font-weight:700;color:var(--warning);">${formatCurrency(totalPending)}</div><div>Hoa hồng chờ chi trả</div></div>
          <div class="card-soft text-center"><div style="font-size:26px;font-weight:700;color:var(--success);">${formatCurrency(totalPaid)}</div><div>Hoa hồng đã nhận</div></div>
        </div>

        <div class="grid-2 mb-3" style="align-items:start;">
          <!-- MÃ MỜI, LINK & QR -->
          <div class="card">
            <h3 style="color:var(--orange-700);">${iconSvg('share', 18)} Bộ công cụ chia sẻ Mã mời của bạn</h3>
            <div class="flex flex-wrap gap-3 items-center mb-3">
              <div style="padding:8px;background:#FFFFFF;border:2px solid var(--orange-400);border-radius:14px;">
                ${renderQRSvg(inviteLink, '#C2410C', '#FFFFFF', 148)}
              </div>
              <div style="flex:1;min-width:220px;">
                <div class="mb-1"><strong>Mã mời định danh:</strong> <code style="font-size:20px;font-weight:700;color:#C2410C;padding:3px 10px;background:#FFF7ED;border:1.5px solid var(--orange-400);border-radius:8px;">${escapeHtml(effectiveCode)}</code></div>
                <div class="mb-2" style="font-size:14.5px;word-break:break-all;"><strong>Link mời trực tiếp:</strong><br/><code>${escapeHtml(inviteLink)}</code></div>
                <div class="flex flex-wrap gap-2">
                  <button type="button" class="btn btn-primary btn-sm" id="ctvp-copy-link">${iconSvg('copy', 14)} Sao chép Link mời</button>
                  <button type="button" class="btn btn-gold btn-sm" id="ctvp-copy-code">Sao chép Mã</button>
                </div>
              </div>
            </div>
            <div class="form-group" style="margin-bottom:0;">
              <label class="form-label">Mẫu tin nhắn / bài đăng Facebook &amp; Zalo (đã gắn sẵn link mời của bạn):</label>
              <textarea id="ctvp-sample-post" class="form-textarea" style="min-height:84px;" readonly>${escapeHtml(samplePost)}</textarea>
              <button type="button" class="btn btn-secondary btn-sm mt-1" id="ctvp-copy-post">${iconSvg('copy', 14)} Sao chép bài đăng mẫu</button>
            </div>
          </div>

          <!-- KHÁCH HÀNG ĐÃ GIỚI THIỆU -->
          <div class="card">
            <h3 style="color:var(--orange-700);">${iconSvg('user', 18)} Người dùng đăng ký qua mã ${escapeHtml(effectiveCode)} (${myInvitedUsers.length})</h3>
            ${myInvitedUsers.length ? `
              <div class="table-wrap">
                <table class="data-table">
                  <thead><tr><th>Họ tên</th><th>Gói hiện tại</th><th>Ngày tham gia</th></tr></thead>
                  <tbody>
                    ${myInvitedUsers.map((u) => `
                      <tr>
                        <td><strong>${escapeHtml(u.name)}</strong></td>
                        <td><span class="badge ${u.planType === 'lifetime' || u.planType === 'yearly' ? 'badge-free' : 'badge-featured'}">${escapeHtml(u.planType === 'lifetime' ? 'Vĩnh viễn' : u.planType === 'yearly' ? 'Theo Năm' : 'Trải nghiệm')}</span></td>
                        <td>${escapeHtml(u.joinedAt || '—')}</td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            ` : '<p class="text-muted">Chưa có người dùng mới nào đăng ký qua mã của bạn. Hãy chia sẻ Link mời hoặc Mã QR sang nhóm giáo viên / đồng nghiệp!</p>'}
          </div>
        </div>

        <!-- LỊCH SỬ HOA HỒNG -->
        <div class="card">
          <h3 style="color:var(--orange-700);">${iconSvg('award', 18)} Lịch sử Hoa hồng &amp; Đối soát (${myComms.length} đơn)</h3>
          ${myComms.length ? `
            <div class="table-wrap">
              <table class="data-table">
                <thead><tr><th>Mã đơn</th><th>Khách hàng</th><th>Giá trị đơn</th><th>Hoa hồng (${rate}%)</th><th>Trạng thái</th><th>Thời gian</th></tr></thead>
                <tbody>
                  ${myComms.map((c) => `
                    <tr>
                      <td><strong>${escapeHtml(c.orderId)}</strong></td>
                      <td>${escapeHtml(c.customerName)}</td>
                      <td>${formatCurrency(c.orderTotal)}</td>
                      <td><strong style="color:var(--orange-700);">${formatCurrency(c.commissionAmount)}</strong></td>
                      <td><span class="badge ${c.status === 'Đã chi trả' ? 'badge-free' : 'badge-featured'}">${escapeHtml(c.status)}</span></td>
                      <td>${escapeHtml(c.createdAt)}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          ` : '<p class="text-muted">Chưa phát sinh giao dịch hoa hồng. Khi người dùng nhập mã mời của bạn và hoàn tất nâng cấp Gói Theo Năm / Vĩnh viễn, hoa hồng sẽ hiển thị tự động tại đây.</p>'}
        </div>
      </div>
    `;

    container.querySelector('#ctvp-copy-link')?.addEventListener('click', () => copyToClipboard(inviteLink, 'Đã sao chép Link mời Cộng tác viên!'));
    container.querySelector('#ctvp-copy-code')?.addEventListener('click', () => copyToClipboard(effectiveCode, `Đã sao chép Mã mời ${effectiveCode}!`));
    container.querySelector('#ctvp-copy-post')?.addEventListener('click', () => copyToClipboard(samplePost, 'Đã sao chép bài đăng mẫu kèm link mời!'));
  }

  render();
}
