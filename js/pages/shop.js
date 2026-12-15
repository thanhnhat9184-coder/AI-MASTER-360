/**
 * AI MASTER 360 - Mảng 9: CỬA HÀNG SẢN PHẨM SỐ & THANH TOÁN VIETQR MINH BẠCH
 * - Hỗ trợ tạo mã QR VietQR chuẩn (kèm nội dung định danh AM360-XXXXXX tương thích Webhook SePay/Casso/PayOS)
 * - Tự động dự phòng QR SVG nội bộ khi ngoại tuyến
 * - TUYỆT ĐỐI không tự động xác nhận "đã thanh toán" từ phía trình duyệt khi chưa có đối soát từ ngân hàng/máy chủ
 */
import { store } from '../store.js';
import { escapeHtml, formatCurrency, openModal, showToast, copyToClipboard } from '../utils/ui.js';
import { renderQRSvg } from '../utils/qr.js';
import { renderPricingCardsHtml, openUpgradeModal } from '../components/pricingModal.js';
import { adminNotifyService } from '../services/notifyService.js';

export function renderShopPage(container) {
  let cat = 'Tất cả';

  function render() {
    const state = store.getState();
    const products = state.products || [];
    const cart = state.cart || [];
    const payCfg = state.siteConfig.paymentConfig || {};
    const cats = ['Tất cả', ...new Set(products.map((p) => p.category))];
    const filtered = cat === 'Tất cả' ? products : products.filter((p) => p.category === cat);
    const total = cart.reduce((sum, item) => sum + Number(item.salePrice || 0) * (item.qty || 1), 0);

    container.innerHTML = `
      <div class="container">
        <section class="page-banner">
          <div>
            <h1>GÓI THÀNH VIÊN &amp; CỬA HÀNG SẢN PHẨM SỐ</h1>
            <p>Trải nghiệm miễn phí trước khi quyết định · Nâng cấp linh hoạt Gói Theo Năm hoặc Gói Vĩnh viễn trọn đời.</p>
          </div>
          <button type="button" class="btn btn-gold" id="open-cart-btn">Giỏ hàng (${cart.reduce((s, x) => s + x.qty, 0)}) · ${formatCurrency(total)}</button>
        </section>

        <!-- BẢNG GIÁ GÓI THÀNH VIÊN: TRẢI NGHIỆM · THEO NĂM · VĨNH VIỄN -->
        <section class="card mb-3" style="border:2px solid var(--orange-500);">
          <div class="flex justify-between items-center flex-wrap gap-2 mb-3">
            <div>
              <h2 style="color:var(--orange-700);margin:0;">Bảng giá Gói Thành viên AI MASTER 360</h2>
              <p class="text-muted" style="margin:4px 0 0;">Dùng thử miễn phí trước — Trả phí theo năm hoặc mua 1 lần dùng vĩnh viễn khi có nhu cầu sử dụng thường xuyên.</p>
            </div>
            <span class="badge badge-featured" style="font-size:15px;padding:6px 12px;">Hiện tại: ${escapeHtml(store.getMembershipStatus().label)}</span>
          </div>
          ${renderPricingCardsHtml(state.siteConfig.membershipConfig || {}, store.getMembershipStatus())}
        </section>

        <div class="filter-bar">
          <strong>Danh mục sản phẩm:</strong>
          ${cats.map((c) => `
            <button type="button" class="btn ${cat === c ? 'btn-primary' : 'btn-secondary'} btn-sm shop-cat-btn" data-cat="${escapeHtml(c)}">${escapeHtml(c)}</button>
          `).join('')}
        </div>

        <div class="grid-3">
          ${filtered.map((sp) => `
            <article class="card card-hover" style="display:flex;flex-direction:column;justify-content:space-between;">
              <div>
                <div style="background:var(--gradient-soft);border-radius:12px;padding:20px;text-align:center;font-size:44px;margin-bottom:10px;border:1.5px solid var(--border-soft);">🎁</div>
                <span class="badge badge-featured">${escapeHtml(sp.category)}</span>
                <h3 style="margin:8px 0 6px;color:var(--orange-700);">${escapeHtml(sp.name)}</h3>
                <p style="font-size:16.5px;color:var(--text-secondary);">${escapeHtml(sp.desc)}</p>
                <p class="text-muted" style="font-size:15.5px;"><strong>Xem trước:</strong> ${escapeHtml(sp.preview || '')}</p>
              </div>
              <div>
                <div class="mb-2">
                  <strong style="font-size:24px;color:var(--orange-700);">${formatCurrency(sp.salePrice)}</strong>
                  ${sp.price > sp.salePrice ? `<span style="text-decoration:line-through;color:var(--text-muted);margin-left:8px;">${formatCurrency(sp.price)}</span>` : ''}
                </div>
                <div class="flex flex-wrap gap-2">
                  <button type="button" class="btn btn-primary btn-sm add-cart-btn" data-pid="${escapeHtml(sp.id)}" style="flex:1;">Thêm vào giỏ</button>
                  <a href="#huong-dan?sec=support" class="btn btn-secondary btn-sm">Liên hệ</a>
                </div>
              </div>
            </article>
          `).join('')}
        </div>
      </div>
    `;

    container.querySelectorAll('.choose-plan-btn').forEach((b) => {
      b.addEventListener('click', () => openUpgradeModal('', b.dataset.plan));
    });
    container.querySelectorAll('.shop-cat-btn').forEach((b) => b.addEventListener('click', () => { cat = b.dataset.cat; render(); }));
    container.querySelectorAll('.add-cart-btn').forEach((b) => {
      b.addEventListener('click', () => {
        const sp = products.find((x) => x.id === b.dataset.pid);
        if (!sp) return;
        store.addToCart(sp);
        showToast(`Đã thêm "${sp.name}" vào giỏ hàng!`, 'success');
        render();
      });
    });

    container.querySelector('#open-cart-btn')?.addEventListener('click', () => {
      const orderCode = 'AM360-' + Date.now().toString().slice(-6);
      const bankCode = (payCfg.bankCode || '').trim().toUpperCase();
      const accNum = (payCfg.accountNumber || '').trim();
      const accHolder = (payCfg.accountHolder || '').trim();
      const vietQrImgUrl = bankCode && accNum
        ? `https://img.vietqr.io/image/${encodeURIComponent(bankCode)}-${encodeURIComponent(accNum)}-compact2.png?amount=${encodeURIComponent(total)}&addInfo=${encodeURIComponent(orderCode)}&accountName=${encodeURIComponent(accHolder)}`
        : '';

      openModal({
        title: 'Giỏ hàng & Tạo yêu cầu đặt mua (VietQR)',
        size: 'xl',
        bodyHtml: cart.length ? `
          <div class="table-wrap mb-3">
            <table class="data-table">
              <thead><tr><th>Sản phẩm</th><th>Số lượng</th><th>Đơn giá</th><th>Thành tiền</th><th>Xóa</th></tr></thead>
              <tbody>
                ${cart.map((it) => `
                  <tr>
                    <td><strong>${escapeHtml(it.name)}</strong></td>
                    <td>${it.qty}</td>
                    <td>${formatCurrency(it.salePrice)}</td>
                    <td><strong>${formatCurrency(it.salePrice * it.qty)}</strong></td>
                    <td><button type="button" class="btn btn-danger btn-sm rm-cart" data-id="${escapeHtml(it.id)}">✕</button></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
          <div class="flex justify-between items-center mb-3" style="font-size:22px;font-weight:700;">
            <span>Tổng cộng tạm tính:</span>
            <span style="color:var(--orange-700);">${formatCurrency(total)}</span>
          </div>

          <div class="notice ${payCfg.webhookActive ? 'notice-info' : 'notice-warning'}">
            <strong>Trạng thái đối soát thanh toán:</strong>
            ${payCfg.webhookActive
              ? 'Chủ website đã khai báo <strong>Webhook ngân hàng tự động (Supabase Edge Function)</strong>. Sau khi bạn chuyển khoản đúng mã đơn <code>' + escapeHtml(orderCode) + '</code> và số tiền, máy chủ sẽ tự động đối soát và cập nhật đơn hàng.'
              : 'Đang ở chế độ <strong>Chờ xác nhận &amp; đối soát thủ công</strong>. Hệ thống tuyệt đối không tự đánh dấu "đã thanh toán" từ phía trình duyệt khi chưa có xác nhận ngân hàng.'}
          </div>

          ${payCfg.enabled && accNum ? `
            <div class="card-soft mb-3 flex flex-wrap gap-3 items-center">
              <div id="vietqr-box" style="text-align:center;">
                ${vietQrImgUrl
                  ? `<img src="${escapeHtml(vietQrImgUrl)}" alt="Mã VietQR chuyển khoản" style="width:175px;height:auto;border-radius:12px;border:1.5px solid var(--border-soft);background:#FFFFFF;" id="vietqr-img" />`
                  : renderQRSvg(`${payCfg.bankName}|${accNum}|${total}|${orderCode}`, '#1F1610', '#FFFFFF', 150)}
              </div>
              <div style="flex:1;min-width:240px;">
                <h4 style="margin-bottom:6px;color:var(--orange-700);">Thông tin chuyển khoản VietQR</h4>
                <div>Ngân hàng: <strong>${escapeHtml(payCfg.bankName || bankCode)}</strong> ${bankCode ? `(${escapeHtml(bankCode)})` : ''}</div>
                <div>Số tài khoản: <strong>${escapeHtml(accNum)}</strong></div>
                <div>Chủ tài khoản: <strong>${escapeHtml(accHolder)}</strong></div>
                <div>Số tiền: <strong style="color:var(--orange-700);">${formatCurrency(total)}</strong></div>
                <div class="mt-1">Nội dung CK bắt buộc: <code style="font-size:16px;font-weight:700;padding:2px 8px;background:#FFF7ED;border:1px solid var(--orange-400);border-radius:6px;">${escapeHtml(orderCode)}</code>
                  <button type="button" class="btn btn-ghost btn-sm" id="copy-ord-code" style="margin-left:6px;">Sao chép mã</button>
                </div>
              </div>
            </div>
          ` : `<div class="notice notice-info">Chủ website chưa cấu hình tài khoản QR ngân hàng. Bạn có thể cấu hình tại <a href="#quan-tri" onclick="document.getElementById('modal-root').innerHTML=''">Trang Quản trị → Mục 6. Sản phẩm số &amp; Đơn hàng</a>.</div>`}

          <form id="order-submit-form" class="card-soft">
            <h4>Thông tin người đặt hàng (Lưu mã đơn ${escapeHtml(orderCode)})</h4>
            <div class="grid-2">
              <div class="form-group"><label class="form-label">Họ và tên</label><input type="text" id="ord-name" class="form-control" required /></div>
              <div class="form-group"><label class="form-label">Email / Số Zalo nhận sản phẩm</label><input type="text" id="ord-contact" class="form-control" required /></div>
            </div>
            <button type="submit" class="btn btn-primary">Gửi yêu cầu đặt hàng (${payCfg.webhookActive ? 'Chờ Webhook xác nhận' : 'Chờ đối soát thủ công'})</button>
          </form>
        ` : `<div class="notice notice-info">Giỏ hàng hiện đang trống. Hãy chọn sản phẩm số phù hợp để thêm vào giỏ.</div>`,
        onMount: (root, close) => {
          // Graceful offline fallback if VietQR CDN is unreachable
          const qrImg = root.querySelector('#vietqr-img');
          qrImg?.addEventListener('error', () => {
            const box = root.querySelector('#vietqr-box');
            if (box) box.innerHTML = renderQRSvg(`${payCfg.bankName}|${accNum}|${total}|${orderCode}`, '#1F1610', '#FFFFFF', 150);
          });
          root.querySelector('#copy-ord-code')?.addEventListener('click', () => copyToClipboard(orderCode, `Đã sao chép nội dung chuyển khoản: ${orderCode}`));
          root.querySelectorAll('.rm-cart').forEach((b) => {
            b.addEventListener('click', () => { store.removeFromCart(b.dataset.id); close(); render(); });
          });
          root.querySelector('#order-submit-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            const newOrder = {
              id: orderCode,
              customerName: root.querySelector('#ord-name').value.trim(),
              contact: root.querySelector('#ord-contact').value.trim(),
              items: [...store.getState().cart],
              total,
              status: payCfg.webhookActive ? 'Chờ Webhook ngân hàng xác nhận' : 'Chờ đối soát thanh toán',
              createdAt: new Date().toLocaleString('vi-VN')
            };
            store.update((s) => {
              s.orders.unshift(newOrder);
              s.cart = [];
            });
            adminNotifyService.notifyNewOrder(newOrder);
            close();
            showToast(`Đã tạo đơn hàng ${orderCode}. Quản trị viên có thể đối soát trong Trang Quản trị.`, 'info', 4800);
            render();
          });
        }
      });
    });
  }

  render();
}
