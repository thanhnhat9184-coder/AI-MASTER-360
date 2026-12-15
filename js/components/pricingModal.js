/**
 * AI MASTER 360 - Bảng giá Gói Trải nghiệm · Theo Năm · Vĩnh viễn & Đặt mua minh bạch
 * - Người dùng được trải nghiệm miễn phí số lượt do chủ web cấu hình (mặc định 5 lượt).
 * - Khi hết lượt trải nghiệm hoặc chủ động nâng cấp: chọn Gói Theo Năm (365 ngày) hoặc Gói Vĩnh viễn (Trọn đời).
 * - Tạo mã đơn định danh AM360-YR-XXXXXX / AM360-LT-XXXXXX tương thích VietQR & Webhook Supabase.
 * - Minh bạch tuyệt đối: chỉ ghi nhận đơn ở trạng thái "Chờ đối soát thanh toán", KHÔNG tự xác nhận đã thanh toán ở trình duyệt.
 */
import { store } from '../store.js';
import { escapeHtml, formatCurrency, openModal, showToast, copyToClipboard } from '../utils/ui.js';
import { iconSvg } from '../utils/icons.js';
import { renderQRSvg } from '../utils/qr.js';
import { adminNotifyService } from '../services/notifyService.js';

export function renderPricingCardsHtml(mCfg, status) {
  const yearlyBenefits = mCfg.yearlyBenefits || [];
  const lifetimeBenefits = mCfg.lifetimeBenefits || [];

  return `
    <div class="grid-3" style="align-items:stretch;">
      <!-- GÓI 1: TRẢI NGHIỆM MIỄN PHÍ -->
      <div class="card-soft" style="display:flex;flex-direction:column;justify-content:space-between;background:#FFFFFF;border:1.5px solid var(--border-soft);">
        <div>
          <span class="badge badge-free mb-1">Dùng thử ngay</span>
          <h3 style="color:var(--orange-700);margin:6px 0;">Gói Trải nghiệm</h3>
          <div style="font-size:30px;font-weight:700;color:#292524;margin:8px 0;">0 đ</div>
          <div class="text-muted mb-2" style="font-size:15px;">Miễn phí ${mCfg.trialLimit || 5} lượt mở công cụ · Xem mẫu 100%</div>
          <ul style="padding-left:18px;font-size:15.5px;line-height:1.65;margin:0 0 14px;">
            <li>Xem trước mẫu thực tế mọi công cụ không giới hạn</li>
            <li>Dùng thử ${mCfg.trialLimit || 5} lượt khởi chạy công cụ thực tế</li>
            <li>Chơi thử khu vực 30 giây ngay trên Trang chủ</li>
            <li>Không yêu cầu thẻ tín dụng hay đăng ký trước</li>
          </ul>
        </div>
        <div class="badge ${status.remaining > 0 ? 'badge-free' : 'badge-paid'}" style="justify-content:center;padding:8px;">
          ${status.tier === 'trial' ? (status.remaining > 0 ? `Đang dùng · Còn ${status.remaining}/${status.limit} lượt` : `Đã dùng hết ${status.limit}/${status.limit} lượt`) : 'Gói khởi đầu miễn phí'}
        </div>
      </div>

      <!-- GÓI 2: THEO NĂM -->
      <div class="card" style="display:flex;flex-direction:column;justify-content:space-between;border:2.5px solid var(--orange-500);background:linear-gradient(180deg,#FFFFFF 0%,#FFF7ED 100%);">
        <div>
          <span class="badge badge-featured mb-1">Phổ biến · 12 Tháng</span>
          <h3 style="color:var(--orange-700);margin:6px 0;">Gói Theo Năm</h3>
          <div style="margin:8px 0;">
            <strong style="font-size:30px;color:var(--orange-700);">${formatCurrency(mCfg.yearlyPrice || 299000)}</strong>
            <span class="text-muted">/ năm</span>
            ${Number(mCfg.yearlyOriginalPrice || 0) > Number(mCfg.yearlyPrice || 0) ? `<div style="text-decoration:line-through;color:var(--text-muted);font-size:15px;">Giá gốc: ${formatCurrency(mCfg.yearlyOriginalPrice)}</div>` : ''}
          </div>
          <ul style="padding-left:18px;font-size:15.5px;line-height:1.65;margin:0 0 14px;">
            ${yearlyBenefits.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}
          </ul>
        </div>
        <button type="button" class="btn btn-primary w-full choose-plan-btn" data-plan="yearly">
          ${iconSvg('star', 16)} Đăng ký Gói Theo Năm
        </button>
      </div>

      <!-- GÓI 3: VĨNH VIỄN -->
      <div class="card" style="display:flex;flex-direction:column;justify-content:space-between;border:2.5px solid #F59E0B;background:linear-gradient(180deg,#FFFBEB 0%,#FFF7ED 100%);box-shadow:0 10px 24px rgba(245,158,11,0.18);">
        <div>
          <span class="badge badge-pro mb-1">Tiết kiệm nhất · Trọn đời</span>
          <h3 style="color:#B45309;margin:6px 0;">Gói Vĩnh viễn</h3>
          <div style="margin:8px 0;">
            <strong style="font-size:30px;color:#C2410C;">${formatCurrency(mCfg.lifetimePrice || 699000)}</strong>
            <span class="text-muted">/ trọn đời</span>
            ${Number(mCfg.lifetimeOriginalPrice || 0) > Number(mCfg.lifetimePrice || 0) ? `<div style="text-decoration:line-through;color:var(--text-muted);font-size:15px;">Giá gốc: ${formatCurrency(mCfg.lifetimeOriginalPrice)}</div>` : ''}
          </div>
          <ul style="padding-left:18px;font-size:15.5px;line-height:1.65;margin:0 0 14px;">
            ${lifetimeBenefits.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}
          </ul>
        </div>
        <button type="button" class="btn btn-gold w-full choose-plan-btn" data-plan="lifetime">
          ${iconSvg('award', 16)} Đăng ký Gói Vĩnh viễn
        </button>
      </div>
    </div>
  `;
}

