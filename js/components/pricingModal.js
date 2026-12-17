/**
 * AI MASTER 360 - Bảng giá Gói Trải nghiệm · Theo Năm · Vĩnh viễn & Thanh toán VietQR BIDV minh bạch
 * - Người dùng được trải nghiệm miễn phí số lượt do chủ web cấu hình (mặc định 5 lượt).
 * - Khi hết lượt trải nghiệm hoặc chủ động mua phần mềm: chọn Gói Theo Năm (365 ngày) hoặc Gói Vĩnh viễn (Trọn đời).
 * - Tích hợp sẵn Số tài khoản & Mã VietQR BIDV (LUC THI NHAT – 3450248876) kèm chuyển đổi Ảnh QR gốc / VietQR tự điền số tiền.
 * - Quản trị viên (Admin) được quyền cập nhật trực tiếp giá dịch vụ, giá gói và thông tin STK/QR ngay trên website (đồng bộ Supabase toàn hệ thống).
 * - Minh bạch tuyệt đối: chỉ ghi nhận đơn ở trạng thái "Chờ đối soát thanh toán", KHÔNG tự xác nhận đã thanh toán ở trình duyệt.
 */
import { store } from '../store.js';
import { escapeHtml, formatCurrency, openModal, showToast, copyToClipboard } from '../utils/ui.js';
import { iconSvg } from '../utils/icons.js';
import { renderQRSvg } from '../utils/qr.js';
import { adminNotifyService } from '../services/notifyService.js';
import { isAppLinkAdmin } from './domainAppHub.js';
import { supabaseService } from '../services/supabaseClient.js';

/**
 * Shared Bank VietQR Payment Block (used in Upgrade Modal & Shop Cart Checkout)
 */
export function renderBankQrBlockHtml({ payCfg, amount, orderCode, prefix = 'payqr' }) {
  const bankCode = (payCfg?.bankCode || 'BIDV').trim().toUpperCase();
  const accNum = (payCfg?.accountNumber || '').trim();
  const accHolder = (payCfg?.accountHolder || '').trim();
  const bankName = (payCfg?.bankName || bankCode).trim();
  const staticQrUrl = (payCfg?.qrImageUrl || (accNum === '3450248876' ? './assets/images/bidv-vietqr.jpg' : '')).trim();
  const numAmount = Math.max(0, Number(amount || 0));
  const vietQrUrl = bankCode && accNum && numAmount > 0
    ? `https://img.vietqr.io/image/${encodeURIComponent(bankCode)}-${encodeURIComponent(accNum)}-compact2.png?amount=${encodeURIComponent(numAmount)}&addInfo=${encodeURIComponent(orderCode)}&accountName=${encodeURIComponent(accHolder)}`
    : '';
  const initialImg = vietQrUrl || staticQrUrl;

  if (!payCfg?.enabled || !accNum) {
    return `
      <div class="notice notice-info mb-2">
        Vui lòng điền thông tin đăng ký bên cạnh hoặc quét <strong>Danh thiếp QR Zalo</strong> để nhận hướng dẫn chuyển khoản và kích hoạt nhanh!
      </div>
    `;
  }

  return `
    <div style="background:#FFFFFF;border:1.5px solid var(--border-orange);border-radius:14px;padding:12px;">
      <div class="text-center mb-2" id="${prefix}-qr-slot">
        ${initialImg
          ? `<img src="${escapeHtml(initialImg)}" data-vietqr="${escapeHtml(vietQrUrl)}" data-staticqr="${escapeHtml(staticQrUrl)}" data-mode="${vietQrUrl ? 'vietqr' : 'static'}" alt="Mã QR chuyển khoản ${escapeHtml(bankName)}" id="${prefix}-qr-img" style="width:215px;max-width:100%;height:auto;border-radius:12px;border:1.5px solid var(--border-orange);background:#FFFFFF;box-shadow:0 4px 12px rgba(234,88,12,0.1);" />`
          : renderQRSvg(`${bankName}|${accNum}|${numAmount}|${orderCode}`, '#1F1610', '#FFFFFF', 170)}
      </div>

      ${vietQrUrl && staticQrUrl ? `
        <div class="flex justify-center flex-wrap gap-2 mb-2">
          <button type="button" class="btn btn-primary btn-sm" id="${prefix}-mode-vietqr" style="font-size:13px;padding:4px 10px;">⚡ VietQR tự điền số tiền</button>
          <button type="button" class="btn btn-secondary btn-sm" id="${prefix}-mode-static" style="font-size:13px;padding:4px 10px;">📷 Ảnh QR gốc ${escapeHtml(bankCode)}</button>
        </div>
      ` : ''}

      <div style="font-size:15.5px;line-height:1.75;background:#FFF7ED;border:1px solid #FED7AA;border-radius:10px;padding:10px 12px;">
        <div>Ngân hàng: <strong style="color:#9A3412;">${escapeHtml(bankName)}</strong></div>
        <div class="flex items-center flex-wrap gap-2">
          <span>Số tài khoản: <strong style="font-size:17px;color:#C2410C;letter-spacing:0.5px;">${escapeHtml(accNum)}</strong></span>
          <button type="button" class="btn btn-ghost btn-sm" id="${prefix}-copy-acc" style="padding:2px 8px;font-size:13px;">📋 Sao chép STK</button>
        </div>
        <div>Chủ tài khoản: <strong style="text-transform:uppercase;">${escapeHtml(accHolder)}</strong></div>
        <div class="flex items-center flex-wrap gap-2">
          <span>Số tiền: <strong style="color:var(--orange-700);font-size:17px;">${numAmount > 0 ? formatCurrency(numAmount) : 'Theo báo giá Admin'}</strong></span>
          ${numAmount > 0 ? `<button type="button" class="btn btn-ghost btn-sm" id="${prefix}-copy-amt" style="padding:2px 8px;font-size:13px;">📋 Sao chép tiền</button>` : ''}
        </div>
        <div class="flex items-center flex-wrap gap-2 mt-1">
          <span>Nội dung CK: <code style="font-weight:700;background:#FFFFFF;padding:2px 8px;border-radius:6px;border:1.5px solid var(--orange-400);color:#9A3412;">${escapeHtml(orderCode)}</code></span>
          <button type="button" class="btn btn-gold btn-sm" id="${prefix}-copy-code" style="padding:2px 9px;font-size:13px;">📋 Sao chép mã</button>
        </div>
      </div>
    </div>
  `;
}

