/**
 * AI MASTER 360 - KHO LINK APP THEO LĨNH VỰC (CHỈ QUẢN TRỊ VIÊN MỚI CÓ QUYỀN TẢI LÊN)
 * - Hiển thị tại mọi lĩnh vực & kho chuyên mục (Giáo dục số, Hành chính, Trợ lý Văn phòng AI,
 *   Quản trị nhà trường, Công cụ AI, Trò chơi, Tiện ích lớp học, Kho Học liệu, Kho Prompt & Skill,
 *   Khóa học, Cửa hàng và Trang chủ).
 * - Chỉ tài khoản Admin hợp lệ (Google OAuth + quyền admin từ Supabase RLS) mới thấy nút
 *   "+ Tải Link App lên mục này", Sửa, Ẩn/Hiện và Xóa.
 * - Mọi Link App xuất bản tự động đồng bộ lên Supabase (bảng public.tools), xuất hiện đồng thời
 *   tại đúng lĩnh vực đó, Bìa Trang chủ (#sec-cover-hub) và Trung tâm Thông báo thực (🔔).
 */
import { store } from '../store.js';
import { renderToolCard, bindToolCardEvents } from './toolCard.js';
import { supabaseService } from '../services/supabaseClient.js';
import { notificationFeed } from '../services/notificationFeed.js';
import { escapeHtml, openModal, showToast } from '../utils/ui.js';
import { iconSvg } from '../utils/icons.js';

export const APP_DOMAIN_CATEGORIES = [
  'Giáo dục số',
  'Hành chính',
  'Trợ lý Văn phòng AI',
  'Quản trị nhà trường',
  'Công cụ AI',
  'Trò chơi',
  'Tiện ích lớp học',
  'Kho Học liệu & Video',
  'Kho Prompt & Skill',
  'Khóa học',
  'Cửa hàng'
];

export function isAppLinkAdmin() {
  const user = store.getState().user;
  if (!user || !user.signedIn || user.role !== 'admin') return false;
  if (supabaseService.isConfigured() && user.authSource !== 'supabase') return false;
  return true;
}

function normalizeUrlInput(raw) {
  const v = (raw || '').trim();
  if (!v) return '';
  if (/^https?:\/\//i.test(v)) return v;
  return `https://${v}`;
}

export function matchesDomainCategory(tool, category) {
  if (!category || category === 'Tất cả') return true;
  const tc = (tool.category || '').trim().toLowerCase();
  const target = category.trim().toLowerCase();
  if (tc === target) return true;
  if (target === 'trò chơi') return tc.includes('trò chơi');
  if (target === 'tiện ích lớp học') return tc.includes('tiện ích') || tc.includes('lớp học');
  if (target === 'kho học liệu & video') return tc.includes('học liệu') || tc.includes('tài nguyên') || tc.includes('video');
  if (target === 'kho prompt & skill') return tc.includes('prompt') || tc.includes('skill');
  if (target === 'khóa học') return tc.includes('khóa học');
  if (target === 'cửa hàng') return tc.includes('cửa hàng') || tc.includes('sản phẩm');
  return tc.includes(target);
}

function normalizeToolForCard(t) {
  const extUrl = t.websiteUrl || t.aiStudioUrl || t.driveUrl || t.youtubeUrl || t.externalUrl || '';
  return {
    ...t,
    badges: [t.accessType === 'paid' ? 'Trả phí' : 'Miễn phí', t.status === 'draft' ? 'Bản nháp' : (t.status === 'hidden' ? 'Đã ẩn' : 'App Link')],
    mode: t.htmlContent ? 'browser' : (extUrl ? 'external' : 'browser'),
    externalUrl: extUrl,
    toolKind: t.htmlContent ? 'html-file' : (extUrl ? 'external-link' : 'internal')
  };
}

function compressImageDataUrl(file, maxEdge = 480) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Không thể đọc tệp ảnh.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => resolve(String(reader.result || ''));
      img.onload = () => {
        const scale = Math.min(1, maxEdge / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.84));
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}

