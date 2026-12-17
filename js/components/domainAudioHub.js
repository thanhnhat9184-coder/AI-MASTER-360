/**
 * AI MASTER 360 - KHO ÂM THANH & NHẠC NỀN TOÀN HỆ THỐNG (CHỈ ADMIN CẬP NHẬT, MỌI NGƯỜI CÙNG NGHE)
 * - Lưu trong siteConfig.customAudioLibrary và tự động đồng bộ lên Supabase (bảng public.site_settings).
 * - Hỗ trợ tải trực tiếp tệp .MP3 / .WAV (lên Supabase Storage + dự phòng IndexedDB) HOẶC dán link MP3 / Google Drive Audio.
 * - Hiển thị tại các hạng mục cần âm thanh: Trò chơi, Tiện ích lớp học, Mầm non, Giáo dục số, Công cụ AI, Khóa học và Bảng Âm thanh Trung tâm.
 * - Chỉ Quản trị viên (Admin) mới nhìn thấy nút "+ Tải Âm thanh", "✏️ Sửa", "🗑️ Xóa" kèm Hoàn tác 1 chạm.
 */
import { store } from '../store.js';
import { supabaseService } from '../services/supabaseClient.js';
import { resourceStorage } from '../services/resourceStorage.js';
import { isAppLinkAdmin } from './domainAppHub.js';
import { openAudioModal, extractCleanUrl, wirePasteLinkInput } from '../utils/portalMedia.js';
import { escapeHtml, openModal, showToast } from '../utils/ui.js';
import { iconSvg } from '../utils/icons.js';
import { undoManager } from '../utils/undoManager.js';

export const AUDIO_DOMAIN_CATEGORIES = [
  'Trò chơi',
  'Tiện ích lớp học',
  'Mầm non',
  'Giáo dục số',
  'Công cụ AI',
  'Khóa học',
  'Toàn hệ thống'
];

const AUDIO_CAT_HINTS = {
  'Trò chơi': { title: 'VD: Nhạc nền Vòng quay vui nhộn / Âm thanh Rung chuông vàng', desc: 'Dùng làm nhạc nền hoặc hiệu ứng cổ vũ khi tổ chức trò chơi lớp học.' },
  'Tiện ích lớp học': { title: 'VD: Nhạc nền thảo luận nhóm 5 phút / Chuông báo hết giờ', desc: 'Phát trực tiếp trên loa lớp khi hẹn giờ, chia nhóm hoặc giữ trật tự.' },
  'Mầm non': { title: 'VD: Nhạc vận động buổi sáng / Nhạc nền kể chuyện cho bé 3–6 tuổi', desc: 'Giai điệu vui tươi, dịu nhẹ phục vụ hoạt động giáo dục Mầm non.' },
  'Giáo dục số': { title: 'VD: File nghe Tiếng Anh Unit 1 / Đọc mẫu văn bản Ngữ văn', desc: 'Tài liệu âm thanh hỗ trợ giảng dạy trực tiếp trong tiết học.' },
  'Công cụ AI': { title: 'VD: Giọng đọc mẫu AI thuyết minh bài giảng / Nhạc nền video', desc: 'Âm thanh mẫu phục vụ dựng bài giảng điện tử và video AI.' },
  'Khóa học': { title: 'VD: Audio hướng dẫn thực hành nhanh cho giáo viên', desc: 'Tệp âm thanh tóm tắt nội dung tập huấn, nghe tiện lợi trên điện thoại.' },
  'Toàn hệ thống': { title: 'VD: Nhạc chào mừng sự kiện / Nhạc nền dùng chung toàn hệ thống', desc: 'Hiển thị và phát được từ Bảng Âm thanh Trung tâm ở mọi chuyên mục.' }
};

function normUrl(raw) {
  return extractCleanUrl(raw);
}

async function syncAudioLibraryToCloud() {
  if (!supabaseService.isConfigured()) return { ok: false, reason: 'local' };
  try {
    await supabaseService.adminSaveSiteSettings(store.getState().siteConfig);
    return { ok: true };
  } catch (err) {
    return { ok: false, reason: err?.message || 'Lỗi đồng bộ Supabase' };
  }
}