export function bindBankQrBlock(root, { payCfg, amount, orderCode, prefix = 'payqr' }) {
  const accNum = (payCfg?.accountNumber || '').trim();
  const bankName = (payCfg?.bankName || payCfg?.bankCode || 'BIDV').trim();
  const staticQrUrl = (payCfg?.qrImageUrl || (accNum === '3450248876' ? './assets/images/bidv-vietqr.jpg' : '')).trim();
  const numAmount = Math.max(0, Number(amount || 0));

  root.querySelector(`#${prefix}-copy-acc`)?.addEventListener('click', () => copyToClipboard(accNum, `Đã sao chép số tài khoản ${accNum}!`));
  root.querySelector(`#${prefix}-copy-amt`)?.addEventListener('click', () => copyToClipboard(String(numAmount), `Đã sao chép số tiền ${formatCurrency(numAmount)}!`));
  root.querySelector(`#${prefix}-copy-code`)?.addEventListener('click', () => copyToClipboard(orderCode, `Đã sao chép nội dung chuyển khoản ${orderCode}!`));

  const img = root.querySelector(`#${prefix}-qr-img`);
  const btnViet = root.querySelector(`#${prefix}-mode-vietqr`);
  const btnStatic = root.querySelector(`#${prefix}-mode-static`);

  if (img) {
    img.addEventListener('error', () => {
      if (img.dataset.mode === 'vietqr' && staticQrUrl && img.src !== staticQrUrl) {
        img.dataset.mode = 'static';
        img.src = staticQrUrl;
        btnViet?.classList.replace('btn-primary', 'btn-secondary');
        btnStatic?.classList.replace('btn-secondary', 'btn-primary');
        return;
      }
      const slot = root.querySelector(`#${prefix}-qr-slot`);
      if (slot) slot.innerHTML = renderQRSvg(`${bankName}|${accNum}|${numAmount}|${orderCode}`, '#1F1610', '#FFFFFF', 170);
    });
  }

  btnViet?.addEventListener('click', () => {
    if (!img || !img.dataset.vietqr) return;
    img.dataset.mode = 'vietqr';
    img.src = img.dataset.vietqr;
    btnViet.classList.add('btn-primary');
    btnViet.classList.remove('btn-secondary');
    btnStatic?.classList.add('btn-secondary');
    btnStatic?.classList.remove('btn-primary');
  });

  btnStatic?.addEventListener('click', () => {
    if (!img || !img.dataset.staticqr) return;
    img.dataset.mode = 'static';
    img.src = img.dataset.staticqr;
    btnStatic.classList.add('btn-primary');
    btnStatic.classList.remove('btn-secondary');
    btnViet?.classList.add('btn-secondary');
    btnViet?.classList.remove('btn-primary');
  });
}

