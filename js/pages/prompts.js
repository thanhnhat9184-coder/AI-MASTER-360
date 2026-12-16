/**
 * AI MASTER 360 - Mảng 7: KHO PROMPT & SKILL AI (Hỗ trợ Admin Thêm · Sửa · Xóa · Hoàn tác trực tiếp)
 */
import { store } from '../store.js';
import { escapeHtml, copyToClipboard, showToast, openModal } from '../utils/ui.js';
import { exportTextFile } from '../utils/export.js';
import { isAppLinkAdmin, renderDomainAppSection, bindDomainAppSection } from '../components/domainAppHub.js';
import { undoManager } from '../utils/undoManager.js';

export function renderPromptsPage(container) {
  let q = '';
  let cat = 'Tất cả';

  function openPromptEditModal(existing = null) {
    if (!isAppLinkAdmin()) {
      showToast('Chỉ Quản trị viên (Admin) mới có quyền thêm/sửa Prompt!', 'error');
      return;
    }
    const isEdit = Boolean(existing);
    openModal({
      title: isEdit ? `Chỉnh sửa Prompt: ${existing.name}` : 'Thêm Prompt / Skill AI mới',
      size: 'lg',
      bodyHtml: `
        <form id="prompt-edit-form">
          <div class="grid-2">
            <div class="form-group">
              <label class="form-label">Tên Prompt / Skill *</label>
              <input type="text" id="pe-name" class="form-control" value="${escapeHtml(existing?.name || '')}" placeholder="VD: Prompt Soạn Giáo án 5512 chuẩn GDPT 2018" required />
            </div>
            <div class="form-group">
              <label class="form-label">Chuyên mục</label>
              <input type="text" id="pe-cat" class="form-control" value="${escapeHtml(existing?.category || 'Giáo dục số')}" placeholder="VD: Giáo dục số, Hành chính, Video, Ảnh AI..." required />
            </div>
          </div>
          <div class="grid-2">
            <div class="form-group">
              <label class="form-label">Phiên bản</label>
              <input type="text" id="pe-ver" class="form-control" value="${escapeHtml(existing?.version || 'v1.0')}" />
            </div>
            <div class="form-group">
              <label class="form-label">Trạng thái phí</label>
              <select id="pe-paid" class="form-select">
                <option value="0" ${!existing?.isPaid ? 'selected' : ''}>Miễn phí</option>
                <option value="1" ${existing?.isPaid ? 'selected' : ''}>Nâng cao / Trả phí</option>
              </select>
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Mô tả ngắn</label>
            <input type="text" id="pe-desc" class="form-control" value="${escapeHtml(existing?.desc || '')}" placeholder="Nêu rõ công dụng của câu lệnh..." required />
          </div>
          <div class="form-group">
            <label class="form-label">Hướng dẫn sử dụng</label>
            <input type="text" id="pe-guide" class="form-control" value="${escapeHtml(existing?.guide || '')}" placeholder="VD: Dán vào Gemini / ChatGPT rồi thay tên môn học và bài dạy..." />
          </div>
          <div class="form-group">
            <label class="form-label">Nội dung câu lệnh Prompt *</label>
            <textarea id="pe-prompt" class="form-textarea" style="min-height:140px;" placeholder="Nhập nội dung câu lệnh chuẩn..." required>${escapeHtml(existing?.prompt || '')}</textarea>
          </div>
          <div class="flex justify-end gap-2 mt-2">
            <button type="button" class="btn btn-secondary btn-sm" id="pe-cancel">← Quay lại</button>
            <button type="submit" class="btn btn-primary btn-sm">💾 ${isEdit ? 'Lưu thay đổi' : 'Thêm Prompt ngay'}</button>
          </div>
        </form>
      `,
      onMount: (root, close) => {
        root.querySelector('#pe-cancel')?.addEventListener('click', close);
        root.querySelector('#prompt-edit-form')?.addEventListener('submit', (e) => {
          e.preventDefault();
          const item = {
            id: existing?.id || ('pr-' + Date.now()),
            name: root.querySelector('#pe-name').value.trim(),
            category: root.querySelector('#pe-cat').value.trim() || 'Giáo dục số',
            version: root.querySelector('#pe-ver').value.trim() || 'v1.0',
            isPaid: root.querySelector('#pe-paid').value === '1',
            desc: root.querySelector('#pe-desc').value.trim(),
            guide: root.querySelector('#pe-guide').value.trim(),
            prompt: root.querySelector('#pe-prompt').value.trim()
          };
          const prevSnap = existing ? JSON.parse(JSON.stringify(existing)) : null;
          store.update((s) => {
            if (!Array.isArray(s.prompts)) s.prompts = [];
            const idx = s.prompts.findIndex((x) => x.id === item.id);
            if (idx >= 0) s.prompts[idx] = item;
            else s.prompts.unshift(item);
          });
          if (prevSnap) {
            undoManager.push({
              label: `Sửa Prompt "${prevSnap.name}"`,
              restore: () => {
                store.update((s) => {
                  const idx = s.prompts.findIndex((x) => x.id === prevSnap.id);
                  if (idx >= 0) s.prompts[idx] = prevSnap;
                });
              }
            });
          }
          close();
          showToast(isEdit ? `Đã cập nhật Prompt "${item.name}"!` : `Đã thêm Prompt "${item.name}"!`, 'success');
          render();
        });
      }
    });
  }

  function render() {
    const admin = isAppLinkAdmin();
    const prompts = store.getState().prompts || [];
    const cats = ['Tất cả', ...new Set(prompts.map((p) => p.category))];
    const filtered = prompts.filter((p) => {
      const okC = cat === 'Tất cả' || p.category === cat;
      const okQ = !q || `${p.name} ${p.desc} ${p.prompt} ${p.category}`.toLowerCase().includes(q.toLowerCase());
      return okC && okQ;
    });

    container.innerHTML = `
      <div class="container">
        <section class="page-banner">
          <div>
            <h1>✨ KHO PROMPT & SKILL AI CHUYÊN NGHIỆP</h1>
            <p>Thư viện câu lệnh chuẩn hóa cho Giáo án, Slide, Đề thi 7991, SKKN, Văn bản Hành chính, Video, Ảnh Doanh nhân/Nàng thơ và Lập trình trò chơi HTML.</p>
          </div>
          ${admin ? `<button type="button" id="pr-add-btn" class="btn btn-gold btn-sm">➕ Thêm Prompt / Skill mới (Admin)</button>` : ''}
        </section>

        ${renderDomainAppSection({
          category: 'Kho Prompt & Skill',
          title: 'Kho Link App & Gem / Skill ngoài — Kho Prompt & Skill',
          subtitle: 'Các liên kết Gemini Gem, GPTs, Claude Skill và App Prompt do Quản trị viên (Admin) tuyển chọn.'
        })}

        <div class="filter-bar">
          <div class="search-input-wrap">
            <input type="search" id="pr-q" class="form-control" value="${escapeHtml(q)}" placeholder="Tìm Prompt hoặc Skill (VD: 7991, SKKN, Slide, NĐ 30, Video)..." />
          </div>
          <select id="pr-cat" class="form-select" style="width:220px;">
            ${cats.map((c) => `<option ${cat === c ? 'selected' : ''}>${escapeHtml(c)}</option>`).join('')}
          </select>
        </div>

        <div class="grid-2">
          ${filtered.map((p) => `
            <article class="card">
              <div class="flex justify-between items-center flex-wrap gap-1 mb-1">
                <span class="badge badge-new">${escapeHtml(p.category)}</span>
                <div class="flex gap-1">
                  <span class="badge ${p.isPaid ? 'badge-pro' : 'badge-free'}">${p.isPaid ? 'Nâng cao' : 'Miễn phí'}</span>
                  <span class="badge badge-featured">${escapeHtml(p.version || 'v1.0')}</span>
                </div>
              </div>
              <h3 style="color:var(--orange-700);margin:6px 0;">${escapeHtml(p.name)}</h3>
              <p style="font-size:16.5px;">${escapeHtml(p.desc)}</p>
              <p class="text-muted" style="font-size:15.5px;"><strong>Hướng dẫn:</strong> ${escapeHtml(p.guide || '')}</p>
              <div class="form-group">
                <textarea class="form-textarea" style="min-height:125px;font-size:15.5px;background:var(--surface-alt);" readonly>${escapeHtml(p.prompt)}</textarea>
              </div>
              <div class="flex flex-wrap gap-2">
                <button type="button" class="btn btn-primary btn-sm pr-copy" data-id="${escapeHtml(p.id)}">📋 Sao chép Prompt</button>
                <button type="button" class="btn btn-gold btn-sm pr-dl" data-id="${escapeHtml(p.id)}">📥 Tải về (.txt)</button>
                <a href="https://gemini.google.com/" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">🚀 Mở Gemini</a>
              </div>
              ${admin ? `
                <div class="card-admin-ops">
                  <span style="font-size:12.5px;font-weight:700;color:#9A3412;">Admin:</span>
                  <button type="button" class="btn btn-ghost btn-sm pr-edit" data-id="${escapeHtml(p.id)}">✏️ Sửa</button>
                  <button type="button" class="btn btn-danger btn-sm pr-del" data-id="${escapeHtml(p.id)}">🗑️ Xóa</button>
                </div>
              ` : ''}
            </article>
          `).join('')}
        </div>
      </div>
    `;

    bindDomainAppSection(container, { category: 'Kho Prompt & Skill', onChanged: render });

    container.querySelector('#pr-add-btn')?.addEventListener('click', () => openPromptEditModal(null));
    container.querySelector('#pr-q')?.addEventListener('input', (e) => { q = e.target.value; render(); });
    container.querySelector('#pr-cat')?.addEventListener('change', (e) => { cat = e.target.value; render(); });

    container.querySelectorAll('.pr-copy').forEach((b) => {
      b.addEventListener('click', () => {
        const p = prompts.find((x) => x.id === b.dataset.id);
        if (p) copyToClipboard(p.prompt, `Đã sao chép "${p.name}"!`);
      });
    });

    container.querySelectorAll('.pr-dl').forEach((b) => {
      b.addEventListener('click', () => {
        const p = prompts.find((x) => x.id === b.dataset.id);
        if (!p) return;
        exportTextFile(`${p.id}-prompt.txt`, `${p.name} (${p.version})\n\nHƯỚNG DẪN:\n${p.guide}\n\nCÂU LỆNH MẪU:\n${p.prompt}`);
        store.recordDownload();
        showToast('Đã tải tệp câu lệnh (.txt)!', 'success');
      });
    });

    if (admin) {
      container.querySelectorAll('.pr-edit').forEach((b) => {
        b.addEventListener('click', () => {
          const p = prompts.find((x) => x.id === b.dataset.id);
          if (p) openPromptEditModal(p);
        });
      });

      container.querySelectorAll('.pr-del').forEach((b) => {
        b.addEventListener('click', () => {
          const p = prompts.find((x) => x.id === b.dataset.id);
          if (!p || !confirm(`Xóa Prompt "${p.name}"?`)) return;
          const snap = JSON.parse(JSON.stringify(p));
          store.update((s) => { s.prompts = (s.prompts || []).filter((x) => x.id !== p.id); });
          undoManager.push({
            label: `Xóa Prompt "${snap.name}"`,
            restore: () => { store.update((s) => { s.prompts.unshift(snap); }); }
          });
          showToast(`Đã xóa Prompt "${p.name}". Bấm "↩ Hoàn tác" nếu muốn khôi phục!`, 'info');
          render();
        });
      });
    }
  }

  render();
}
