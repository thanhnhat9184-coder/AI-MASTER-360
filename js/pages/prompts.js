/**
 * AI MASTER 360 - Mảng 7: KHO PROMPT & SKILL AI
 */
import { store } from '../store.js';
import { escapeHtml, copyToClipboard, showToast } from '../utils/ui.js';
import { exportTextFile } from '../utils/export.js';
import { isAppLinkAdmin, renderDomainAppSection, bindDomainAppSection } from '../components/domainAppHub.js';

export function renderPromptsPage(container) {
  let q = '';
  let cat = 'Tất cả';

  function render() {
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
          ${isAppLinkAdmin() ? `<a href="#quan-tri" class="btn btn-gold btn-sm">➕ Quản lý Prompt/Skill (Admin)</a>` : ''}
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
            </article>
          `).join('')}
        </div>
      </div>
    `;

    bindDomainAppSection(container, { category: 'Kho Prompt & Skill', onChanged: render });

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
  }

  render();
}