export function openUpgradeModal(reasonText = '', preselectPlan = null) {
  const state = store.getState();
  const mCfg = state.siteConfig.membershipConfig || {};
  const payCfg = state.siteConfig.paymentConfig || {};
  const contacts = state.siteConfig.contacts || {};
  const status = store.getMembershipStatus();
  let selectedPlan = preselectPlan; // null | 'yearly' | 'lifetime'

  openModal({
    title: 'Nâng cấp AI MASTER 360 – Gói Theo Năm & Vĩnh viễn',
    size: 'xl',
    bodyHtml: `<div id="upgrade-modal-body"></div>`,
    onMount: (root, close) => {
      const wrap = root.querySelector('#upgrade-modal-body');

      function draw() {
        if (!selectedPlan) {
          wrap.innerHTML = `
            <div class="notice ${status.remaining <= 0 && !status.isUnlimited ? 'notice-warning' : 'notice-info'} mb-3">
              <strong>${escapeHtml(reasonText || `Trạng thái hiện tại: ${status.label}`)}</strong><br/>
              Bạn luôn có thể <strong>Xem mẫu miễn phí</strong>. Để sử dụng không giới hạn toàn bộ kho công cụ, trò chơi, văn bản A4 xuất DOCX và đồng bộ đa thiết bị, vui lòng chọn <strong>Gói Theo Năm</strong> hoặc <strong>Gói Vĩnh viễn</strong> bên dưới.
            </div>
            ${renderPricingCardsHtml(mCfg, status)}
            <div class="flex justify-between items-center flex-wrap gap-2 mt-3" style="font-size:15px;">
              <span class="text-muted">Đã có tài khoản thành viên? <a href="#tai-khoan" style="font-weight:700;text-decoration:underline;" onclick="document.getElementById('modal-root').innerHTML=''">Đăng nhập tại đây</a></span>
              <div class="flex gap-2">
                ${contacts.facebook ? `<a href="${escapeHtml(contacts.facebook)}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">Hỗ trợ qua Facebook</a>` : ''}
                <a href="#cua-hang" class="btn btn-ghost btn-sm" onclick="document.getElementById('modal-root').innerHTML=''">Xem đầy đủ tại Cửa hàng</a>
              </div>
            </div>
          `;
          wrap.querySelectorAll('.choose-plan-btn').forEach((b) => {
            b.addEventListener('click', () => {
              selectedPlan = b.dataset.plan;
              draw();
            });
          });
          return;
        }

        // Step 2: Checkout form for selected plan ('yearly' | 'lifetime')
        const isLifetime = selectedPlan === 'lifetime';
        const planTitle = isLifetime ? 'Gói Thành viên Vĩnh viễn (Trọn đời)' : `Gói Thành viên Theo Năm (${mCfg.yearlyDays || 365} ngày)`;
        const price = Number(isLifetime ? (mCfg.lifetimePrice || 699000) : (mCfg.yearlyPrice || 299000));
        const orderCode = (isLifetime ? 'AM360-LT-' : 'AM360-YR-') + Date.now().toString().slice(-6);
        const bankCode = (payCfg.bankCode || '').trim().toUpperCase();
        const accNum = (payCfg.accountNumber || '').trim();
        const accHolder = (payCfg.accountHolder || '').trim();
        const vietQrUrl = bankCode && accNum
          ? `https://img.vietqr.io/image/${encodeURIComponent(bankCode)}-${encodeURIComponent(accNum)}-compact2.png?amount=${encodeURIComponent(price)}&addInfo=${encodeURIComponent(orderCode)}&accountName=${encodeURIComponent(accHolder)}`
          : '';

        wrap.innerHTML = `
          <div class="flex justify-between items-center flex-wrap gap-2 mb-3">
            <button type="button" class="btn btn-secondary btn-sm" id="upg-back-plans">⬅ Quay lại chọn gói</button>
            <span class="badge badge-featured" style="font-size:15.5px;padding:6px 12px;">${escapeHtml(planTitle)} · ${formatCurrency(price)}</span>
          </div>

          <div class="grid-2" style="align-items:start;">
            <!-- Payment Info (VietQR + Zalo QR Thanh Nhất) -->
            <div class="card-soft">
              <h3 style="color:var(--orange-700);margin-bottom:8px;">1. Thanh toán &amp; Đối soát minh bạch</h3>
              ${payCfg.enabled && accNum ? `
                <div class="text-center mb-2" id="upg-qr-slot">
                  ${vietQrUrl
                    ? `<img src="${escapeHtml(vietQrUrl)}" alt="Mã VietQR nâng cấp" id="upg-vietqr-img" style="width:190px;height:auto;border-radius:12px;border:1.5px solid var(--border-orange);background:#FFF;" />`
                    : renderQRSvg(`${payCfg.bankName}|${accNum}|${price}|${orderCode}`, '#1F1610', '#FFFFFF', 160)}
                </div>
                <div style="font-size:15.5px;line-height:1.65;">
                  <div>Ngân hàng: <strong>${escapeHtml(payCfg.bankName || bankCode)}</strong></div>
                  <div>Số tài khoản: <strong>${escapeHtml(accNum)}</strong></div>
                  <div>Chủ tài khoản: <strong>${escapeHtml(accHolder)}</strong></div>
                  <div>Số tiền: <strong style="color:var(--orange-700);">${formatCurrency(price)}</strong></div>
                  <div>Nội dung CK: <code style="font-weight:700;background:#FFF7ED;padding:2px 8px;border-radius:6px;border:1px solid var(--orange-400);">${escapeHtml(orderCode)}</code>
                    <button type="button" class="btn btn-ghost btn-sm" id="upg-copy-code">Sao chép</button>
                  </div>
                </div>
              ` : `
                <div class="notice notice-info mb-2">
                  Chủ website chưa bật số tài khoản VietQR tự động. Bạn vui lòng điền đơn bên phải rồi quét <strong>Danh thiếp QR Zalo (Thanh Nhất)</strong> bên dưới hoặc nhắn Facebook để được hướng dẫn kích hoạt nhanh!
                </div>
              `}

              ${contacts.zaloQrUrl ? `
                <div style="margin-top:12px;display:flex;align-items:center;gap:12px;background:#FFFFFF;border:1.5px solid var(--border-orange);border-radius:12px;padding:10px;">
                  <img src="${escapeHtml(contacts.zaloQrUrl)}" alt="Danh thiếp Zalo Thanh Nhất" style="width:92px;height:auto;border-radius:8px;" />
                  <div style="font-size:14.5px;line-height:1.5;">
                    <strong style="color:var(--orange-700);">Hỗ trợ kích hoạt qua Zalo</strong><br/>
                    ${escapeHtml(contacts.zalo || 'Thanh Nhất')}<br/>
                    Gửi mã đơn <code>${escapeHtml(orderCode)}</code> để được kích hoạt ngay.
                  </div>
                </div>
              ` : ''}
            </div>

            <!-- Order Submission Form -->
            <form id="upg-order-form" class="card">
              <h3 style="color:var(--orange-700);margin-bottom:8px;">2. Xác nhận thông tin đăng ký gói</h3>
              <div class="form-group">
                <label class="form-label">Họ và tên người dùng</label>
                <input type="text" id="upg-name" class="form-control" value="${escapeHtml(state.user?.signedIn ? state.user.name : '')}" placeholder="Ví dụ: Cô Nguyễn Lan Anh" required />
              </div>
              <div class="form-group">
                <label class="form-label">Email tài khoản (dùng để kích hoạt gói)</label>
                <input type="email" id="upg-email" class="form-control" value="${escapeHtml(state.user?.email || '')}" placeholder="giaovien@truong.edu.vn" required />
              </div>
              <div class="form-group">
                <label class="form-label">Số điện thoại / Zalo liên hệ</label>
                <input type="text" id="upg-phone" class="form-control" placeholder="09xx..." required />
              </div>
              <div class="form-group">
                <label class="form-label">Mã mời Cộng tác viên (nếu có – tự điền từ link giới thiệu)</label>
                <input type="text" id="upg-ref" class="form-control" value="${escapeHtml(state.activeReferralCode || state.user?.referredBy || '')}" placeholder="Ví dụ: CTV-NHAT01 (bỏ trống nếu không có)" style="text-transform:uppercase;" />
              </div>
              <div class="notice notice-warning mb-2" style="font-size:14.5px;">
                <strong>Cam kết minh bạch:</strong> Đơn đăng ký được lưu ở trạng thái <strong>"Chờ đối soát thanh toán"</strong>. Gói <strong>${isLifetime ? 'Vĩnh viễn' : 'Theo Năm (365 ngày)'}</strong> sẽ được kích hoạt ngay sau khi đối soát ngân hàng hoặc Webhook xác nhận.
              </div>
              <button type="submit" class="btn btn-primary w-full">Gửi yêu cầu đăng ký ${isLifetime ? 'Gói Vĩnh viễn' : 'Gói Theo Năm'} (${formatCurrency(price)})</button>
            </form>
          </div>
        `;

        wrap.querySelector('#upg-back-plans')?.addEventListener('click', () => { selectedPlan = null; draw(); });
        wrap.querySelector('#upg-copy-code')?.addEventListener('click', () => copyToClipboard(orderCode, `Đã sao chép mã chuyển khoản ${orderCode}!`));
        wrap.querySelector('#upg-vietqr-img')?.addEventListener('error', () => {
          const slot = wrap.querySelector('#upg-qr-slot');
          if (slot) slot.innerHTML = renderQRSvg(`${payCfg.bankName}|${accNum}|${price}|${orderCode}`, '#1F1610', '#FFFFFF', 160);
        });
        wrap.querySelector('#upg-order-form')?.addEventListener('submit', (e) => {
          e.preventDefault();
          const customerName = wrap.querySelector('#upg-name').value.trim();
          const email = wrap.querySelector('#upg-email').value.trim();
          const phone = wrap.querySelector('#upg-phone').value.trim();
          const refCode = (wrap.querySelector('#upg-ref')?.value || '').trim().toUpperCase();
          const newOrder = {
            id: orderCode,
            orderCode,
            planType: selectedPlan,
            referralCode: refCode,
            customerName,
            email,
            contact: `${phone} · ${email}`,
            items: [{ id: `plan-${selectedPlan}`, name: planTitle, salePrice: price, qty: 1 }],
            total: price,
            status: payCfg.webhookActive ? 'Chờ Webhook ngân hàng xác nhận' : 'Chờ đối soát thanh toán',
            createdAt: new Date().toLocaleString('vi-VN')
          };
          store.update((s) => {
            if (refCode) s.activeReferralCode = refCode;
            s.orders.unshift(newOrder);
          });
          adminNotifyService.notifyNewOrder(newOrder);
          close();
          showToast(`Đã ghi nhận đơn ${orderCode} (${planTitle}) ở trạng thái "Chờ đối soát thanh toán"!`, 'success', 5500);
        });
      }

      draw();
    }
  });
}
