/**
 * AI MASTER 360 - Mảng 9: CỬA HÀNG SẢN PHẨM SỐ & THANH TOÁN VIETQR MINH BẠCH
 * - Hỗ trợ tạo mã QR VietQR chuẩn (kèm nội dung định danh AM360-XXXXXX tương thích Webhook SePay/Casso/PayOS)
 * - Tự động dự phòng QR SVG nội bộ khi ngoại tuyến
 * - TUYỆT ĐỐI không tự động xác nhận "đã thanh toán" từ phía trình duyệt khi chưa có đối soát từ ngân hàng/máy chủ
 */
import { store } from '../store.js';
import { escapeHtml, formatCurrency, openModal, showToast, copyToClipboard } from '../utils/ui.js';
import {
  renderPricingCardsHtml,
  openUpgradeModal,
  renderBankQrBlockHtml,
  bindBankQrBlock,
  openAdminPricingConfigModal
} from '../components/pricingModal.js';
import { adminNotifyService } from '../services/notifyService.js';
import { renderDomainAppSection, bindDomainAppSection, isAppLinkAdmin } from '../components/domainAppHub.js';
import { undoManager } from '../utils/undoManager.js';
import { supabaseService } from '../services/supabaseClient.js';

export function renderShopPage(container) {
  let cat = 'Tất cả';

  function openProductEditModal(existing = null) {
    if (!isAppLinkAdmin()) {
      showToast('Chỉ Quản trị viên (Admin) mới có quyền thêm/sửa Sản phẩm số!', 'error');
      return;
    }
    const isEdit = Boolean(existing);
    openModal({
      title: isEdit ? `Chỉnh sửa Sản phẩm: ${existing.name}` : 'Thêm Sản phẩm số mới',
      size: 'lg',
      bodyHtml: `
        <form id="shop-prod-form">
          <div class="grid-2">
            <div class="form-group">
              <label class="form-label">Tên sản phẩm số *</label>
              <input type="text" id="sp-name" class="form-control" value="${escapeHtml(existing?.name || '')}" placeholder="VD: Bộ Giáo án PowerPoint Tương tác Tiểu học" required />
            </div>
            <div class="form-group">
              <label class="form-label">Danh mục</label>
              <input type="text" id="sp-cat" class="form-control" value="${escapeHtml(existing?.category || 'Học liệu số')}" placeholder="VD: Học liệu số, Trò chơi, Template, Prompt..." required />
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Mô tả sản phẩm *</label>
            <textarea id="sp-desc" class="form-textarea" style="min-height:70px;" placeholder="Nêu rõ lợi ích và thành phần bên trong bộ sản phẩm..." required>${escapeHtml(existing?.desc || '')}</textarea>
          </div>
          <div class="form-group">
            <label class="form-label">Nội dung xem trước (Preview)</label>
            <input type="text" id="sp-prev" class="form-control" value="${escapeHtml(existing?.preview || '')}" placeholder="VD: Gồm 35 tuần giáo án Word + 35 bộ Slide PPTX..." />
          </div>
          <div class="grid-2">
            <div class="form-group">
              <label class="form-label">Giá gốc (VNĐ)</label>
              <input type="number" id="sp-price" class="form-control" min="0" step="1000" value="${Number(existing?.price || 199000)}" />
            </div>
            <div class="form-group">
              <label class="form-label">Giá ưu đãi bán ra (VNĐ)</label>
              <input type="number" id="sp-sale" class="form-control" min="0" step="1000" value="${Number(existing?.salePrice ?? 99000)}" />
            </div>
          </div>
          <div class="flex justify-end gap-2 mt-2">
            <button type="button" class="btn btn-secondary btn-sm" id="sp-cancel">← Quay lại</button>
            <button type="submit" class="btn btn-primary btn-sm">💾 ${isEdit ? 'Lưu thay đổi' : 'Thêm Sản phẩm ngay'}</button>
          </div>
        </form>
      `,
      onMount: (root, close) => {
        root.querySelector('#sp-cancel')?.addEventListener('click', close);
        root.querySelector('#shop-prod-form')?.addEventListener('submit', async (e) => {
          e.preventDefault();
          const item = {
            id: existing?.id || ('sp-' + Date.now()),
            name: root.querySelector('#sp-name').value.trim(),
            category: root.querySelector('#sp-cat').value.trim() || 'Học liệu số',
            desc: root.querySelector('#sp-desc').value.trim(),
            preview: root.querySelector('#sp-prev').value.trim(),
            price: Math.max(0, Number(root.querySelector('#sp-price').value || 0)),
            salePrice: Math.max(0, Number(root.querySelector('#sp-sale').value || 0))
          };
          const prevSnap = existing ? JSON.parse(JSON.stringify(existing)) : null;
          store.update((s) => {
            if (!Array.isArray(s.products)) s.products = [];
            const idx = s.products.findIndex((x) => x.id === item.id);
            if (idx >= 0) s.products[idx] = item;
            else s.products.unshift(item);
          });
          if (prevSnap) {
            undoManager.push({
              label: `Sửa sản phẩm "${prevSnap.name}"`,
              restore: async () => {
                store.update((s) => {
                  const idx = s.products.findIndex((x) => x.id === prevSnap.id);
                  if (idx >= 0) s.products[idx] = prevSnap;
                });
                try { await supabaseService.adminSaveSiteSettings(); } catch {}
              }
            });
          }
          let synced = false;
          try {
            const res = await supabaseService.adminSaveSiteSettings();
            synced = Boolean(res?.ok);
          } catch { synced = false; }
          close();
          showToast(
            (isEdit ? `Đã cập nhật giá & thông tin "${item.name}"` : `Đã thêm sản phẩm "${item.name}"`) +
            (synced ? ' và đồng bộ toàn hệ thống!' : '!'),
            'success'
          );
          render();
        });
      }
    });
  }

  function render() {
    const admin = isAppLinkAdmin();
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
          <div class="flex justify-between items-center flex-wrap gap-2 mb-2">
            <div>
              <h2 style="color:var(--orange-700);margin:0;">Bảng giá Gói Thành viên AI MASTER 360</h2>
              <p class="text-muted" style="margin:4px 0 0;">Dùng thử miễn phí trước — Trả phí theo năm hoặc mua 1 lần dùng vĩnh viễn khi có nhu cầu sử dụng thường xuyên.</p>
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <span class="badge badge-featured" style="font-size:15px;padding:6px 12px;">Hiện tại: ${escapeHtml(store.getMembershipStatus().label)}</span>
              ${admin ? `<button type="button" id="shop-admin-edit-pricing" class="btn btn-gold btn-sm">💰 Cập nhật Giá gói &amp; STK/QR (Admin)</button>` : ''}
            </div>
          </div>
          <div class="flex flex-wrap gap-2 mb-3" style="font-size:14.5px;">
            <span class="badge badge-free">✓ Không tự động gia hạn</span>
            <span class="badge badge-free">✓ Minh bạch giá trọn gói</span>
            <span class="badge badge-free">✓ Đồng bộ tài khoản Google đa thiết bị</span>
            <span class="badge badge-featured">✓ Hỗ trợ Zalo trực tiếp từ chủ hệ thống</span>
          </div>
          ${renderPricingCardsHtml(state.siteConfig.membershipConfig || {}, store.getMembershipStatus())}

          ${payCfg.enabled && payCfg.accountNumber ? `
            <div class="card-soft mt-3" id="shop-direct-bank-card" style="background:linear-gradient(135deg,#FFF7ED 0%,#FFFFFF 65%,#FFFBEB 100%);border:2px solid var(--orange-400);border-radius:16px;">
              <div class="flex flex-wrap items-center gap-3">
                <div style="text-align:center;">
                  <img src="${escapeHtml(payCfg.qrImageUrl || './assets/images/bidv-vietqr.jpg')}" alt="Mã VietQR ${escapeHtml(payCfg.bankName || 'BIDV')}" style="width:165px;height:auto;border-radius:12px;border:1.5px solid var(--border-orange);background:#FFFFFF;box-shadow:0 4px 12px rgba(234,88,12,0.12);" />
                </div>
                <div style="flex:1;min-width:250px;font-size:16px;line-height:1.75;">
                  <div class="flex items-center flex-wrap gap-2 mb-1">
                    <span class="badge badge-featured">💳 Tài khoản Thanh toán Chính thức</span>
                    <span class="badge badge-free">VietQR · Chuyển nhanh 24/7</span>
                  </div>
                  <h3 style="color:var(--orange-700);margin:4px 0 6px;">Chuyển khoản trực tiếp để kích hoạt phần mềm sau khi trải nghiệm</h3>
                  <div>Ngân hàng: <strong>${escapeHtml(payCfg.bankName || payCfg.bankCode || 'BIDV')}</strong></div>
                  <div class="flex items-center flex-wrap gap-2">
                    <span>Số tài khoản: <strong style="font-size:19px;color:#C2410C;letter-spacing:0.5px;">${escapeHtml(payCfg.accountNumber)}</strong></span>
                    <button type="button" class="btn btn-gold btn-sm" id="shop-copy-stk" style="padding:3px 10px;font-size:13.5px;">📋 Sao chép STK</button>
                  </div>
                  <div>Chủ tài khoản: <strong style="text-transform:uppercase;">${escapeHtml(payCfg.accountHolder || '')}</strong></div>
                  <div class="text-muted" style="font-size:14.5px;margin-top:4px;">Bấm <strong>"Đăng ký Gói Theo Năm"</strong> hoặc <strong>"Đăng ký Gói Vĩnh viễn"</strong> ở trên để hệ thống tạo mã đơn định danh &amp; mã VietQR tự điền đúng số tiền.</div>
                </div>
              </div>
            </div>
          ` : ''}
        </section>

        <!-- CÂU HỎI THƯỜNG GẶP (FAQ) MINH BẠCH -->
        <section class="card mb-3" id="sec-membership-faq" style="border:1.5px solid var(--border-orange);">
          <h2 style="color:var(--orange-700);margin:0 0 6px;">Câu hỏi thường gặp về Gói Thành viên &amp; Thanh toán</h2>
          <p class="text-muted mb-3" style="margin-top:0;">Giải đáp rõ ràng trước khi Thầy/Cô quyết định nâng cấp.</p>
          <div class="faq-accordion">
            <details class="faq-item" open>
              <summary class="faq-q">1. Tôi có cần đăng ký hay thanh toán trước để xem thử không?</summary>
              <div class="faq-a"><strong>Không cần.</strong> Khách truy cập được xem trước 100% mẫu công cụ, duyệt Kho Học liệu Số 4 cấp học và dùng thử miễn phí ngay trên trình duyệt mà không yêu cầu thẻ hay thanh toán trước.</div>
            </details>
            <details class="faq-item">
              <summary class="faq-q">2. Gói Theo Năm và Gói Vĩnh viễn khác nhau thế nào?</summary>
              <div class="faq-a">Cả hai gói đều mở khóa không giới hạn toàn bộ hệ sinh thái AI MASTER 360 (Giáo dục số, Văn bản A4 chuẩn NĐ 30, Trợ lý Văn phòng AI, Kho Học liệu &amp; Trò chơi). <strong>Gói Theo Năm</strong> sử dụng trọn 365 ngày; <strong>Gói Vĩnh viễn</strong> thanh toán duy nhất 1 lần dùng trọn đời và được cập nhật miễn phí mọi tính năng mới.</div>
            </details>
            <details class="faq-item">
              <summary class="faq-q">3. Nâng cấp xong tôi có dùng được trên cả máy tính ở trường và điện thoại không?</summary>
              <div class="faq-a"><strong>Có.</strong> Gói Thành viên gắn trực tiếp với Tài khoản Google của bạn. Chỉ cần đăng nhập cùng 1 email Google trên máy tính, máy tính bảng hoặc điện thoại là quyền sử dụng tự động đồng bộ.</div>
            </details>
            <details class="faq-item">
              <summary class="faq-q">4. Quy trình thanh toán VietQR và kích hoạt gói diễn ra như thế nào?</summary>
              <div class="faq-a">Khi chọn gói, hệ thống tạo mã đơn định danh riêng (VD: <code>AM360-YR-...</code> hoặc <code>AM360-LT-...</code>). Bạn chuyển khoản đúng nội dung mã đơn và gửi yêu cầu — hệ thống lưu ở trạng thái <em>Chờ đối soát thanh toán</em> và kích hoạt ngay sau khi đối soát ngân hàng hoặc xác nhận qua Zalo hỗ trợ.</div>
            </details>
            <details class="faq-item">
              <summary class="faq-q">5. Mở link từ Zalo bị chặn đăng nhập Google thì xử lý thế nào?</summary>
              <div class="faq-a">Zalo và Facebook Messenger dùng trình duyệt nội bộ chặn đăng nhập Google. Thầy/Cô chỉ cần chạm dấu <strong>⋮</strong> (hoặc <strong>⋯</strong>) ở góc trên bên phải màn hình trong Zalo → chọn <strong>"Mở bằng Chrome / Safari"</strong> là đăng nhập Google 1 chạm thành công ngay.</div>
            </details>
            <details class="faq-item">
              <summary class="faq-q">6. Tôi muốn giới thiệu bạn bè, đồng nghiệp để nhận hoa hồng Cộng tác viên thì làm thế nào?</summary>
              <div class="faq-a">Sau khi đăng nhập Google, mở mục <a href="#cong-tac-vien" style="font-weight:700;text-decoration:underline;">Cổng Cộng tác viên</a> để lấy Mã mời &amp; Link giới thiệu riêng. Mỗi đơn nâng cấp hợp lệ qua mã mời của bạn sẽ tự động ghi nhận hoa hồng minh bạch.</div>
            </details>
          </div>
        </section>

        ${renderDomainAppSection({
          category: 'Cửa hàng',
          title: 'Kho Link App & Sản phẩm liên kết — Cửa hàng số',
          subtitle: 'Các ứng dụng số, công cụ chuyên biệt và đường dẫn sản phẩm do Quản trị viên (Admin) phát hành.'
        })}

        <div class="filter-bar">
          <strong>Danh mục sản phẩm:</strong>
          ${cats.map((c) => `
            <button type="button" class="btn ${cat === c ? 'btn-primary' : 'btn-secondary'} btn-sm shop-cat-btn" data-cat="${escapeHtml(c)}">${escapeHtml(c)}</button>
          `).join('')}
          ${admin ? `<button type="button" id="sp-add-btn" class="btn btn-gold btn-sm" style="margin-left:auto;">➕ Thêm Sản phẩm số (Admin)</button>` : ''}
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
                  <strong style="font-size:24px;color:var(--orange-700);">${Number(sp.salePrice || 0) > 0 ? formatCurrency(sp.salePrice) : 'Liên hệ / Cập nhật'}</strong>
                  ${Number(sp.price || 0) > Number(sp.salePrice || 0) ? `<span style="text-decoration:line-through;color:var(--text-muted);margin-left:8px;">${formatCurrency(sp.price)}</span>` : ''}
                </div>
                <div class="flex flex-wrap gap-2">
                  <button type="button" class="btn btn-primary btn-sm buy-now-btn" data-pid="${escapeHtml(sp.id)}" style="flex:1;">💳 Mua ngay (QR)</button>
                  <button type="button" class="btn btn-secondary btn-sm add-cart-btn" data-pid="${escapeHtml(sp.id)}">+ Giỏ</button>
                </div>
                ${admin ? `
                  <div class="card-admin-ops">
                    <span style="font-size:12.5px;font-weight:700;color:#9A3412;">Admin:</span>
                    <button type="button" class="btn btn-ghost btn-sm sp-edit" data-pid="${escapeHtml(sp.id)}">✏️ Sửa</button>
                    <button type="button" class="btn btn-danger btn-sm sp-del" data-pid="${escapeHtml(sp.id)}">🗑️ Xóa</button>
                  </div>
                ` : ''}
              </div>
            </article>
          `).join('')}
        </div>
      </div>
    `;

    bindDomainAppSection(container, { category: 'Cửa hàng', onChanged: render });

    if (admin) {
      container.querySelector('#shop-admin-edit-pricing')?.addEventListener('click', () => {
        openAdminPricingConfigModal(() => render());
      });
      container.querySelector('#sp-add-btn')?.addEventListener('click', () => openProductEditModal(null));
      container.querySelectorAll('.sp-edit').forEach((b) => {
        b.addEventListener('click', () => {
          const sp = products.find((x) => x.id === b.dataset.pid);
          if (sp) openProductEditModal(sp);
        });
      });
      container.querySelectorAll('.sp-del').forEach((b) => {
        b.addEventListener('click', async () => {
          const sp = products.find((x) => x.id === b.dataset.pid);
          if (!sp || !confirm(`Xóa sản phẩm "${sp.name}"?`)) return;
          const snap = JSON.parse(JSON.stringify(sp));
          store.update((s) => { s.products = (s.products || []).filter((x) => x.id !== sp.id); });
          try { await supabaseService.adminSaveSiteSettings(); } catch {}
          undoManager.push({
            label: `Xóa sản phẩm "${snap.name}"`,
            restore: async () => {
              store.update((s) => { s.products.unshift(snap); });
              try { await supabaseService.adminSaveSiteSettings(); } catch {}
            }
          });
          showToast(`Đã xóa sản phẩm "${sp.name}". Bấm "↩ Hoàn tác" nếu muốn khôi phục!`, 'info');
          render();
        });
      });
    }

    container.querySelector('#shop-copy-stk')?.addEventListener('click', () => {
      copyToClipboard(payCfg.accountNumber || '3450248876', `Đã sao chép số tài khoản ${payCfg.accountNumber || '3450248876'}!`);
    });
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

    function openCartCheckoutModal() {
      const latest = store.getState();
      const latestCart = latest.cart || [];
      const latestPay = latest.siteConfig.paymentConfig || {};
      const contacts = latest.siteConfig.contacts || {};
      const latestTotal = latestCart.reduce((sum, item) => sum + Number(item.salePrice || 0) * (item.qty || 1), 0);
      const orderCode = 'AM360-' + Date.now().toString().slice(-6);

      openModal({
        title: 'Giỏ hàng & Thanh toán VietQR BIDV',
        size: 'xl',
        bodyHtml: latestCart.length ? `
          <div class="table-wrap mb-3">
            <table class="data-table">
              <thead><tr><th>Sản phẩm / Dịch vụ</th><th>Số lượng</th><th>Đơn giá</th><th>Thành tiền</th><th>Xóa</th></tr></thead>
              <tbody>
                ${latestCart.map((it) => `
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
            <span>Tổng cộng thanh toán:</span>
            <span style="color:var(--orange-700);">${formatCurrency(latestTotal)}</span>
          </div>

          <div class="notice ${latestPay.webhookActive ? 'notice-info' : 'notice-warning'} mb-3">
            <strong>Trạng thái đối soát thanh toán:</strong>
            ${latestPay.webhookActive
              ? 'Chủ website đã khai báo <strong>Webhook ngân hàng tự động</strong>. Sau khi chuyển khoản đúng mã đơn <code>' + escapeHtml(orderCode) + '</code> và số tiền, máy chủ sẽ tự động đối soát.'
              : 'Đang ở chế độ <strong>Chờ xác nhận &amp; đối soát thủ công</strong>. Hệ thống không tự đánh dấu "đã thanh toán" khi chưa nhận đối soát thực tế từ tài khoản BIDV.'}
          </div>

          <div class="grid-2" style="align-items:start;">
            <div>
              ${renderBankQrBlockHtml({ payCfg: latestPay, amount: latestTotal, orderCode, prefix: 'cartqr' })}
              ${contacts.zaloQrUrl ? `
                <div style="margin-top:10px;display:flex;align-items:center;gap:12px;background:#FFFFFF;border:1.5px solid var(--border-orange);border-radius:12px;padding:10px;">
                  <img src="${escapeHtml(contacts.zaloQrUrl)}" alt="Danh thiếp Zalo Thanh Nhất" style="width:82px;height:auto;border-radius:8px;" />
                  <div style="font-size:14px;line-height:1.5;">
                    <strong style="color:var(--orange-700);">Gửi biên lai qua Zalo</strong><br/>
                    ${escapeHtml(contacts.zalo || 'Thanh Nhất')} · Mã đơn <code>${escapeHtml(orderCode)}</code>
                  </div>
                </div>
              ` : ''}
            </div>

            <form id="order-submit-form" class="card-soft">
              <h4 style="color:var(--orange-700);margin-bottom:8px;">Thông tin người đặt mua (Mã đơn ${escapeHtml(orderCode)})</h4>
              <div class="form-group"><label class="form-label">Họ và tên</label><input type="text" id="ord-name" class="form-control" value="${escapeHtml(latest.user?.signedIn ? latest.user.name : '')}" required /></div>
              <div class="form-group"><label class="form-label">Email / Số Zalo nhận phần mềm</label><input type="text" id="ord-contact" class="form-control" value="${escapeHtml(latest.user?.email || '')}" placeholder="email@gmail.com hoặc SĐT Zalo" required /></div>
              <button type="submit" class="btn btn-primary w-full">Gửi yêu cầu đặt mua (${latestPay.webhookActive ? 'Chờ Webhook xác nhận' : 'Chờ đối soát thanh toán'})</button>
            </form>
          </div>
        ` : `<div class="notice notice-info">Giỏ hàng hiện đang trống. Hãy chọn gói thành viên hoặc sản phẩm số phù hợp để thêm vào giỏ.</div>`,
        onMount: (root, close) => {
          bindBankQrBlock(root, { payCfg: latestPay, amount: latestTotal, orderCode, prefix: 'cartqr' });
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
              total: latestTotal,
              status: latestPay.webhookActive ? 'Chờ Webhook ngân hàng xác nhận' : 'Chờ đối soát thanh toán',
              createdAt: new Date().toLocaleString('vi-VN')
            };
            store.update((s) => {
              s.orders.unshift(newOrder);
              s.cart = [];
            });
            adminNotifyService.notifyNewOrder(newOrder);
            close();
            showToast(`Đã tạo đơn hàng ${orderCode}. Quản trị viên sẽ đối soát tài khoản BIDV & kích hoạt nhanh!`, 'info', 5200);
            render();
          });
        }
      });
    }

    container.querySelectorAll('.buy-now-btn').forEach((b) => {
      b.addEventListener('click', () => {
        const sp = products.find((x) => x.id === b.dataset.pid);
        if (!sp) return;
        const already = (store.getState().cart || []).some((x) => x.id === sp.id);
        if (!already) store.addToCart(sp);
        render();
        openCartCheckoutModal();
      });
    });

    container.querySelector('#open-cart-btn')?.addEventListener('click', openCartCheckoutModal);
  }

  render();
}