export function openAdminAppLinkModal({ presetCategory = 'Giáo dục số', editingTool = null, onSaved = null } = {}) {
  if (!isAppLinkAdmin()) {
    showToast('Chỉ Quản trị viên (Admin) mới có quyền tải Link App lên hệ thống!', 'error', 4500);
    return;
  }

  const isEdit = Boolean(editingTool);
  const initCat = editingTool?.category || (APP_DOMAIN_CATEGORIES.includes(presetCategory) ? presetCategory : 'Giáo dục số');
  const initUrl = editingTool?.websiteUrl || editingTool?.aiStudioUrl || editingTool?.driveUrl || editingTool?.externalUrl || '';
  let avatarData = editingTool?.avatarUrl || '';
  let qrData = editingTool?.qrImageUrl || '';

  openModal({
    title: isEdit ? `Chỉnh sửa Link App: ${editingTool.name}` : `Đăng Link App mới vào "${initCat}"`,
    size: 'lg',
    bodyHtml: `
      <div class="notice notice-info mb-3" style="font-size:15px;">
        <strong>Quyền Quản trị viên (Admin):</strong> Dán đường dẫn Web App, Google AI Studio, Canva, Google Drive, Wordwall, Quizizz hoặc Video. Hệ thống tự tạo <strong>Mã QR quét nhanh</strong> và tự động đồng bộ lên <strong>Supabase</strong> cho mọi thiết bị.
      </div>
      <form id="admin-applink-form">
        <div class="grid-2">
          <div class="form-group">
            <label class="form-label">Tên Ứng dụng / Link App *</label>
            <input type="text" id="aal-name" class="form-control" value="${escapeHtml(editingTool?.name || '')}" placeholder="VD: Trợ lý Soạn Giáo án AI Studio" required />
          </div>
          <div class="form-group">
            <label class="form-label">Hiển thị tại Lĩnh vực / Kho *</label>
            <select id="aal-category" class="form-select">
              ${APP_DOMAIN_CATEGORIES.map((c) => `<option value="${escapeHtml(c)}" ${initCat === c ? 'selected' : ''}>${escapeHtml(c)}</option>`).join('')}
            </select>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Đường dẫn Link App chính (URL) *</label>
          <input type="text" id="aal-url" class="form-control" value="${escapeHtml(initUrl)}" placeholder="VD: https://aistudio.google.com/... hoặc canva.com/..." required />
        </div>

        <div class="form-group">
          <label class="form-label">Mô tả ngắn công dụng (1–2 dòng)</label>
          <textarea id="aal-desc" class="form-textarea" style="min-height:74px;" placeholder="Nêu rõ ứng dụng này giúp giáo viên / cán bộ làm được việc gì...">${escapeHtml(editingTool?.desc || '')}</textarea>
        </div>

        <div class="grid-2">
          <div class="form-group">
            <label class="form-label">Link Video hướng dẫn (YouTube / Google Drive – tùy chọn)</label>
            <input type="text" id="aal-video" class="form-control" value="${escapeHtml(editingTool?.youtubeUrl || '')}" placeholder="https://youtu.be/... (bỏ trống nếu không có)" />
          </div>
          <div class="form-group">
            <label class="form-label">Ảnh đại diện / Icon (dán URL hoặc chọn ảnh)</label>
            <div class="flex gap-1">
              <input type="text" id="aal-avatar-url" class="form-control" value="${escapeHtml(avatarData && !avatarData.startsWith('data:') ? avatarData : '')}" placeholder="Để trống dùng icon chuẩn" />
              <label class="btn btn-secondary btn-sm" style="cursor:pointer;white-space:nowrap;margin:0;">
                Chọn ảnh
                <input type="file" id="aal-avatar-file" accept="image/*" style="display:none;" />
              </label>
            </div>
            <div id="aal-avatar-note" class="text-muted" style="font-size:13px;margin-top:3px;">${avatarData?.startsWith('data:') ? '✓ Đang dùng ảnh tải lên từ máy.' : ''}</div>
          </div>
        </div>

        <div class="grid-3">
          <div class="form-group">
            <label class="form-label">Quyền truy cập</label>
            <select id="aal-access" class="form-select">
              <option value="free" ${(editingTool?.accessType || 'free') !== 'paid' ? 'selected' : ''}>Miễn phí</option>
              <option value="paid" ${editingTool?.accessType === 'paid' ? 'selected' : ''}>Trả phí / Nâng cao</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Giá bán (VNĐ – nếu trả phí)</label>
            <input type="number" id="aal-price" class="form-control" min="0" step="1000" value="${Number(editingTool?.price || 0)}" />
          </div>
          <div class="form-group">
            <label class="form-label">Trạng thái hiển thị</label>
            <select id="aal-status" class="form-select">
              <option value="published" ${(editingTool?.status || 'published') === 'published' ? 'selected' : ''}>Xuất bản ngay (Công khai)</option>
              <option value="draft" ${editingTool?.status === 'draft' ? 'selected' : ''}>Lưu bản nháp (Chỉ Admin thấy)</option>
            </select>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Ảnh Mã QR riêng (tùy chọn – nếu bỏ trống hệ thống tự sinh Mã QR từ Link App)</label>
          <div class="flex gap-1 items-center">
            <input type="text" id="aal-qr-url" class="form-control" value="${escapeHtml(qrData && !qrData.startsWith('data:') ? qrData : '')}" placeholder="Bỏ trống để tự tạo Mã QR tự động" />
            <label class="btn btn-secondary btn-sm" style="cursor:pointer;white-space:nowrap;margin:0;">
              Tải ảnh QR
              <input type="file" id="aal-qr-file" accept="image/*" style="display:none;" />
            </label>
          </div>
          <div id="aal-qr-note" class="text-muted" style="font-size:13px;margin-top:3px;">${qrData?.startsWith('data:') ? '✓ Đang dùng ảnh QR tải lên.' : ''}</div>
        </div>

        <div class="flex justify-end gap-2 mt-3 flex-wrap">
          <button type="button" class="btn btn-secondary" id="aal-cancel">Hủy</button>
          <button type="submit" class="btn btn-primary" id="aal-submit">${iconSvg('upload', 16)} ${isEdit ? 'Lưu thay đổi & Đồng bộ' : 'Xuất bản Link App ngay'}</button>
        </div>
      </form>
    `,
    onMount: (root, close) => {
      root.querySelector('#aal-cancel')?.addEventListener('click', close);

      root.querySelector('#aal-avatar-file')?.addEventListener('change', async (e) => {
        const f = e.target.files?.[0];
        if (!f) return;
        try {
          avatarData = await compressImageDataUrl(f, 360);
          root.querySelector('#aal-avatar-url').value = '';
          root.querySelector('#aal-avatar-note').textContent = `✓ Đã chọn ảnh "${f.name}" (đã nén nhẹ).`;
        } catch (err) {
          showToast(err.message, 'error');
        }
      });

      root.querySelector('#aal-qr-file')?.addEventListener('change', async (e) => {
        const f = e.target.files?.[0];
        if (!f) return;
        try {
          qrData = await compressImageDataUrl(f, 420);
          root.querySelector('#aal-qr-url').value = '';
          root.querySelector('#aal-qr-note').textContent = `✓ Đã chọn ảnh QR "${f.name}".`;
        } catch (err) {
          showToast(err.message, 'error');
        }
      });

      root.querySelector('#admin-applink-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!isAppLinkAdmin()) {
          showToast('Chỉ Quản trị viên (Admin) mới có quyền thực hiện thao tác này!', 'error');
          close();
          return;
        }
        const submitBtn = root.querySelector('#aal-submit');
        const name = (root.querySelector('#aal-name')?.value || '').trim();
        const category = root.querySelector('#aal-category')?.value || presetCategory;
        const mainUrl = normalizeUrlInput(root.querySelector('#aal-url')?.value);
        const videoUrl = normalizeUrlInput(root.querySelector('#aal-video')?.value);
        const desc = (root.querySelector('#aal-desc')?.value || '').trim() || `Ứng dụng liên kết thuộc chuyên mục ${category} trên AI MASTER 360.`;
        const typedAvatar = normalizeUrlInput(root.querySelector('#aal-avatar-url')?.value);
        const typedQr = normalizeUrlInput(root.querySelector('#aal-qr-url')?.value);
        const accessType = root.querySelector('#aal-access')?.value || 'free';
        const price = accessType === 'paid' ? Math.max(0, Number(root.querySelector('#aal-price')?.value || 0)) : 0;
        const status = root.querySelector('#aal-status')?.value || 'published';

        if (!name || !mainUrl) {
          showToast('Vui lòng nhập đầy đủ Tên Ứng dụng và Đường dẫn Link App!', 'warning');
          return;
        }

        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = 'Đang lưu & đồng bộ...';
        }

        const nowIso = new Date().toISOString();
        const toolObj = {
          ...(editingTool || {}),
          id: editingTool?.id || ('app-' + Date.now()),
          name,
          category,
          desc,
          websiteUrl: mainUrl,
          externalUrl: mainUrl,
          aiStudioUrl: /aistudio\.google\.com/i.test(mainUrl) ? mainUrl : (editingTool?.aiStudioUrl || ''),
          driveUrl: /drive\.google\.com|docs\.google\.com/i.test(mainUrl) ? mainUrl : (editingTool?.driveUrl || ''),
          youtubeUrl: videoUrl,
          avatarUrl: typedAvatar || avatarData || '',
          qrImageUrl: typedQr || qrData || '',
          accessType,
          price,
          status,
          toolKind: 'external-link',
          mode: 'external',
          titleColor: editingTool?.titleColor || '#C2410C',
          updatedAt: nowIso,
          createdAt: editingTool?.createdAt || nowIso
        };

        store.update((s) => {
          if (!Array.isArray(s.customTools)) s.customTools = [];
          const idx = s.customTools.findIndex((x) => x.id === toolObj.id);
          if (idx >= 0) s.customTools[idx] = toolObj;
          else s.customTools.unshift(toolObj);
        });

        let cloudMsg = '';
        if (supabaseService.isConfigured()) {
          try {
            await supabaseService.adminUpsertTool(toolObj);
            cloudMsg = ' ☁ Đã đồng bộ trực tuyến lên Supabase!';
          } catch (err) {
            cloudMsg = ` (Lưu cục bộ — đồng bộ Supabase báo lỗi: ${err.message})`;
          }
        }

        notificationFeed.refreshLiveData().catch(() => {});
        close();
        showToast(`${isEdit ? 'Đã cập nhật' : 'Đã đăng'} Link App "${name}" vào mục "${category}".${cloudMsg}`, 'success', 5000);
        if (typeof onSaved === 'function') onSaved(toolObj);
      });
    }
  });
}