/**
 * Admin-only modal to update Membership Prices, Trial Limits, Benefits & Bank QR directly on the website
 * Syncs immediately to Supabase site_settings so every visitor sees the updated prices & QR.
 */
export function openAdminPricingConfigModal(onSaved = null) {
  if (!isAppLinkAdmin()) {
    showToast('Chỉ Quản trị viên (Admin) mới có quyền cập nhật bảng giá & tài khoản thanh toán!', 'error');
    return;
  }
  const state = store.getState();
  const mCfg = state.siteConfig.membershipConfig || {};
  const pay = state.siteConfig.paymentConfig || {};

  openModal({
    title: '💰 Cập nhật Bảng giá Gói dịch vụ & Tài khoản QR (Admin)',
    size: 'xl',
    bodyHtml: `
      <form id="admin-pricing-qr-form">
        <div class="notice notice-info mb-3" style="font-size:14.5px;">
          <strong>Đồng bộ toàn hệ thống:</strong> Mọi mức giá gói cước và thông tin chuyển khoản VietQR lưu tại đây sẽ tự động cập nhật ngay lập tức trên Trang Cửa hàng, Hộp thoại Nâng cấp và đồng bộ lên Supabase cho tất cả người dùng.
        </div>

        <div class="card-soft mb-3">
          <h3 style="color:var(--orange-700);margin:0 0 10px;">1. Giá Gói Trải nghiệm · Theo Năm · Vĩnh viễn</h3>
          <label class="flex items-center gap-2 mb-2" style="font-weight:700;">
            <input type="checkbox" id="apq-en" ${mCfg.enabled !== false ? 'checked' : ''} style="width:18px;height:18px;" />
            Bật chế độ giới hạn lượt dùng thử miễn phí trước khi mời nâng cấp
          </label>
          <div class="grid-3">
            <div class="form-group">
              <label class="form-label">Số lượt trải nghiệm miễn phí</label>
              <input type="number" id="apq-limit" class="form-control" min="1" max="100" value="${Number(mCfg.trialLimit || 5)}" required />
            </div>
            <div class="form-group">
              <label class="form-label">Giá Gói Theo Năm (VNĐ / năm) *</label>
              <input type="number" id="apq-yr" class="form-control" min="0" step="1000" value="${Number(mCfg.yearlyPrice ?? 299000)}" required />
            </div>
            <div class="form-group">
              <label class="form-label">Giá Gói Vĩnh viễn (VNĐ / trọn đời) *</label>
              <input type="number" id="apq-lt" class="form-control" min="0" step="1000" value="${Number(mCfg.lifetimePrice ?? 699000)}" required />
            </div>
          </div>
          <div class="grid-2">
            <div class="form-group">
              <label class="form-label">Giá gốc gạch ngang – Gói Năm (0 = ẩn)</label>
              <input type="number" id="apq-yr-orig" class="form-control" min="0" step="1000" value="${Number(mCfg.yearlyOriginalPrice ?? 499000)}" />
            </div>
            <div class="form-group">
              <label class="form-label">Giá gốc gạch ngang – Gói Vĩnh viễn (0 = ẩn)</label>
              <input type="number" id="apq-lt-orig" class="form-control" min="0" step="1000" value="${Number(mCfg.lifetimeOriginalPrice ?? 1290000)}" />
            </div>
          </div>
          <div class="grid-2">
            <div class="form-group" style="margin-bottom:0;">
              <label class="form-label">Quyền lợi Gói Theo Năm (mỗi dòng 1 ý)</label>
              <textarea id="apq-yr-ben" class="form-textarea" style="min-height:92px;">${escapeHtml((mCfg.yearlyBenefits || []).join('\n'))}</textarea>
            </div>
            <div class="form-group" style="margin-bottom:0;">
              <label class="form-label">Quyền lợi Gói Vĩnh viễn (mỗi dòng 1 ý)</label>
              <textarea id="apq-lt-ben" class="form-textarea" style="min-height:92px;">${escapeHtml((mCfg.lifetimeBenefits || []).join('\n'))}</textarea>
            </div>
          </div>
        </div>

        <div class="card-soft mb-3">
          <h3 style="color:var(--orange-700);margin:0 0 10px;">2. Số tài khoản Ngân hàng &amp; Mã QR nhận thanh toán</h3>
          <label class="flex items-center gap-2 mb-2" style="font-weight:700;">
            <input type="checkbox" id="apq-pay-en" ${pay.enabled !== false ? 'checked' : ''} style="width:18px;height:18px;" />
            Hiển thị số tài khoản &amp; mã VietQR chuyển khoản cho khách mua phần mềm
          </label>
          <div class="grid-2">
            <div class="form-group">
              <label class="form-label">Tên ngân hàng</label>
              <input type="text" id="apq-bank" class="form-control" value="${escapeHtml(pay.bankName || 'Ngân hàng TMCP Đầu tư và Phát triển Việt Nam (BIDV)')}" placeholder="VD: Ngân hàng TMCP Đầu tư và Phát triển Việt Nam (BIDV)" />
            </div>
            <div class="form-group">
              <label class="form-label">Mã VietQR (BIDV, MB, VCB, TCB, ACB...)</label>
              <input type="text" id="apq-bcode" class="form-control" value="${escapeHtml(pay.bankCode || 'BIDV')}" placeholder="BIDV" style="text-transform:uppercase;" />
            </div>
          </div>
          <div class="grid-2">
            <div class="form-group">
              <label class="form-label">Số tài khoản nhận tiền *</label>
              <input type="text" id="apq-acc" class="form-control" value="${escapeHtml(pay.accountNumber || '3450248876')}" placeholder="3450248876" />
            </div>
            <div class="form-group">
              <label class="form-label">Chủ tài khoản (không dấu) *</label>
              <input type="text" id="apq-holder" class="form-control" value="${escapeHtml(pay.accountHolder || 'LUC THI NHAT')}" placeholder="LUC THI NHAT" />
            </div>
          </div>
          <div class="grid-2" style="align-items:center;">
            <div class="form-group" style="margin-bottom:0;">
              <label class="form-label">Đường dẫn Ảnh QR ngân hàng hoặc tải ảnh mới</label>
              <input type="text" id="apq-qr-url" class="form-control mb-1" value="${escapeHtml(pay.qrImageUrl || './assets/images/bidv-vietqr.jpg')}" placeholder="./assets/images/bidv-vietqr.jpg" />
              <input type="file" id="apq-qr-file" accept="image/*" class="form-control" style="font-size:13.5px;" />
            </div>
            <div class="text-center">
              <img id="apq-qr-preview" src="${escapeHtml(pay.qrImageUrl || './assets/images/bidv-vietqr.jpg')}" alt="Xem trước mã QR" style="width:120px;height:auto;border-radius:10px;border:1.5px solid var(--border-orange);background:#FFF;" />
            </div>
          </div>
        </div>

        <div class="flex justify-end gap-2">
          <button type="button" class="btn btn-secondary btn-sm" id="apq-cancel">← Quay lại</button>
          <button type="submit" class="btn btn-primary btn-sm" id="apq-submit">💾 Lưu Bảng giá &amp; Đồng bộ toàn hệ thống</button>
        </div>
      </form>
    `,
    onMount: (root, close) => {
      const qrInput = root.querySelector('#apq-qr-url');
      const qrPreview = root.querySelector('#apq-qr-preview');

      root.querySelector('#apq-cancel')?.addEventListener('click', close);
      qrInput?.addEventListener('input', () => {
        if (qrPreview && qrInput.value.trim()) qrPreview.src = qrInput.value.trim();
      });
      root.querySelector('#apq-qr-file')?.addEventListener('change', (ev) => {
        const f = ev.target.files?.[0];
        if (!f) return;
        const reader = new FileReader();
        reader.onload = () => {
          const dataUrl = String(reader.result || '');
          if (qrInput) qrInput.value = dataUrl;
          if (qrPreview) qrPreview.src = dataUrl;
        };
        reader.readAsDataURL(f);
      });

      root.querySelector('#admin-pricing-qr-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = root.querySelector('#apq-submit');
        if (btn) { btn.disabled = true; btn.textContent = '⏳ Đang lưu & đồng bộ...'; }

        const yrBen = (root.querySelector('#apq-yr-ben')?.value || '').split('\n').map((x) => x.trim()).filter(Boolean);
        const ltBen = (root.querySelector('#apq-lt-ben')?.value || '').split('\n').map((x) => x.trim()).filter(Boolean);

        store.update((s) => {
          s.siteConfig.membershipConfig = {
            ...(s.siteConfig.membershipConfig || {}),
            enabled: root.querySelector('#apq-en').checked,
            trialLimit: Math.max(1, Number(root.querySelector('#apq-limit').value) || 5),
            yearlyPrice: Math.max(0, Number(root.querySelector('#apq-yr').value) || 0),
            yearlyOriginalPrice: Math.max(0, Number(root.querySelector('#apq-yr-orig').value) || 0),
            lifetimePrice: Math.max(0, Number(root.querySelector('#apq-lt').value) || 0),
            lifetimeOriginalPrice: Math.max(0, Number(root.querySelector('#apq-lt-orig').value) || 0),
            yearlyBenefits: yrBen.length ? yrBen : (s.siteConfig.membershipConfig?.yearlyBenefits || []),
            lifetimeBenefits: ltBen.length ? ltBen : (s.siteConfig.membershipConfig?.lifetimeBenefits || [])
          };
          s.siteConfig.paymentConfig = {
            ...(s.siteConfig.paymentConfig || {}),
            enabled: root.querySelector('#apq-pay-en').checked,
            bankName: root.querySelector('#apq-bank').value.trim(),
            bankCode: root.querySelector('#apq-bcode').value.trim().toUpperCase(),
            accountNumber: root.querySelector('#apq-acc').value.trim(),
            accountHolder: root.querySelector('#apq-holder').value.trim(),
            qrImageUrl: (root.querySelector('#apq-qr-url')?.value || '').trim()
          };
        });

        let syncedCloud = false;
        try {
          const res = await supabaseService.adminSaveSiteSettings();
          syncedCloud = Boolean(res?.ok);
        } catch {
          syncedCloud = false;
        }

        close();
        showToast(
          syncedCloud
            ? 'Đã lưu Bảng giá & STK/QR mới và đồng bộ lên Supabase cho toàn bộ người dùng!'
            : 'Đã lưu Bảng giá & STK/QR trên máy này (hãy đăng nhập Google Admin để đồng bộ lên máy chủ).',
          syncedCloud ? 'success' : 'info',
          5000
        );
        if (typeof onSaved === 'function') onSaved();
      });
    }
  });
}

