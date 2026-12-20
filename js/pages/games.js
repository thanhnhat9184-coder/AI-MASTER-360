/**
 * AI MASTER 360 - Mảng 2: THƯ VIỆN TRÒ CHƠI GIÁO DỤC TƯƠNG TÁC
 * Đầy đủ 14 trò chơi trọng tâm với engine chơi thực tế riêng biệt + toàn bộ kho 41 trò chơi:
 * - Thiết lập riêng ngay trong từng trò chơi (câu hỏi, đáp án, tải ảnh câu hỏi/tranh bí mật, thời gian 5–60s)
 * - Lưu bộ câu hỏi bền vững vào localStorage & Tải trò chơi HTML chạy ngoại tuyến
 * - Âm thanh Web Audio (đúng, sai, đếm ngược, hết giờ, chiến thắng), pháo hoa, toàn màn hình thực sự
 * - Quy tắc bắt buộc: Có nút Bắt đầu sau khi chọn thời gian; hết giờ KHÔNG tự mở đáp án hay mảnh ghép.
 */
import { store } from '../store.js';
import { RANDOM_GAMES, REVIEW_GAMES } from '../data/catalog.js';
import { audioManager, soundEngine } from '../utils/audio.js';
import { openAudioControlPanel } from '../components/audioPanel.js';
import { escapeHtml, showToast, launchFireworks, toggleFullscreen, openModal } from '../utils/ui.js';
import { undoManager } from '../utils/undoManager.js';
import { exportTextFile, generateOfflineWheelHtml, generateOfflineQuizHtml } from '../utils/export.js';
import { renderDomainAppSection, bindDomainAppSection } from '../components/domainAppHub.js';
import { renderDomainAudioSection, bindDomainAudioSection } from '../components/domainAudioHub.js';
import {
  mountSpotlightNameEngine,
  mountMillionaireEngine,
  mountTugOfWarEngine,
  mountCrosswordEngine,
  mountStageRevealEngine,
  mountInteractiveBoardEngine
} from './gameEnginesExtra.js';
import {
  mountMinesweeperEngine,
  mountFillBlankEngine,
  mountSentenceOrderEngine,
  mountClassifyEngine,
  mountTargetPopEngine
} from './gameEnginesInteractive.js';

const DEFAULT_MEMORY_PAIRS = [
  ['Việt Nam', 'Hà Nội'], ['Nhật Bản', 'Tokyo'],
  ['v = s / t', 'Công thức Tốc độ'], ['H₂O', 'Nước tinh khiết'],
  ['O₂', 'Khí Oxy'], ['NĐ 30/2020', 'Thể thức Văn bản']
];