/**
 * Renders the Domain App Link Hub HTML block for any domain/warehouse page.
 * - For non-admin users: only renders when >= 1 published App Link exists in that category; NEVER shows upload/edit/delete buttons.
 * - For Admin: ALWAYS renders with the prominent "+ Tải Link App lên mục này" button and per-card Edit / Hide / Delete controls.
 */
export function renderDomainAppSection({ category, title = '', subtitle = '' }) {
  const admin = isAppLinkAdmin();
  const rawTools = store.getState().customTools || [];
  const matched = rawTools
    .filter((t) => matchesDomainCategory(t, category))
    .filter((t) => admin || ((t.status || 'published') === 'published'))
    .sort((a, b) => (a.order ?? 999) - (b.order ?? 999));

  if (!admin && matched.length === 0) return '';

  const publishedCount = matched.filter((t) => (t.status || 'published') === 'published').length;
  const heading = title || `Kho Link App & Ứng dụng ngoài — ${category}`;
  const sub = subtitle || `Các ứng dụng liên kết, Web App, Google AI Studio, Video và Mã QR thuộc lĩnh vực ${category}.`;

  return `
    <section class="domain-app-hub card mb-3" data-domain-app-hub="${escapeHtml(category)}">
      <div class="domain-app-hub-head">
        <div>
          <div class="flex items-center gap-2 flex-wrap mb-1">
            <span class="badge badge-featured">${iconSvg('globe', 13)} Link App · Mã QR · Video</span>
            <span class="badge badge-free">${publishedCount} ứng dụng đang hiển thị</span>
            ${admin ? `<span class="badge badge-pro">${iconSvg('shield', 12)} Quyền Quản trị (Admin)</span>` : ''}
          </div>
          <h2 style="margin:2px 0;color:var(--orange-700);font-size:22px;">${escapeHtml(heading)}</h2>
          <p class="text-muted" style="margin:0;font-size:15px;">${escapeHtml(sub)}</p>
        </div>
        ${admin ? `
          <button type="button" class="btn btn-primary btn-sm domain-app-upload-btn" data-cat="${escapeHtml(category)}" style="border-radius:12px;padding:10px 16px;font-size:15.5px;">
            ${iconSvg('upload', 16)} + Tải Link App lên mục này
          </button>
        ` : ''}
      </div>

      ${matched.length ? `
        <div class="grid-3 mt-2 domain-app-grid">
          ${matched.map((t) => {
            const cardObj = normalizeToolForCard(t);
            return `
              <div class="domain-app-card-wrap">
                ${renderToolCard(cardObj)}
                ${admin ? `
                  <div class="domain-admin-strip">
                    <span style="font-size:12.5px;font-weight:700;color:#9A3412;">Admin:</span>
                    <button type="button" class="btn btn-ghost btn-sm da-edit" data-id="${escapeHtml(t.id)}">Sửa</button>
                    <button type="button" class="btn btn-ghost btn-sm da-toggle" data-id="${escapeHtml(t.id)}">${(t.status || 'published') === 'published' ? 'Ẩn' : 'Hiện lại'}</button>
                    <button type="button" class="btn btn-danger btn-sm da-del" data-id="${escapeHtml(t.id)}">Xóa</button>
                  </div>
                ` : ''}
              </div>
            `;
          }).join('')}
        </div>
      ` : `
        <div class="domain-app-empty mt-2">
          <div style="font-size:16px;font-weight:700;color:var(--orange-700);margin-bottom:4px;">Chưa có Link App nào trong mục "${escapeHtml(category)}"</div>
          <div class="text-muted" style="font-size:14.5px;margin-bottom:10px;">Chỉ mình bạn (Admin) nhìn thấy khung này. Bấm nút bên dưới để đăng Link App ngoài — sau khi xuất bản, mọi giáo viên &amp; thành viên sẽ thấy ngay tại đây và trên Bìa Trang chủ.</div>
          <button type="button" class="btn btn-primary btn-sm domain-app-upload-btn" data-cat="${escapeHtml(category)}">${iconSvg('plus', 15)} Đăng Link App đầu tiên cho "${escapeHtml(category)}"</button>
        </div>
      `}
    </section>
  `;
}