export function renderPricingCardsHtml(mCfg, status) {
  const yearlyBenefits = mCfg.yearlyBenefits || [];
  const lifetimeBenefits = mCfg.lifetimeBenefits || [];
  const yearlyPrice = Number(mCfg.yearlyPrice ?? 299000);
  const lifetimePrice = Number(mCfg.lifetimePrice ?? 699000);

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
            <strong style="font-size:30px;color:var(--orange-700);">${yearlyPrice > 0 ? formatCurrency(yearlyPrice) : 'Liên hệ / Cập nhật'}</strong>
            ${yearlyPrice > 0 ? '<span class="text-muted">/ năm</span>' : ''}
            ${Number(mCfg.yearlyOriginalPrice || 0) > yearlyPrice ? `<div style="text-decoration:line-through;color:var(--text-muted);font-size:15px;">Giá gốc: ${formatCurrency(mCfg.yearlyOriginalPrice)}</div>` : ''}
          </div>
          <ul style="padding-left:18px;font-size:15.5px;line-height:1.65;margin:0 0 14px;">
            ${yearlyBenefits.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}
          </ul>
        </div>
        <button type="button" class="btn btn-primary w-full choose-plan-btn" data-plan="yearly">
          ${iconSvg('star', 16)} Đăng ký Gói Theo Năm (VietQR)
        </button>
      </div>

      <!-- GÓI 3: VĨNH VIỄN -->
      <div class="card" style="display:flex;flex-direction:column;justify-content:space-between;border:2.5px solid #F59E0B;background:linear-gradient(180deg,#FFFBEB 0%,#FFF7ED 100%);box-shadow:0 10px 24px rgba(245,158,11,0.18);">
        <div>
          <span class="badge badge-pro mb-1">Tiết kiệm nhất · Trọn đời</span>
          <h3 style="color:#B45309;margin:6px 0;">Gói Vĩnh viễn</h3>
          <div style="margin:8px 0;">
            <strong style="font-size:30px;color:#C2410C;">${lifetimePrice > 0 ? formatCurrency(lifetimePrice) : 'Liên hệ / Cập nhật'}</strong>
            ${lifetimePrice > 0 ? '<span class="text-muted">/ trọn đời</span>' : ''}
            ${Number(mCfg.lifetimeOriginalPrice || 0) > lifetimePrice ? `<div style="text-decoration:line-through;color:var(--text-muted);font-size:15px;">Giá gốc: ${formatCurrency(mCfg.lifetimeOriginalPrice)}</div>` : ''}
          </div>
          <ul style="padding-left:18px;font-size:15.5px;line-height:1.65;margin:0 0 14px;">
            ${lifetimeBenefits.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}
          </ul>
        </div>
        <button type="button" class="btn btn-gold w-full choose-plan-btn" data-plan="lifetime">
          ${iconSvg('award', 16)} Đăng ký Gói Vĩnh viễn (VietQR)
        </button>
      </div>
    </div>
  `;
}

export function openUpgradeModal(reasonText = '', preselectPlan = null) {
  let selectedPlan = preselectPlan; // null | 'yearly' | 'lifetime'

  openModal({
    title: 'Nâng cấp & Mua phần mềm AI MASTER 360 (VietQR BIDV)',
    size: 'xl',
    bodyHtml: `<div id="upgrade-modal-body"></div>`,
    onMount: (root, close) => {
      const wrap = root.querySelector('#upgrade-modal-body');

      function draw() {
        const state = store.getState();
        const mCfg = state.siteConfig.membershipConfig || {};
        const payCfg = state.siteConfig.paymentConfig || {};
        const contacts = state.siteConfig.contacts || {};
        const status = store.getMembershipStatus();
        const admin = isAppLinkAdmin();

        if (!selectedPlan) {
          wrap.innerHTML = `
            <div class="notice ${status.remaining <= 0 && !status.isUnlimited ? 'notice-warning' : 'notice-info'} mb-3 flex justify-between items-center flex-wrap gap-2">
              <div style="flex:1;min-width:240px;">
                <strong>${escapeHtml(reasonText || `Trạng thái hiện tại: ${status.label}`)}</strong><br/>
                Sau khi trải nghiệm miễn phí, bạn có thể chọn <strong>Gói Theo Năm</strong> hoặc <strong>Gói Vĩnh viễn</strong> để mở khóa 100% phần mềm bằng mã <strong>VietQR BIDV</strong> ngay bên dưới.
              </div>
              ${admin ? `<button type="button" class="btn btn-gold btn-sm" id="upg-admin-edit-price">💰 Cập nhật Giá gói &amp; QR (Admin)</button>` : ''}
            </div>
            ${renderPricingCardsHtml(mCfg, status)}
            <div class="flex justify-between items-center flex-wrap gap-2 mt-3" style="font-size:15px;">
              <span class="text-muted">Đã có tài khoản thành viên? <a href="#tai-khoan" style="font-weight:700;text-decoration:underline;" onclick="document.getElementById('modal-root').innerHTML=''">Đăng nhập tại đây</a></span>
              <div class="flex gap-2">
                ${contacts.facebook ? `<a href="${escapeHtml(contacts.facebook)}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">Hỗ trợ qua Facebook</a>` : ''}
                <a href="#cua-hang" class="btn btn-ghost btn-sm" onclick="document.getElementById('modal-root').innerHTML=''">Xem Cửa hàng &amp; Dịch vụ</a>
              </div>
            </div>
          `;
          wrap.querySelector('#upg-admin-edit-price')?.addEventListener('click', () => {
            openAdminPricingConfigModal(() => openUpgradeModal(reasonText, null));
          });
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
        const price = Math.max(0, Number(isLifetime ? (mCfg.lifetimePrice ?? 699000) : (mCfg.yearlyPrice ?? 299000)));
        const orderCode = (isLifetime ? 'AM360-LT-' : 'AM360-YR-') + Date.now().toString().slice(-6);

        wrap.innerHTML = `
          <div class="flex justify-between items-center flex-wrap gap-2 mb-3">
            <button type="button" class="btn btn-secondary btn-sm" id="upg-back-plans">⬅ Quay lại chọn gói</button>
            <div class="flex items-center flex-wrap gap-2">
              <span class="badge badge-featured" style="font-size:15.5px;padding:6px 12px;">${escapeHtml(planTitle)} · ${price > 0 ? formatCurrency(price) : 'Theo báo giá Admin'}</span>
              ${admin ? `<button type="button" class="btn btn-gold btn-sm" id="upg-admin-edit-price2">✏️ Sửa giá / QR (Admin)</button>` : ''}
            </div>
          </div>

          <div class="grid-2" style="align-items:start;">
            <!-- Payment Info (VietQR BIDV + Zalo QR Thanh Nhất) -->
            <div class="card-soft">
              <h3 style="color:var(--orange-700);margin-bottom:8px;">1. Quét mã QR &amp; Chuyển khoản ngân hàng</h3>
              ${renderBankQrBlockHtml({ payCfg, amount: price, orderCode, prefix: 'upg' })}

              ${contacts.zaloQrUrl ? `
                <div style="margin-top:12px;display:flex;align-items:center;gap:12px;background:#FFFFFF;border:1.5px solid var(--border-orange);border-radius:12px;padding:10px;">
                  <img src="${escapeHtml(contacts.zaloQrUrl)}" alt="Danh thiếp Zalo Thanh Nhất" style="width:88px;height:auto;border-radius:8px;" />
                  <div style="font-size:14.5px;line-height:1.5;">
                    <strong style="color:var(--orange-700);">Hỗ trợ kích hoạt nhanh qua Zalo</strong><br/>
                    ${escapeHtml(contacts.zalo || 'Thanh Nhất')}<br/>
                    Gửi ảnh chuyển khoản kèm mã <code>${escapeHtml(orderCode)}</code> để kích hoạt ngay.
                  </div>
                </div>
              ` : ''}
            </div>

            <!-- Order Submission Form -->
            <form id="upg-order-form" class="card">
              <h3 style="color:var(--orange-700);margin-bottom:8px;">2. Xác nhận thông tin mua phần mềm</h3>
              <div class="form-group">
                <label class="form-label">Họ và tên người dùng</label>
                <input type="text" id="upg-name" class="form-control" value="${escapeHtml(state.user?.signedIn ? state.user.name : '')}" placeholder="Ví dụ: Cô Nguyễn Lan Anh" required />
              </div>
              <div class="form-group">
                <label class="form-label">Email tài khoản Google (dùng để kích hoạt gói)</label>
                <input type="email" id="upg-email" class="form-control" value="${escapeHtml(state.user?.email || '')}" placeholder="giaovien@gmail.com" required />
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
                <strong>Cam kết minh bạch:</strong> Đơn đăng ký được lưu ở trạng thái <strong>"Chờ đối soát thanh toán"</strong>. Gói <strong>${isLifetime ? 'Vĩnh viễn' : 'Theo Năm (365 ngày)'}</strong> sẽ được kích hoạt ngay sau khi đối soát tài khoản BIDV <strong>${escapeHtml(payCfg.accountNumber || '3450248876')}</strong>.
              </div>
              <button type="submit" class="btn btn-primary w-full">Gửi yêu cầu kích hoạt ${isLifetime ? 'Gói Vĩnh viễn' : 'Gói Theo Năm'} (${price > 0 ? formatCurrency(price) : 'Liên hệ'})</button>
            </form>
          </div>
        `;

        wrap.querySelector('#upg-back-plans')?.addEventListener('click', () => { selectedPlan = null; draw(); });
        wrap.querySelector('#upg-admin-edit-price2')?.addEventListener('click', () => {
          openAdminPricingConfigModal(() => openUpgradeModal(reasonText, selectedPlan));
        });
        bindBankQrBlock(wrap, { payCfg, amount: price, orderCode, prefix: 'upg' });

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