export function renderGamesPage(container, params = {}) {
  const allGames = [...RANDOM_GAMES, ...REVIEW_GAMES];
  const featured14 = allGames.filter((g) => g.featured14);

  let activeTab = params.tab || 'featured14';
  let activeGame = params.game ? allGames.find((g) => g.id === params.game) : null;
  let showInlineSetup = false;
  let defaultThinkTime = 15;
  let teamScores = [
    { name: 'Đội Cam', score: 0 },
    { name: 'Đội Vàng', score: 0 },
    { name: 'Đội Xanh', score: 0 }
  ];
  let activeInterval = null;

  const cleanupTimers = () => {
    if (activeInterval) { clearInterval(activeInterval); activeInterval = null; }
  };

  const getStudents = () => store.getState().gameStorage?.students || [];
  const getQuestions = () => store.getState().gameStorage?.questions || [];
  const getCrossword = () => store.getState().gameStorage?.crossword || { keyword: 'TRI THỨC', rows: [] };
  const getRevealImage = () => store.getState().gameStorage?.revealImage || './assets/images/hero-ecosystem.jpg';

  function downloadGameOffline(game) {
    const isNameGame = ['wheel', 'spotlight', 'box', 'pair', 'dice'].includes(game.engine) || game.engine.startsWith('race-');
    const html = isNameGame
      ? generateOfflineWheelHtml(game.name, getStudents())
      : generateOfflineQuizHtml(game.name, getQuestions(), defaultThinkTime);
    exportTextFile(`tro-choi-${game.id}.html`, html, 'text/html;charset=utf-8');
    store.recordDownload();
    showToast(`Đã tải xuống trò chơi ngoại tuyến "${game.name}" (.html)!`, 'success');
  }

  function renderMain() {
    cleanupTimers();
    if (activeGame) {
      renderGameArena(activeGame);
      return;
    }

    container.innerHTML = `
      <div class="container">
        <section class="page-banner">
          <div>
            <h1>🎡 THƯ VIỆN TRÒ CHƠI GIÁO DỤC TƯƠNG TÁC (CHẠY TRỰC TIẾP)</h1>
            <p>14 trò chơi trọng tâm có giao diện chơi & thiết lập riêng biệt (Vòng quay, Đua vịt, Gọi tên, Rung chuông vàng, Ai là triệu phú, Kéo co, Ô chữ, Mảnh ghép, Tấm màn, Hộp quà, Đua sao, Hang bí mật, Hái hoa, Đua xe kiến thức) — Miễn phí 100%, không cần API AI.</p>
          </div>
          <div class="flex gap-2 flex-wrap">
            <button type="button" class="btn btn-gold btn-sm" id="btn-open-audio-panel">🔊 Bảng Âm thanh &amp; Nhạc nền (26)</button>
            <button type="button" class="btn btn-secondary btn-sm" id="btn-toggle-global-sound">${soundEngine.isEnabled() ? '🔊 Âm thanh: BẬT' : '🔇 Âm thanh: TẮT'}</button>
            <a href="#tien-ich-lop-hoc" class="btn btn-secondary btn-sm">⏱️ Mở Tiện ích lớp học</a>
          </div>
        </section>

        <div class="notice notice-info">
          ✅ <strong>Chuẩn sư phạm lớp học:</strong> Mọi trò chơi đều có nút <strong>⚙️ Thiết lập riêng</strong> (nhập câu hỏi, ảnh, thời gian 5–60s, lưu bộ câu hỏi bền vững), nút <strong>▶ Bắt đầu</strong>, âm thanh + pháo hoa, chế độ <strong>Toàn màn hình</strong>, <strong>không tự mở đáp án/mảnh ghép khi hết giờ</strong> và tải tệp <strong>HTML ngoại tuyến</strong>.
        </div>

        ${renderDomainAppSection({
          category: 'Trò chơi',
          title: 'Kho Link App Trò chơi ngoài — Trò chơi Giáo dục',
          subtitle: 'Các đường dẫn trò chơi tương tác (Wordwall, Quizizz, Kahoot, Web Game HTML5, Mã QR) do Admin tải lên cho giáo viên.'
        })}

        ${renderDomainAudioSection({
          category: 'Trò chơi',
          title: '🔊 Ô Âm thanh & Nhạc nền — Trò chơi Giáo dục',
          subtitle: 'Nhạc nền vui nhộn, âm thanh cổ vũ, đồng hồ và hiệu ứng trò chơi do Admin cập nhật cho toàn hệ thống.'
        })}

        <div class="tabs-bar">
          <button type="button" class="tab-btn ${activeTab === 'featured14' ? 'active' : ''}" data-gtab="featured14">⭐ 14 Trò chơi Trọng tâm (${featured14.length})</button>
          <button type="button" class="tab-btn ${activeTab === 'random' ? 'active' : ''}" data-gtab="random">🎡 Gọi tên ngẫu nhiên (${RANDOM_GAMES.length})</button>
          <button type="button" class="tab-btn ${activeTab === 'review' ? 'active' : ''}" data-gtab="review">🏆 Ôn tập kiến thức (${REVIEW_GAMES.length})</button>
          <button type="button" class="tab-btn ${activeTab === 'editor' ? 'active' : ''}" data-gtab="editor">✏️ Kho Câu hỏi & Danh sách lớp (${getQuestions().length} câu)</button>
        </div>

        <div id="games-content"></div>
      </div>
    `;

    bindDomainAppSection(container, { category: 'Trò chơi', onChanged: renderMain });
    bindDomainAudioSection(container, { category: 'Trò chơi', onChanged: renderMain });

    container.querySelector('#btn-open-audio-panel')?.addEventListener('click', () => {
      audioManager.playClick();
      openAudioControlPanel();
    });
    container.querySelector('#btn-toggle-global-sound')?.addEventListener('click', () => {
      soundEngine.setEnabled(!soundEngine.isEnabled());
      renderMain();
    });
    container.querySelectorAll('[data-gtab]').forEach((b) => {
      b.addEventListener('click', () => { activeTab = b.dataset.gtab; renderMain(); });
    });

    const content = container.querySelector('#games-content');
    if (activeTab === 'editor') {
      renderGlobalQuestionEditor(content);
      return;
    }

    const list = activeTab === 'featured14' ? featured14 : activeTab === 'random' ? RANDOM_GAMES : REVIEW_GAMES;
    content.innerHTML = `
      <div class="grid-auto">
        ${list.map((g) => `
          <article class="tool-card">
            <div>
              <div class="tool-card-top">
                <div class="tool-icon-box" style="background:#FFEDD5;">${g.icon}</div>
                <div class="tool-badges">
                  <span class="badge badge-free">Chơi trực tiếp</span>
                  <span class="badge badge-browser">⚡ Không cần API</span>
                </div>
              </div>
              <h3 class="tool-title">${escapeHtml(g.name)}</h3>
              <p class="tool-desc">${escapeHtml(g.desc)}</p>
            </div>
            <div class="tool-actions">
              <button type="button" class="btn btn-primary btn-sm btn-start play-game-btn" data-gid="${g.id}">▶ Chơi ngay</button>
              <button type="button" class="btn btn-gold btn-sm dl-offline-btn" data-gid="${g.id}" title="Tải bản HTML ngoại tuyến">📥 HTML</button>
            </div>
          </article>
        `).join('')}
      </div>
    `;

    content.querySelectorAll('.play-game-btn').forEach((b) => {
      b.addEventListener('click', () => {
        activeGame = allGames.find((x) => x.id === b.dataset.gid);
        showInlineSetup = false;
        store.recordHistory(`Trò chơi: ${activeGame.name}`, `#tro-choi?game=${activeGame.id}`, 'Trò chơi giáo dục');
        renderMain();
      });
    });
    content.querySelectorAll('.dl-offline-btn').forEach((b) => {
      b.addEventListener('click', () => {
        const g = allGames.find((x) => x.id === b.dataset.gid);
        if (g) downloadGameOffline(g);
      });
    });
  }

  /* ==================== PER-GAME INLINE SETUP PANEL ==================== */
  function renderInlineSetupPanel(setupEl, game) {
    const isNameGame = ['wheel', 'spotlight', 'box', 'pair', 'dice'].includes(game.engine) || game.engine.startsWith('race-');
    const isCrossword = game.engine === 'crossword';
    const isReveal = ['puzzle', 'curtain', 'cave-doors'].includes(game.engine);
    const qs = getQuestions();
    const cw = getCrossword();

    setupEl.innerHTML = `
      <div class="card mb-3" style="background:var(--surface-alt);border:2px solid var(--orange-600);">
        <div class="flex justify-between items-center flex-wrap gap-2 mb-2">
          <h3 style="margin:0;color:var(--orange-700);">⚙️ Thiết lập riêng cho "${escapeHtml(game.name)}" (Lưu tự động vào máy)</h3>
          <button type="button" class="btn btn-secondary btn-sm" id="stp-close">✕ Đóng thiết lập</button>
        </div>

        ${isNameGame ? `
          <div class="form-group">
            <label class="form-label">Danh sách học sinh / tên tay đua (mỗi dòng 1 tên)</label>
            <textarea id="stp-students" class="form-textarea" style="min-height:130px;">${escapeHtml(getStudents().join('\n'))}</textarea>
          </div>
          <div class="flex flex-wrap gap-2">
            <button type="button" class="btn btn-primary btn-sm" id="stp-save-st">💾 Lưu danh sách lớp</button>
            <button type="button" class="btn btn-secondary btn-sm" id="stp-from-hr">📥 Nạp từ Sổ Chủ nhiệm</button>
          </div>
        ` : isCrossword ? `
          <div class="form-group">
            <label class="form-label">Từ khóa bí mật (cột dọc)</label>
            <input type="text" id="stp-cw-kw" class="form-control" value="${escapeHtml(cw.keyword)}" />
          </div>
          <div class="form-group">
            <label class="form-label">Danh sách hàng ngang (mỗi dòng: Đáp án | Câu hỏi gợi ý)</label>
            <textarea id="stp-cw-rows" class="form-textarea" style="min-height:140px;">${escapeHtml(cw.rows.map((r) => `${r.answer} | ${r.clue}`).join('\n'))}</textarea>
          </div>
          <button type="button" class="btn btn-primary btn-sm" id="stp-save-cw">💾 Lưu bộ Ô chữ bí mật</button>
        ` : `
          <div class="grid-3 mb-2">
            <div class="form-group">
              <label class="form-label">Thời gian suy nghĩ mặc định</label>
              <select id="stp-time" class="form-select">
                ${[5, 10, 15, 20, 30, 45, 60].map((s) => `<option value="${s}" ${defaultThinkTime === s ? 'selected' : ''}>${s} giây</option>`).join('')}
              </select>
            </div>
            ${isReveal ? `
              <div class="form-group" style="grid-column:span 2;">
                <label class="form-label">Tải ảnh bức tranh bí mật riêng (thay cho ảnh mặc định)</label>
                <input type="file" id="stp-reveal-img" class="form-control" accept="image/*" />
              </div>
            ` : ''}
          </div>

          <form id="stp-add-q" class="card-soft mb-2" style="background:var(--surface);">
            <h4 style="margin-bottom:8px;">➕ Thêm câu hỏi mới vào bộ câu hỏi (${qs.length} câu hiện có)</h4>
            <div class="form-group"><label class="form-label">Nội dung câu hỏi</label><input type="text" id="sq-q" class="form-control" required /></div>
            <div class="grid-4">
              <div class="form-group"><label class="form-label">Đáp án A</label><input type="text" id="sq-a" class="form-control" required /></div>
              <div class="form-group"><label class="form-label">Đáp án B</label><input type="text" id="sq-b" class="form-control" required /></div>
              <div class="form-group"><label class="form-label">Đáp án C</label><input type="text" id="sq-c" class="form-control" required /></div>
              <div class="form-group"><label class="form-label">Đáp án D</label><input type="text" id="sq-d" class="form-control" required /></div>
            </div>
            <div class="grid-3">
              <div class="form-group"><label class="form-label">Đáp án đúng</label><select id="sq-ans" class="form-select"><option value="0">A</option><option value="1">B</option><option value="2">C</option><option value="3">D</option></select></div>
              <div class="form-group"><label class="form-label">Link ảnh câu hỏi (tùy chọn)</label><input type="text" id="sq-img-url" class="form-control" placeholder="Dán link ảnh minh họa câu hỏi (https://...) hoặc bỏ trống" /></div>
              <div class="form-group"><label class="form-label">Hoặc tải ảnh từ máy</label><input type="file" id="sq-img-file" class="form-control" accept="image/*" /></div>
            </div>
            <button type="submit" class="btn btn-primary btn-sm">💾 Thêm & Lưu bộ câu hỏi</button>
          </form>

          <div style="max-height:180px;overflow-y:auto;">
            ${qs.map((q, i) => `
              <div class="flex justify-between items-center gap-2" style="padding:6px 10px;border-bottom:1px solid var(--border-subtle);background:var(--surface);">
                <div><strong>Câu ${i + 1}:</strong> ${escapeHtml(q.question)} <span class="badge badge-free">Đúng: ${String.fromCharCode(65 + q.answer)}</span> ${q.image ? '<span class="badge badge-new">Có ảnh</span>' : ''}</div>
                <div class="flex gap-1">
                  <button type="button" class="btn btn-secondary btn-sm stp-edit-q" data-i="${i}">✏️ Sửa</button>
                  <button type="button" class="btn btn-danger btn-sm stp-del-q" data-i="${i}">🗑️ Xóa</button>
                </div>
              </div>
            `).join('')}
          </div>
        `}
      </div>
    `;

    setupEl.querySelector('#stp-close')?.addEventListener('click', () => { showInlineSetup = false; renderGameArena(game); });

    setupEl.querySelector('#stp-save-st')?.addEventListener('click', () => {
      const lines = setupEl.querySelector('#stp-students').value.split('\n').map((s) => s.trim()).filter(Boolean);
      if (!lines.length) return;
      store.update((s) => { s.gameStorage.students = lines; });
      showToast(`Đã lưu ${lines.length} học sinh vào bộ nhớ cục bộ!`, 'success');
      renderGameArena(game);
    });

    setupEl.querySelector('#stp-from-hr')?.addEventListener('click', () => {
      const hrs = (store.getState().homeroom?.students || []).map((x) => x.name);
      if (hrs.length) {
        store.update((s) => { s.gameStorage.students = hrs; });
        showToast(`Đã nạp ${hrs.length} học sinh từ Sổ Chủ nhiệm!`, 'success');
        renderGameArena(game);
      }
    });

    setupEl.querySelector('#stp-save-cw')?.addEventListener('click', () => {
      const kw = setupEl.querySelector('#stp-cw-kw').value.trim() || 'TRI THỨC';
      const rows = setupEl.querySelector('#stp-cw-rows').value.split('\n').map((l) => l.split('|')).filter((p) => p.length >= 2).map((p) => ({ answer: p[0].trim().toUpperCase(), clue: p[1].trim(), keyIndex: 0 }));
      if (!rows.length) { showToast('Cần ít nhất 1 hàng ngang dạng: Đáp án | Gợi ý', 'warning'); return; }
      store.update((s) => { s.gameStorage.crossword = { keyword: kw, rows }; });
      showToast(`Đã lưu bộ Ô chữ (${rows.length} hàng ngang)!`, 'success');
      renderGameArena(game);
    });

    setupEl.querySelector('#stp-time')?.addEventListener('change', (e) => {
      defaultThinkTime = Number(e.target.value);
      showToast(`Đã đặt thời gian mặc định: ${defaultThinkTime} giây.`, 'info');
    });

    setupEl.querySelector('#stp-reveal-img')?.addEventListener('change', (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      const r = new FileReader();
      r.onload = () => {
        store.update((s) => { s.gameStorage.revealImage = r.result; });
        showToast('Đã cập nhật bức tranh bí mật của riêng bạn!', 'success');
        renderGameArena(game);
      };
      r.readAsDataURL(f);
    });

    let pendingImgData = '';
    setupEl.querySelector('#sq-img-file')?.addEventListener('change', (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      const r = new FileReader();
      r.onload = () => { pendingImgData = r.result; showToast('Đã đính kèm ảnh cho câu hỏi mới!', 'info'); };
      r.readAsDataURL(f);
    });

    setupEl.querySelector('#stp-add-q')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const newQ = {
        question: setupEl.querySelector('#sq-q').value.trim(),
        options: [
          setupEl.querySelector('#sq-a').value.trim(),
          setupEl.querySelector('#sq-b').value.trim(),
          setupEl.querySelector('#sq-c').value.trim(),
          setupEl.querySelector('#sq-d').value.trim()
        ],
        answer: Number(setupEl.querySelector('#sq-ans').value),
        image: pendingImgData || setupEl.querySelector('#sq-img-url').value.trim()
      };
      store.update((s) => { s.gameStorage.questions.push(newQ); });
      showToast('Đã lưu câu hỏi mới vào bộ câu hỏi của máy!', 'success');
      renderGameArena(game);
    });

    setupEl.querySelectorAll('.stp-edit-q').forEach((b) => {
      b.addEventListener('click', () => {
        const idx = Number(b.dataset.i);
        const curQ = getQuestions()[idx];
        if (!curQ) return;
        openModal({
          title: `Chỉnh sửa Câu hỏi #${idx + 1}`,
          size: 'md',
          bodyHtml: `
            <form id="edit-game-q-form">
              <div class="form-group">
                <label class="form-label">Nội dung câu hỏi *</label>
                <input type="text" id="egq-q" class="form-control" value="${escapeHtml(curQ.question || '')}" required />
              </div>
              <div class="grid-2">
                <div class="form-group"><label class="form-label">Đáp án A</label><input type="text" id="egq-a" class="form-control" value="${escapeHtml(curQ.options?.[0] || '')}" required /></div>
                <div class="form-group"><label class="form-label">Đáp án B</label><input type="text" id="egq-b" class="form-control" value="${escapeHtml(curQ.options?.[1] || '')}" required /></div>
                <div class="form-group"><label class="form-label">Đáp án C</label><input type="text" id="egq-c" class="form-control" value="${escapeHtml(curQ.options?.[2] || '')}" required /></div>
                <div class="form-group"><label class="form-label">Đáp án D</label><input type="text" id="egq-d" class="form-control" value="${escapeHtml(curQ.options?.[3] || '')}" required /></div>
              </div>
              <div class="grid-2">
                <div class="form-group">
                  <label class="form-label">Đáp án đúng</label>
                  <select id="egq-ans" class="form-select">
                    <option value="0" ${curQ.answer === 0 ? 'selected' : ''}>A</option>
                    <option value="1" ${curQ.answer === 1 ? 'selected' : ''}>B</option>
                    <option value="2" ${curQ.answer === 2 ? 'selected' : ''}>C</option>
                    <option value="3" ${curQ.answer === 3 ? 'selected' : ''}>D</option>
                  </select>
                </div>
                <div class="form-group">
                  <label class="form-label">Link ảnh minh họa (tùy chọn)</label>
                  <input type="text" id="egq-img" class="form-control" value="${escapeHtml(curQ.image || '')}" placeholder="Dán link ảnh minh họa hoặc để trống" />
                </div>
              </div>
              <div class="flex justify-end gap-2">
                <button type="button" class="btn btn-secondary btn-sm" id="egq-cancel">← Quay lại</button>
                <button type="submit" class="btn btn-primary btn-sm">💾 Lưu thay đổi</button>
              </div>
            </form>
          `,
          onMount: (root, close) => {
            root.querySelector('#egq-cancel')?.addEventListener('click', close);
            root.querySelector('#edit-game-q-form')?.addEventListener('submit', (ev) => {
              ev.preventDefault();
              store.update((s) => {
                s.gameStorage.questions[idx] = {
                  question: root.querySelector('#egq-q').value.trim(),
                  options: [
                    root.querySelector('#egq-a').value.trim(),
                    root.querySelector('#egq-b').value.trim(),
                    root.querySelector('#egq-c').value.trim(),
                    root.querySelector('#egq-d').value.trim()
                  ],
                  answer: Number(root.querySelector('#egq-ans').value),
                  image: root.querySelector('#egq-img').value.trim()
                };
              });
              close();
              showToast(`Đã cập nhật Câu hỏi #${idx + 1}!`, 'success');
              renderGameArena(game);
            });
          }
        });
      });
    });

    setupEl.querySelectorAll('.stp-del-q').forEach((b) => {
      b.addEventListener('click', () => {
        if (getQuestions().length <= 1) { showToast('Cần giữ tối thiểu 1 câu hỏi.', 'warning'); return; }
        const idx = Number(b.dataset.i);
        const removed = JSON.parse(JSON.stringify(getQuestions()[idx]));
        store.update((s) => { s.gameStorage.questions.splice(idx, 1); });
        undoManager.push({
          label: `Xóa câu hỏi trò chơi #${idx + 1}`,
          restore: () => {
            store.update((s) => { s.gameStorage.questions.splice(Math.min(idx, s.gameStorage.questions.length), 0, removed); });
            renderGameArena(game);
          }
        });
        showToast('Đã xóa câu hỏi. Bấm "↩ Hoàn tác" trên thanh đầu trang nếu muốn khôi phục!', 'info');
        renderGameArena(game);
      });
    });
  }

  function renderGlobalQuestionEditor(target) {
    target.innerHTML = `<div id="gqe-wrap"></div>`;
    renderInlineSetupPanel(target.querySelector('#gqe-wrap'), { name: 'Kho câu hỏi chung', engine: 'bell-quiz' });
  }

  /* ==================== GAME ARENA DISPATCHER ==================== */
  function renderGameArena(game) {
    cleanupTimers();
    container.innerHTML = `
      <div class="container" style="padding-top:16px;">
        <div class="game-arena" id="active-game-arena">
          <div class="game-hud">
            <div class="flex items-center gap-2 flex-wrap">
              <button type="button" class="btn btn-secondary btn-sm" id="ga-exit">⬅ Thư viện trò chơi</button>
              <h2 style="margin:0;color:var(--orange-700);font-size:26px;">${game.icon} ${escapeHtml(game.name)}</h2>
            </div>
            <div class="flex flex-wrap gap-2 items-center">
              <button type="button" class="btn ${showInlineSetup ? 'btn-primary' : 'btn-secondary'} btn-sm" id="ga-setup">⚙️ Thiết lập câu hỏi &amp; thời gian</button>
              <button type="button" class="btn btn-ghost btn-sm" id="ga-audio-panel">🎵 Nhạc nền &amp; SFX</button>
              <button type="button" class="btn btn-ghost btn-sm" id="ga-sound">${soundEngine.isEnabled() ? '🔊 Âm thanh' : '🔇 Tắt tiếng'}</button>
              <button type="button" class="btn btn-gold btn-sm" id="ga-dl-html">📥 Tải HTML ngoại tuyến</button>
              <button type="button" class="btn btn-primary btn-sm" id="ga-fullscreen">⛶ Toàn màn hình</button>
            </div>
          </div>

          <div class="notice notice-warning mb-2" style="padding:8px 14px;font-size:14.5px;">
            <strong>Dữ liệu mẫu chơi thử:</strong> Trò chơi đang nạp bộ dữ liệu mẫu để giáo viên dùng thử ngay. Nhấn <strong>⚙️ Thiết lập câu hỏi &amp; thời gian</strong> để nhập danh sách học sinh, câu hỏi hoặc hình ảnh thực tế của lớp bạn.
          </div>

          <div id="ga-setup-slot"></div>

          <!-- Team Scoreboard -->
          <div class="flex flex-wrap gap-2 justify-between items-center mb-3" style="background:var(--surface-alt);padding:10px 14px;border-radius:14px;border:1.5px solid var(--border-soft);">
            <strong>🏆 Bảng điểm đội chơi:</strong>
            <div class="flex flex-wrap gap-2" id="ga-team-bar"></div>
          </div>

          <div id="ga-stage"></div>
        </div>
      </div>
    `;

    const arenaEl = container.querySelector('#active-game-arena');
    if (showInlineSetup) renderInlineSetupPanel(container.querySelector('#ga-setup-slot'), game);

    const renderTeams = () => {
      const bar = container.querySelector('#ga-team-bar');
      if (!bar) return;
      bar.innerHTML = teamScores.map((t, i) => `
        <div class="flex items-center gap-1" style="background:var(--surface);padding:5px 10px;border-radius:10px;border:1.5px solid var(--border-orange);">
          <strong>${escapeHtml(t.name)}: <span style="color:var(--orange-700);">${t.score}đ</span></strong>
          <button type="button" class="btn btn-gold btn-sm t-inc" data-ti="${i}" style="padding:2px 8px;">+10</button>
          <button type="button" class="btn btn-ghost btn-sm t-dec" data-ti="${i}" style="padding:2px 8px;">-5</button>
        </div>
      `).join('');
      bar.querySelectorAll('.t-inc').forEach((b) => b.addEventListener('click', () => { teamScores[b.dataset.ti].score += 10; audioManager.playScoreUp(); renderTeams(); }));
      bar.querySelectorAll('.t-dec').forEach((b) => b.addEventListener('click', () => { teamScores[b.dataset.ti].score = Math.max(0, teamScores[b.dataset.ti].score - 5); audioManager.playLoseTurn(); renderTeams(); }));
    };
    renderTeams();

    container.querySelector('#ga-exit')?.addEventListener('click', () => { audioManager.playClick(); activeGame = null; showInlineSetup = false; renderMain(); });
    container.querySelector('#ga-setup')?.addEventListener('click', () => { audioManager.playClick(); showInlineSetup = !showInlineSetup; renderGameArena(game); });
    container.querySelector('#ga-audio-panel')?.addEventListener('click', () => { audioManager.playClick(); openAudioControlPanel(); });
    container.querySelector('#ga-sound')?.addEventListener('click', (e) => {
      soundEngine.setEnabled(!soundEngine.isEnabled());
      e.target.textContent = soundEngine.isEnabled() ? '🔊 Âm thanh' : '🔇 Tắt tiếng';
    });
    container.querySelector('#ga-fullscreen')?.addEventListener('click', () => toggleFullscreen(arenaEl));
    container.querySelector('#ga-dl-html')?.addEventListener('click', () => downloadGameOffline(game));

    const stage = container.querySelector('#ga-stage');
    const engineCtx = {
      getStudents, getQuestions, getCrossword, getRevealImage,
      getDefaultTime: () => defaultThinkTime,
      setIntervalRef: (iv) => { activeInterval = iv; }
    };

    switch (game.engine) {
      case 'wheel': mountWheelEngine(stage); break;
      case 'spotlight': mountSpotlightNameEngine(stage, engineCtx); break;
      case 'millionaire': mountMillionaireEngine(stage, engineCtx); break;
      case 'tug-of-war': mountTugOfWarEngine(stage, engineCtx); break;
      case 'crossword': mountCrosswordEngine(stage, engineCtx); break;
      case 'puzzle':
      case 'curtain':
      case 'cave-doors': mountStageRevealEngine(stage, engineCtx, game.engine); break;
      case 'gift-box':
      case 'star-race':
      case 'flower-pick':
      case 'car-quiz': mountInteractiveBoardEngine(stage, engineCtx, game.engine); break;
      case 'minesweeper': mountMinesweeperEngine(stage, engineCtx); break;
      case 'fill-blank': mountFillBlankEngine(stage); break;
      case 'sentence-order': mountSentenceOrderEngine(stage); break;
      case 'classify': mountClassifyEngine(stage); break;
      case 'fruit-slice': mountTargetPopEngine(stage, engineCtx, 'fruit'); break;
      case 'balloon-pop': mountTargetPopEngine(stage, engineCtx, 'bubble'); break;
      case 'memory': mountMemoryEngine(stage); break;
      case 'box':
      case 'pair':
      case 'dice': mountPickerEngine(stage, game); break;
      default:
        if (game.engine.startsWith('race-')) mountRaceEngine(stage, game.engine);
        else mountGoldenBellQuizEngine(stage);
    }
  }

  /* ---- VÒNG QUAY MAY MẮN ---- */
  function mountWheelEngine(stage) {
    let pool = [...getStudents()];
    let angle = 0, spinning = false, lastWinner = '';

    stage.innerHTML = `
      <div class="grid-2" style="align-items:center;">
        <div class="text-center">
          <div id="wheel-result" style="font-size:26px;font-weight:700;color:var(--orange-700);min-height:42px;margin-bottom:10px;">Nhấn "Bắt đầu quay" để gọi tên ngẫu nhiên</div>
          <canvas id="wheel-canvas" width="440" height="440" style="margin:0 auto;"></canvas>
          <div class="flex justify-center flex-wrap gap-2 mt-2">
            <button type="button" class="btn btn-primary btn-lg" id="w-spin">▶ Bắt đầu quay</button>
            <button type="button" class="btn btn-secondary" id="w-remove">✂ Loại người vừa trúng</button>
            <button type="button" class="btn btn-ghost" id="w-reset">🔄 Làm mới danh sách</button>
          </div>
        </div>
        <div class="card-soft">
          <h4>Chỉnh sửa & Lưu nhanh danh sách quay (${pool.length} mục)</h4>
          <textarea id="w-list" class="form-textarea" style="min-height:260px;">${escapeHtml(pool.join('\n'))}</textarea>
          <button type="button" class="btn btn-primary btn-sm mt-2" id="w-apply">💾 Cập nhật & Lưu vòng quay</button>
        </div>
      </div>
    `;

    const canvas = stage.querySelector('#wheel-canvas');
    const ctx = canvas.getContext('2d');
    const colors = ['#EA580C', '#F59E0B', '#DC2626', '#16A34A', '#2563EB', '#9333EA', '#0D9488', '#D97706'];

    function drawWheel() {
      const cx = 220, cy = 220, r = 195;
      ctx.clearRect(0, 0, 440, 440);
      const n = Math.max(1, pool.length);
      const arc = (Math.PI * 2) / n;
      pool.forEach((name, i) => {
        const start = angle + i * arc;
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, r, start, start + arc);
        ctx.fillStyle = colors[i % colors.length]; ctx.fill();
        ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 2; ctx.stroke();
        ctx.save(); ctx.translate(cx, cy); ctx.rotate(start + arc / 2);
        ctx.fillStyle = '#FFFFFF'; ctx.font = 'bold 17px "Times New Roman", serif'; ctx.textAlign = 'right';
        ctx.fillText(name.slice(0, 18), r - 16, 6); ctx.restore();
      });
      ctx.beginPath(); ctx.arc(cx, cy, 26, 0, Math.PI * 2); ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.strokeStyle = '#EA580C'; ctx.lineWidth = 4; ctx.stroke();
      // Kim chỉ mũi tên hướng VÀO TRONG vòng quay (◀) tại vị trí 3 giờ, đúng lát trúng thưởng
      ctx.beginPath();
      ctx.moveTo(cx + r - 18, cy);
      ctx.lineTo(cx + r + 18, cy - 15);
      ctx.lineTo(cx + r + 18, cy + 15);
      ctx.closePath();
      ctx.fillStyle = '#7C2D12';
      ctx.fill();
      ctx.strokeStyle = '#FEF3C7';
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }
    drawWheel();

    stage.querySelector('#w-spin')?.addEventListener('click', () => {
      if (spinning || pool.length < 1) return;
      spinning = true;
      const startAngle = angle, targetAngle = angle + Math.PI * (10 + Math.random() * 6), dur = 4200, t0 = performance.now();
      let lastTickStep = 0;
      function anim(now) {
        const p = Math.min(1, (now - t0) / dur);
        angle = startAngle + (targetAngle - startAngle) * (1 - Math.pow(1 - p, 3));
        const step = Math.floor(angle / ((Math.PI * 2) / pool.length));
        if (step !== lastTickStep) { lastTickStep = step; soundEngine.playWheelClick(); }
        drawWheel();
        if (p < 1) requestAnimationFrame(anim);
        else {
          spinning = false;
          const arc = (Math.PI * 2) / pool.length;
          const idx = Math.floor(((Math.PI * 2 - (angle % (Math.PI * 2))) % (Math.PI * 2)) / arc) % pool.length;
          lastWinner = pool[idx];
          stage.querySelector('#wheel-result').textContent = `🎉 Xin mời: ${lastWinner}!`;
          soundEngine.playVictory(); launchFireworks(1800);
        }
      }
      requestAnimationFrame(anim);
    });

    stage.querySelector('#w-remove')?.addEventListener('click', () => {
      if (!lastWinner || pool.length <= 1) return;
      pool = pool.filter((x) => x !== lastWinner);
      stage.querySelector('#w-list').value = pool.join('\n');
      lastWinner = ''; drawWheel();
    });
    stage.querySelector('#w-reset')?.addEventListener('click', () => { pool = [...getStudents()]; stage.querySelector('#w-list').value = pool.join('\n'); drawWheel(); });
    stage.querySelector('#w-apply')?.addEventListener('click', () => {
      const lines = stage.querySelector('#w-list').value.split('\n').map((s) => s.trim()).filter(Boolean);
      if (lines.length) { pool = lines; store.update((s) => { s.gameStorage.students = lines; }); drawWheel(); showToast('Đã lưu danh sách vòng quay!', 'success'); }
    });
  }

  /* ---- ĐUA VỊT / ĐUA XE / ĐUA THUYỀN ---- */
  function mountRaceEngine(stage, engineType) {
    const icons = { 'race-duck': '🦆', 'race-car': '🏎️', 'race-horse': '🐎', 'race-boat': '⛵', 'race-marble': '🔮' };
    const icon = icons[engineType] || '🦆';
    const racers = getStudents().slice(0, 8).map((name, i) => ({ id: i, name, pos: 0 }));

    function renderTrack() {
      stage.innerHTML = `
        <div class="text-center mb-2">
          <div id="race-banner" style="font-size:26px;font-weight:700;color:var(--orange-700);margin-bottom:10px;">Sẵn sàng xuất phát (${racers.length} tay đua)!</div>
          <div class="flex justify-center gap-2 mb-3">
            <button type="button" class="btn btn-primary btn-lg" id="r-start">▶ Bắt đầu đường đua</button>
            <button type="button" class="btn btn-secondary" id="r-reset">🔄 Xếp lại vạch xuất phát</button>
          </div>
        </div>
        <div class="race-track">
          <div class="race-finish-line"></div>
          ${racers.map((r) => `<div class="race-lane"><div class="race-runner" id="runner-${r.id}" style="left:${r.pos}%;"><span style="font-size:24px;">${icon}</span> <span>${escapeHtml(r.name)}</span></div></div>`).join('')}
        </div>
      `;
      stage.querySelector('#r-start')?.addEventListener('click', () => {
        cleanupTimers();
        racers.forEach((r) => { r.pos = 0; });
        stage.querySelector('#race-banner').textContent = '🏁 Cuộc đua đang diễn ra cực kỳ gay cấn...';
        soundEngine.playDrum();
        activeInterval = setInterval(() => {
          let winner = null;
          racers.forEach((r) => {
            r.pos += Math.random() * 4.2 + 0.8;
            const el = stage.querySelector(`#runner-${r.id}`);
            if (el) el.style.left = Math.min(82, r.pos) + '%';
            if (r.pos >= 82 && !winner) winner = r;
          });
          if (winner) {
            cleanupTimers();
            stage.querySelector('#race-banner').textContent = `🏆 VỀ ĐÍCH ĐẦU TIÊN: ${winner.name}!`;
            soundEngine.playVictory(); launchFireworks(2200);
          }
        }, 110);
      });
      stage.querySelector('#r-reset')?.addEventListener('click', () => { cleanupTimers(); racers.forEach((r) => { r.pos = 0; }); renderTrack(); });
    }
    renderTrack();
  }

  /* ---- RUNG CHUÔNG VÀNG (BELL QUIZ + SURVIVOR COUNTER) ---- */
  function mountGoldenBellQuizEngine(stage) {
    let qIdx = 0, timeLimit = defaultThinkTime, remaining = defaultThinkTime;
    let started = false, answered = false, personalScore = 0, survivors = 30;

    function renderQuiz() {
      cleanupTimers();
      const qs = getQuestions();
      const q = qs[qIdx % qs.length];
      stage.innerHTML = `
        <div class="flex flex-wrap justify-between items-center gap-2 mb-3">
          <div class="flex items-center gap-2 flex-wrap">
            <span class="badge badge-featured" style="font-size:17px;padding:6px 14px;">🔔 Câu ${qIdx + 1} / ${qs.length}</span>
            <select id="qz-time-sel" class="form-select" style="width:115px;padding:6px 10px;">
              ${[5, 10, 15, 20, 30, 45, 60].map((sec) => `<option value="${sec}" ${timeLimit === sec ? 'selected' : ''}>${sec} giây</option>`).join('')}
            </select>
            <button type="button" class="btn btn-primary" id="qz-start">▶ Bắt đầu</button>
          </div>
          <div class="flex items-center gap-2 flex-wrap">
            <div id="qz-timer" class="game-timer-pill">${started ? remaining + 's' : 'Chờ Bắt đầu'}</div>
            <div class="badge badge-api" style="font-size:16px;padding:7px 12px;">👥 Trên sàn: ${survivors} thí sinh</div>
            <div class="badge badge-free" style="font-size:16px;padding:7px 12px;">⭐ Điểm: ${personalScore}</div>
          </div>
        </div>

        <div class="card-soft mb-2" style="background:var(--gradient-soft);">
          <div style="font-size:25px;font-weight:700;line-height:1.45;">${escapeHtml(q.question)}</div>
          ${q.image ? `<img src="${escapeHtml(q.image)}" alt="Minh họa câu hỏi" style="max-height:220px;border-radius:12px;margin-top:12px;" />` : ''}
        </div>

        <div class="quiz-option-grid">
          ${q.options.map((opt, i) => `<button type="button" class="quiz-option-btn" data-oi="${i}"><span style="color:var(--orange-700);">${String.fromCharCode(65 + i)}.</span> ${escapeHtml(opt)}</button>`).join('')}
        </div>

        <div id="qz-feedback" class="notice notice-info mt-3" style="font-weight:700;">
          Chọn thời gian (5–60 giây) và nhấn <strong>▶ Bắt đầu</strong>. Khi hết giờ hệ thống <strong>không tự mở đáp án</strong>.
        </div>

        <div class="flex flex-wrap justify-between gap-2 mt-3">
          <div class="flex flex-wrap gap-2">
            <button type="button" class="btn btn-gold" id="qz-reveal">👁 Giáo viên mở đáp án</button>
            <button type="button" class="btn btn-secondary" id="qz-bell">🔔 Rung chuông vàng!</button>
            <button type="button" class="btn btn-secondary" id="qz-prev">⬅ Câu trước</button>
            <button type="button" class="btn btn-primary" id="qz-next">Câu tiếp theo ➡</button>
          </div>
          <button type="button" class="btn btn-ghost" id="qz-replay">🔄 Chơi lại</button>
        </div>
      `;

      const timerEl = stage.querySelector('#qz-timer');
      const fbEl = stage.querySelector('#qz-feedback');
      stage.querySelector('#qz-time-sel')?.addEventListener('change', (e) => { timeLimit = Number(e.target.value); remaining = timeLimit; });
      stage.querySelector('#qz-start')?.addEventListener('click', () => {
        if (started) return;
        started = true; answered = false; remaining = timeLimit;
        timerEl.classList.remove('urgent'); timerEl.textContent = `${remaining}s`;
        fbEl.textContent = '⏳ Đồng hồ đang chạy! Mời thí sinh giơ bảng / chọn đáp án...';
        soundEngine.playTick();
        activeInterval = setInterval(() => {
          remaining--;
          timerEl.textContent = `${remaining}s`;
          if (remaining <= 5 && remaining > 0) { timerEl.classList.add('urgent'); soundEngine.playUrgentTick(); }
          else if (remaining > 5) soundEngine.playTick();
          if (remaining <= 0) {
            cleanupTimers();
            timerEl.textContent = 'Hết giờ!';
            soundEngine.playTimeout();
            fbEl.className = 'notice notice-warning mt-3';
            fbEl.innerHTML = '⏰ <strong>Đã hết thời gian!</strong> Đáp án CHƯA tự động mở. Giáo viên nhấn <strong>"👁 Giáo viên mở đáp án"</strong> để công bố.';
          }
        }, 1000);
      });

      stage.querySelectorAll('.quiz-option-btn').forEach((btn) => btn.addEventListener('click', () => {
        if (answered) return;
        answered = true; cleanupTimers();
        if (Number(btn.dataset.oi) === q.answer) {
          btn.classList.add('correct');
          personalScore += 10;
          soundEngine.playCorrect(); launchFireworks(1600);
          fbEl.className = 'notice notice-success mt-3';
          fbEl.textContent = '🎉 CHÍNH XÁC! +10 điểm!';
        } else {
          btn.classList.add('wrong');
          survivors = Math.max(1, survivors - 3);
          soundEngine.playWrong();
          fbEl.className = 'notice notice-danger mt-3';
          fbEl.textContent = '❌ Chưa chính xác! Nhấn "👁 Giáo viên mở đáp án" khi muốn công bố.';
        }
      }));

      stage.querySelector('#qz-reveal')?.addEventListener('click', () => {
        cleanupTimers();
        stage.querySelector(`.quiz-option-btn[data-oi="${q.answer}"]`)?.classList.add('correct');
        fbEl.className = 'notice notice-success mt-3';
        fbEl.textContent = `✅ Đáp án đúng: ${String.fromCharCode(65 + q.answer)}. ${q.options[q.answer]}`;
      });
      stage.querySelector('#qz-bell')?.addEventListener('click', () => { soundEngine.playSchoolBell(); launchFireworks(2200); showToast('🔔 RUNG CHUÔNG VÀNG CHÚC MỪNG QUÁN QUÂN!', 'success'); });
      stage.querySelector('#qz-next')?.addEventListener('click', () => { qIdx = (qIdx + 1) % qs.length; started = false; answered = false; renderQuiz(); });
      stage.querySelector('#qz-prev')?.addEventListener('click', () => { qIdx = (qIdx - 1 + qs.length) % qs.length; started = false; answered = false; renderQuiz(); });
      stage.querySelector('#qz-replay')?.addEventListener('click', () => { qIdx = 0; personalScore = 0; survivors = 30; started = false; answered = false; renderQuiz(); });
    }
    renderQuiz();
  }

  /* ---- PICKER & MEMORY ENGINES ---- */
  function mountPickerEngine(stage, game) {
    let shuffled = [...getStudents()].sort(() => Math.random() - 0.5);
    let opened = new Set();
    const renderBoxes = () => {
      stage.innerHTML = `
        <div class="text-center mb-3"><button type="button" class="btn btn-secondary btn-sm" id="box-reset">🔄 Trộn lại tất cả</button></div>
        <div class="grid-4">
          ${shuffled.map((name, i) => `<button type="button" class="card card-hover box-pick-btn" data-bi="${i}" style="min-height:105px;font-size:21px;font-weight:700;background:${opened.has(i) ? 'var(--success-bg)' : 'var(--gradient-soft)'};">${opened.has(i) ? `🎉 ${escapeHtml(name)}` : `${game.icon} Ô số ${i + 1}`}</button>`).join('')}
        </div>
      `;
      stage.querySelectorAll('.box-pick-btn').forEach((b) => b.addEventListener('click', () => {
        const i = Number(b.dataset.bi); if (opened.has(i)) return;
        opened.add(i);
        if (game.engine === 'dice') audioManager.playDiceRoll();
        else audioManager.playGiftOpen();
        launchFireworks(900); renderBoxes();
      }));
      stage.querySelector('#box-reset')?.addEventListener('click', () => { shuffled = [...getStudents()].sort(() => Math.random() - 0.5); opened.clear(); renderBoxes(); });
    };
    renderBoxes();
  }

  function mountMemoryEngine(stage) {
    let cards = [], flipped = [], matched = new Set(), moves = 0;
    const init = () => {
      cards = [];
      DEFAULT_MEMORY_PAIRS.forEach(([a, b], pid) => { cards.push({ pair: pid, label: a }); cards.push({ pair: pid, label: b }); });
      cards.sort(() => Math.random() - 0.5); flipped = []; matched = new Set(); moves = 0;
    };
    init();
    const renderMem = () => {
      stage.innerHTML = `
        <div class="flex justify-between items-center mb-3">
          <div style="font-size:20px;font-weight:700;">Lượt lật: ${moves} · Đã ghép: ${matched.size / 2}/${DEFAULT_MEMORY_PAIRS.length}</div>
          <button type="button" class="btn btn-secondary btn-sm" id="mem-reset">🔄 Chơi lại</button>
        </div>
        <div class="memory-grid">
          ${cards.map((c, i) => {
            const isUp = flipped.includes(i) || matched.has(i);
            return `<button type="button" class="memory-card ${isUp ? 'flipped' : ''} ${matched.has(i) ? 'matched' : ''}" data-mi="${i}">${isUp ? escapeHtml(c.label) : `❓ Thẻ ${i + 1}`}</button>`;
          }).join('')}
        </div>
      `;
      stage.querySelectorAll('.memory-card').forEach((b) => b.addEventListener('click', () => {
        const idx = Number(b.dataset.mi);
        if (flipped.length >= 2 || flipped.includes(idx) || matched.has(idx)) return;
        flipped.push(idx); audioManager.playCardFlip(); renderMem();
        if (flipped.length === 2) {
          moves++;
          const [i1, i2] = flipped;
          if (cards[i1].pair === cards[i2].pair) {
            matched.add(i1); matched.add(i2); flipped = []; audioManager.playCorrect(); audioManager.playScoreUp();
            if (matched.size === cards.length) { audioManager.playVictory(); audioManager.playCheer(); launchFireworks(2000); }
            setTimeout(renderMem, 250);
          } else setTimeout(() => { audioManager.playWrong(); flipped = []; renderMem(); }, 800);
        }
      }));
      stage.querySelector('#mem-reset')?.addEventListener('click', () => { init(); renderMem(); });
    };
    renderMem();
  }

  renderMain();
}