export function bindDomainAppSection(container, { category, onChanged }) {
  const hubEl = container.querySelector(`[data-domain-app-hub="${category}"]`);
  if (!hubEl) return;

  const admin = isAppLinkAdmin();
  const rawTools = store.getState().customTools || [];
  const matchedNormalized = rawTools
    .filter((t) => matchesDomainCategory(t, category))
    .filter((t) => admin || ((t.status || 'published') === 'published'))
    .map(normalizeToolForCard);

  const gridEl = hubEl.querySelector('.domain-app-grid');
  if (gridEl && matchedNormalized.length) {
    bindToolCardEvents(gridEl, matchedNormalized, onChanged);
  }

  if (!admin) return;

  hubEl.querySelectorAll('.domain-app-upload-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      openAdminAppLinkModal({
        presetCategory: btn.dataset.cat || category,
        onSaved: onChanged
      });
    });
  });

  const findTool = (id) => (store.getState().customTools || []).find((x) => x.id === id);

  hubEl.querySelectorAll('.da-edit').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tool = findTool(btn.dataset.id);
      if (tool) {
        openAdminAppLinkModal({
          presetCategory: tool.category || category,
          editingTool: tool,
          onSaved: onChanged
        });
      }
    });
  });

  hubEl.querySelectorAll('.da-toggle').forEach((btn) => {
    btn.addEventListener('click', async () => {
      if (!isAppLinkAdmin()) return;
      let updated = null;
      store.update((s) => {
        const it = (s.customTools || []).find((x) => x.id === btn.dataset.id);
        if (it) {
          it.status = (it.status || 'published') === 'published' ? 'hidden' : 'published';
          updated = { ...it };
        }
      });
      if (updated) {
        try { await supabaseService.adminUpsertTool(updated); } catch { /* ignore */ }
        showToast(updated.status === 'hidden' ? `Đã ẩn Link App "${updated.name}".` : `Đã hiển thị lại Link App "${updated.name}".`, 'info');
        if (typeof onChanged === 'function') onChanged();
      }
    });
  });

  hubEl.querySelectorAll('.da-del').forEach((btn) => {
    btn.addEventListener('click', async () => {
      if (!isAppLinkAdmin()) return;
      const tool = findTool(btn.dataset.id);
      if (!tool) return;
      if (!confirm(`Bạn có chắc chắn muốn xóa vĩnh viễn Link App "${tool.name}" khỏi hệ thống?`)) return;
      store.update((s) => {
        s.customTools = (s.customTools || []).filter((x) => x.id !== tool.id);
      });
      try { await supabaseService.adminDeleteTool(tool.id); } catch { /* ignore */ }
      notificationFeed.refreshLiveData().catch(() => {});
      showToast(`Đã xóa Link App "${tool.name}".`, 'info');
      if (typeof onChanged === 'function') onChanged();
    });
  });
}