export function getSystemAudioList(category = 'Tất cả') {
  const list = store.getState().siteConfig?.customAudioLibrary || [];
  if (!category || category === 'Tất cả') return list;
  return list.filter((it) => it.category === category || it.category === 'Toàn hệ thống');
}

export function openAdminAudioModal({ presetCategory = 'Trò chơi', editingAudio = null, onSaved = null } = {}) {
  if (!isAppLinkAdmin()) {
    showToast('Chỉ Quản trị viên (Admin) mới có quyền cập nhật âm thanh cho toàn hệ thống!', 'error', 4500);
    return;
  }

  const isEdit = Boolean(editingAudio);
  const initCat = editingAudio?.category || (AUDIO_DOMAIN_CATEGORIES.includes(presetCategory) ? presetCategory : 'Trò chơi');
  const hint = AUDIO_CAT_HINTS[initCat] || AUDIO_CAT_HINTS['Toàn hệ thống'];
  let uploadedAudioMeta = editingAudio?.audioFileMeta ? { ...editingAudio.audioFileMeta } : null;

  openModal({
    title: isEdit ? `Chỉnh sửa Âm thanh: ${editingAudio.title}` : `Cập nhật Âm thanh hệ thống (${initCat})`,
    size: 'lg',
    bodyHtml: `
      <div class="notice notice-info mb-3" style="font-size:15px;">
        <strong>Quyền Quản trị viên (Admin):</strong> Tải tệp âm thanh (<code>.mp3</code>, <code>.wav</code> ≤ 50 MB) hoặc dán đường dẫn âm thanh (MP3 / Google Drive Audio). Hệ thống tự đồng bộ lên <strong>Supabase</strong> để toàn bộ giáo viên và học sinh cùng sử dụng.
      </div>
      <form id="admin-audio-form">
        <div class="grid-2">
          <div class="form-group">
            <label class="form-label">Tên bản âm thanh / Nhạc nền *</label>
            <input type="text" id="aa-title" class="form-control" value="${escapeHtml(editingAudio?.title || '')}" placeholder="${escapeHtml(hint.title)}" required />
          </div>
          <div class="form-group">
            <label class="form-label">Áp dụng cho hạng mục *</label>
            <select id="aa-cat" class="form-select">
              ${AUDIO_DOMAIN_CATEGORIES.map((c) => `<option value="${escapeHtml(c)}" ${initCat === c ? 'selected' : ''}>${escapeHtml(c)}</option>`).join('')}
            </select>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Mô tả ngắn công dụng</label>
          <input type="text" id="aa-desc" class="form-control" value="${escapeHtml(editingAudio?.desc || '')}" placeholder="${escapeHtml(hint.desc)}" />
        </div>

        <div class="card-soft mb-3" style="border:2px dashed var(--orange-500);border-radius:14px;background:#FFF7ED;padding:14px;">
          <strong style="color:var(--orange-700);display:block;margin-bottom:8px;">${iconSvg('volume2', 16)} Nguồn tệp Âm thanh (Chọn 1 trong 2 cách)</strong>
          <div class="form-group" style="margin-bottom:10px;">
            <label class="form-label">Cách 1: Dán đường dẫn âm thanh trực tuyến (Link .mp3 / .wav / Google Drive Audio)</label>
            <div class="flex gap-1">
              <input type="text" id="aa-url" class="form-control" value="${escapeHtml(editingAudio?.audioUrl || '')}" placeholder="VD: https://drive.google.com/file/d/.../view hoặc https://.../nhac-nen.mp3" autocomplete="off" />
              <button type="button" class="btn btn-gold btn-sm" id="aa-paste-url" style="white-space:nowrap;">📋 Dán Link</button>
            </div>
          </div>
          <div id="aa-inline-preview" style="display:none;margin-bottom:10px;"></div>

          <div class="flex flex-wrap items-center gap-2">
            <label class="btn btn-gold btn-sm" style="cursor:pointer;margin:0;">
              ${iconSvg('upload', 15)} Cách 2: Tải tệp Âm thanh từ máy (.mp3, .wav ≤ 50MB)
              <input type="file" id="aa-file" accept="audio/mpeg,audio/wav,audio/ogg,.mp3,.wav" style="display:none;" />
            </label>
            <button type="button" id="aa-test-btn" class="btn btn-secondary btn-sm" style="${editingAudio?.audioUrl || uploadedAudioMeta ? '' : 'display:none;'}">${iconSvg('play', 14)} Nghe thử</button>
            <button type="button" id="aa-clear-btn" class="btn btn-ghost btn-sm" style="${uploadedAudioMeta ? '' : 'display:none;'}">✕ Gỡ tệp</button>
          </div>

          <div id="aa-prog-wrap" style="display:none;margin-top:8px;">
            <div class="flex justify-between" style="font-size:13.5px;font-weight:700;color:var(--orange-700);margin-bottom:3px;">
              <span id="aa-prog-txt">Đang tải âm thanh...</span>
              <span id="aa-prog-pct">0%</span>
            </div>
            <div style="height:8px;border-radius:99px;background:#FFEDD5;overflow:hidden;">
              <div id="aa-prog-bar" style="height:100%;width:0%;background:linear-gradient(90deg,#EA580C,#F59E0B);transition:width 0.15s;"></div>
            </div>
          </div>

          <div id="aa-note" class="text-muted mt-1" style="font-size:13.5px;">
            ${uploadedAudioMeta
              ? `✓ Đã gắn tệp: <strong>${escapeHtml(uploadedAudioMeta.name)}</strong> (${escapeHtml(uploadedAudioMeta.sizeLabel || '')})${uploadedAudioMeta.storage === 'supabase' ? ' · ☁ Đã đồng bộ Cloud' : ' · 💾 Lưu cục bộ'}.`
              : 'Hỗ trợ tệp MP3 / WAV tải trực tiếp lên Supabase Storage hoặc link chia sẻ công khai Google Drive.'}
          </div>
        </div>

        <label class="flex items-center gap-2 mb-3" style="cursor:pointer;font-size:15px;">
          <input type="checkbox" id="aa-loop" ${editingAudio?.loop !== false ? 'checked' : ''} style="width:18px;height:18px;" />
          <span>🔁 Bật lặp lại liên tục khi phát (phù hợp cho Nhạc nền lớp học &amp; trò chơi)</span>
        </label>

        <div class="flex justify-end gap-2">
          <button type="button" class="btn btn-secondary btn-sm" id="aa-cancel">← Quay lại</button>
          <button type="submit" class="btn btn-primary btn-sm" id="aa-submit">${iconSvg('upload', 15)} ${isEdit ? 'Lưu thay đổi & Đồng bộ' : 'Xuất bản Âm thanh cho toàn hệ thống'}</button>
        </div>
      </form>
    `,
    onMount: (root, close) => {
      root.querySelector('#aa-cancel')?.addEventListener('click', close);

      const urlInput = root.querySelector('#aa-url');
      const noteEl = root.querySelector('#aa-note');
      const testBtn = root.querySelector('#aa-test-btn');
      const clearBtn = root.querySelector('#aa-clear-btn');
      const progWrap = root.querySelector('#aa-prog-wrap');
      const progTxt = root.querySelector('#aa-prog-txt');
      const progPct = root.querySelector('#aa-prog-pct');
      const progBar = root.querySelector('#aa-prog-bar');

      root.querySelector('#aa-cat')?.addEventListener('change', (e) => {
        const h = AUDIO_CAT_HINTS[e.target.value] || AUDIO_CAT_HINTS['Toàn hệ thống'];
        const tEl = root.querySelector('#aa-title');
        const dEl = root.querySelector('#aa-desc');
        if (tEl) tEl.placeholder = h.title;
        if (dEl) dEl.placeholder = h.desc;
      });

      const refreshBtns = () => {
        const hasAny = Boolean(normUrl(urlInput?.value) || uploadedAudioMeta);
        if (testBtn) testBtn.style.display = hasAny ? '' : 'none';
        if (clearBtn) clearBtn.style.display = uploadedAudioMeta ? '' : 'none';
      };
      urlInput?.addEventListener('input', refreshBtns);
      wirePasteLinkInput(urlInput, root.querySelector('#aa-paste-url'), refreshBtns);

      root.querySelector('#aa-file')?.addEventListener('change', async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const ext = resourceStorage.getFileExtension(file.name);
        if (!['mp3', 'wav'].includes(ext)) {
          showToast('Chỉ hỗ trợ tải tệp âm thanh .MP3 hoặc .WAV (≤ 50 MB), hoặc dán link Google Drive Audio.', 'warning', 4500);
          e.target.value = '';
          return;
        }
        if (progWrap) progWrap.style.display = 'block';
        if (progTxt) progTxt.textContent = `Đang tải "${file.name}"...`;
        try {
          const meta = await resourceStorage.storeFile(file, (pct) => {
            if (progPct) progPct.textContent = `${pct}%`;
            if (progBar) progBar.style.width = `${pct}%`;
          });
          uploadedAudioMeta = meta;
          if (meta.publicUrl && urlInput && !urlInput.value.trim()) urlInput.value = meta.publicUrl;
          if (noteEl) {
            noteEl.innerHTML = `✓ Đã tải tệp: <strong>${escapeHtml(meta.name)}</strong> (${escapeHtml(meta.sizeLabel)})${meta.storage === 'supabase' ? ' · ☁ Đã lưu trực tuyến Supabase!' : ' · 💾 Đã lưu cục bộ.'}`;
          }
          refreshBtns();
          showToast(`Đã tải âm thanh "${meta.name}" thành công!`, 'success');
        } catch (err) {
          showToast(`Tải âm thanh thất bại: ${err.message}`, 'error', 5000);
        } finally {
          setTimeout(() => { if (progWrap) progWrap.style.display = 'none'; }, 600);
          e.target.value = '';
        }
      });

      clearBtn?.addEventListener('click', () => {
        if (uploadedAudioMeta?.publicUrl && urlInput?.value.trim() === uploadedAudioMeta.publicUrl) urlInput.value = '';
        uploadedAudioMeta = null;
        if (noteEl) noteEl.textContent = 'Đã gỡ tệp âm thanh. Bạn có thể chọn tệp khác hoặc dán đường dẫn.';
        refreshBtns();
      });

      testBtn?.addEventListener('click', () => {
        const u = normUrl(urlInput?.value) || uploadedAudioMeta?.publicUrl || '';
        const box = root.querySelector('#aa-inline-preview');
        if (box && u && /^https?:\/\//i.test(u)) {
          box.style.display = 'block';
          const drv = /drive\.google\.com\/file\/d\/([A-Za-z0-9_-]+)/i.exec(u);
          box.innerHTML = drv
            ? `<iframe src="https://drive.google.com/file/d/${escapeHtml(drv[1])}/preview" style="width:100%;height:96px;border:1.5px solid var(--border-orange);border-radius:10px;"></iframe>`
            : `<audio controls autoplay ${root.querySelector('#aa-loop')?.checked ? 'loop' : ''} style="width:100%;"><source src="${escapeHtml(u)}" /></audio>`;
        } else {
          showToast('Tệp âm thanh đã sẵn sàng — bấm Xuất bản để nghe trên toàn hệ thống!', 'info');
        }
      });

      root.querySelector('#admin-audio-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!isAppLinkAdmin()) return;
        const title = root.querySelector('#aa-title').value.trim();
        const category = root.querySelector('#aa-cat').value;
        const desc = root.querySelector('#aa-desc').value.trim();
        const finalUrl = normUrl(urlInput?.value) || uploadedAudioMeta?.publicUrl || '';
        const loop = Boolean(root.querySelector('#aa-loop')?.checked);

        if (!title || (!finalUrl && !uploadedAudioMeta)) {
          showToast('Vui lòng nhập Tên bản âm thanh và tải tệp MP3/WAV hoặc dán link âm thanh!', 'warning');
          return;
        }

        const item = {
          id: editingAudio?.id || ('aud-' + Date.now()),
          title,
          category,
          desc: desc || `Âm thanh / Nhạc nền cho mục ${category}.`,
          audioUrl: finalUrl,
          audioFileMeta: uploadedAudioMeta || null,
          loop,
          updatedAt: new Date().toISOString(),
          createdAt: editingAudio?.createdAt || new Date().toISOString()
        };

        const prevSnap = editingAudio ? JSON.parse(JSON.stringify(editingAudio)) : null;
        store.update((s) => {
          if (!Array.isArray(s.siteConfig.customAudioLibrary)) s.siteConfig.customAudioLibrary = [];
          const idx = s.siteConfig.customAudioLibrary.findIndex((x) => x.id === item.id);
          if (idx >= 0) s.siteConfig.customAudioLibrary[idx] = item;
          else s.siteConfig.customAudioLibrary.unshift(item);
        });

        const synced = await syncAudioLibraryToCloud();
        if (prevSnap) {
          undoManager.push({
            label: `Sửa âm thanh "${prevSnap.title}"`,
            restore: async () => {
              store.update((s) => {
                const idx = (s.siteConfig.customAudioLibrary || []).findIndex((x) => x.id === prevSnap.id);
                if (idx >= 0) s.siteConfig.customAudioLibrary[idx] = prevSnap;
              });
              await syncAudioLibraryToCloud();
            }
          });
        }

        close();
        showToast(
          `${isEdit ? 'Đã cập nhật' : 'Đã xuất bản'} âm thanh "${title}" cho mục "${category}"${synced.ok ? ' ☁ (Đã đồng bộ toàn hệ thống!)' : '.'}`,
          'success',
          4600
        );
        if (typeof onSaved === 'function') onSaved(item);
      });
    }
  });
}

export function renderDomainAudioSection({ category, title = '', subtitle = '' }) {
  const admin = isAppLinkAdmin();
  const list = getSystemAudioList(category);
  if (!admin && list.length === 0) return '';

  const heading = title || `Kho Âm thanh & Nhạc nền — ${category}`;
  const sub = subtitle || `Âm thanh, nhạc nền & thuyết minh cho mục ${category} do Quản trị viên (Admin) cập nhật cho toàn hệ thống.`;

  return `
    <section class="card mb-3 domain-audio-hub" data-domain-audio="${escapeHtml(category)}" style="border:1.5px solid #F59E0B;border-radius:16px;background:linear-gradient(135deg,#FFFBEB 0%,#FFFFFF 65%);">
      <div class="flex justify-between items-center flex-wrap gap-2" style="padding-bottom:10px;border-bottom:1.5px dashed #FDBA74;">
        <div>
          <div class="flex items-center gap-2 flex-wrap mb-1">
            <span class="badge badge-featured">${iconSvg('volume2', 13)} Âm thanh · Nhạc nền hệ thống</span>
            <span class="badge badge-free">${list.length} bản âm thanh</span>
            ${admin ? `<span class="badge badge-pro">${iconSvg('shield', 12)} Chỉ Admin cập nhật</span>` : ''}
          </div>
          <h3 style="margin:2px 0;color:#B45309;font-size:20px;">${escapeHtml(heading)}</h3>
          <p class="text-muted" style="margin:0;font-size:14.5px;">${escapeHtml(sub)}</p>
        </div>
        ${admin ? `
          <button type="button" class="btn btn-gold btn-sm domain-audio-add-btn" data-acat="${escapeHtml(category)}">
            ${iconSvg('upload', 15)} + Tải Âm thanh cho mục này (Admin)
          </button>
        ` : ''}
      </div>

      ${list.length ? `
        <div class="grid-3 mt-2">
          ${list.map((tr) => `
            <article class="card-soft" style="background:#FFFFFF;border:1.5px solid var(--border-orange);display:flex;flex-direction:column;justify-content:space-between;gap:8px;padding:12px 14px;">
              <div>
                <div class="flex justify-between items-center gap-1 mb-1">
                  <span class="badge badge-featured" style="font-size:12.5px;">${escapeHtml(tr.category)}</span>
                  ${tr.loop ? `<span class="badge badge-free" style="font-size:12px;">🔁 Lặp nền</span>` : ''}
                </div>
                <strong style="color:var(--orange-700);font-size:16.5px;display:block;margin-bottom:3px;">🔊 ${escapeHtml(tr.title)}</strong>
                <div class="text-muted" style="font-size:14px;">${escapeHtml(tr.desc || '')}</div>
              </div>
              <div>
                <button type="button" class="btn btn-primary btn-sm w-full daud-play" data-id="${escapeHtml(tr.id)}">${iconSvg('play', 14)} Nghe / Phát âm thanh</button>
                ${admin ? `
                  <div class="card-admin-ops">
                    <span style="font-size:12px;font-weight:700;color:#9A3412;">Admin:</span>
                    <button type="button" class="btn btn-ghost btn-sm daud-edit" data-id="${escapeHtml(tr.id)}">✏️ Sửa</button>
                    <button type="button" class="btn btn-danger btn-sm daud-del" data-id="${escapeHtml(tr.id)}">🗑️ Xóa</button>
                  </div>
                ` : ''}
              </div>
            </article>
          `).join('')}
        </div>
      ` : `
        <div class="text-center mt-2" style="padding:12px;border:1.5px dashed #F59E0B;border-radius:12px;background:rgba(255,255,255,0.75);">
          <div class="text-muted" style="font-size:14.5px;margin-bottom:8px;">Chỉ mình bạn (Admin) thấy khung trống này. Bấm nút bên dưới để tải tệp <strong>MP3 / WAV</strong> hoặc dán link nhạc nền cho mục <strong>"${escapeHtml(category)}"</strong>.</div>
          <button type="button" class="btn btn-gold btn-sm domain-audio-add-btn" data-acat="${escapeHtml(category)}">${iconSvg('plus', 14)} + Tải Âm thanh đầu tiên</button>
        </div>
      `}
    </section>
  `;
}

export function bindDomainAudioSection(container, { category, onChanged }) {
  const sec = container.querySelector(`[data-domain-audio="${category}"]`);
  if (!sec) return;

  const findTrack = (id) => (store.getState().siteConfig?.customAudioLibrary || []).find((x) => x.id === id);

  sec.querySelectorAll('.daud-play').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tr = findTrack(btn.dataset.id);
      if (!tr) return;
      openAudioModal({
        title: tr.title,
        audioUrl: tr.audioUrl || '',
        audioFileMeta: tr.audioFileMeta || null,
        desc: tr.desc,
        loop: Boolean(tr.loop)
      });
    });
  });

  if (!isAppLinkAdmin()) return;

  sec.querySelectorAll('.domain-audio-add-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      openAdminAudioModal({ presetCategory: btn.dataset.acat || category, onSaved: onChanged });
    });
  });

  sec.querySelectorAll('.daud-edit').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tr = findTrack(btn.dataset.id);
      if (tr) openAdminAudioModal({ presetCategory: tr.category || category, editingAudio: tr, onSaved: onChanged });
    });
  });

  sec.querySelectorAll('.daud-del').forEach((btn) => {
    btn.addEventListener('click', async () => {
      if (!isAppLinkAdmin()) return;
      const tr = findTrack(btn.dataset.id);
      if (!tr || !confirm(`Xóa bản âm thanh "${tr.title}" khỏi toàn hệ thống?`)) return;
      const snap = JSON.parse(JSON.stringify(tr));
      store.update((s) => {
        s.siteConfig.customAudioLibrary = (s.siteConfig.customAudioLibrary || []).filter((x) => x.id !== tr.id);
      });
      await syncAudioLibraryToCloud();
      undoManager.push({
        label: `Xóa âm thanh "${snap.title}"`,
        restore: async () => {
          store.update((s) => {
            if (!Array.isArray(s.siteConfig.customAudioLibrary)) s.siteConfig.customAudioLibrary = [];
            s.siteConfig.customAudioLibrary.unshift(snap);
          });
          await syncAudioLibraryToCloud();
        }
      });
      showToast(`Đã xóa âm thanh "${tr.title}". Bấm "↩ Hoàn tác" nếu muốn khôi phục!`, 'info');
      if (typeof onChanged === 'function') onChanged();
    });
  });
}
