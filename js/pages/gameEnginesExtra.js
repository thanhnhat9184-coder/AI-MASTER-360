/**
 * AI MASTER 360 - Distinct Interactive Game Engines
 * Implements dedicated visual mechanics for:
 * - Gọi tên ngẫu nhiên (Spotlight Roller)
 * - Ai là triệu phú (10-Step Ladder + 50:50, Ask Class, Swap Question)
 * - Kéo co kiến thức (Visual 2-Team Tug-of-War Rope Arena)
 * - Ô chữ bí mật (Horizontal Crossword + Vertical Keyword)
 * - Mảnh ghép kỳ diệu / Bức tranh sau tấm màn / Mở cửa hang bí mật (3 Visual Reveal Stages)
 * - Hộp quà bất ngờ / Cuộc đua ngôi sao / Hái hoa dân chủ / Đua xe kiến thức (4 Visual Boards)
 *
 * STRICT RULE: Every timed game requires clicking "▶ Bắt đầu" after selecting 5–60s,
 * and NEVER auto-reveals answers, crossword rows, tiles, curtains, or doors on timeout.
 */
import { soundEngine } from '../utils/audio.js';
import { escapeHtml, showToast, launchFireworks } from '../utils/ui.js';

function createTimerController(setIntervalRef) {
  let iv = null;
  return {
    stop() {
      if (iv) { clearInterval(iv); iv = null; }
      setIntervalRef(null);
    },
    start(seconds, onTick, onTimeout) {
      this.stop();
      let rem = seconds;
      onTick(rem);
      soundEngine.playTick();
      iv = setInterval(() => {
        rem -= 1;
        onTick(rem);
        if (rem <= 5 && rem > 0) soundEngine.playUrgentTick();
        else if (rem > 5) soundEngine.playTick();
        if (rem <= 0) {
          this.stop();
          soundEngine.playTimeout();
          onTimeout();
        }
      }, 1000);
      setIntervalRef(iv);
    }
  };
}

/* ==================== 1. GỌI TÊN NGẪU NHIÊN (SPOTLIGHT ROLLER) ==================== */
export function mountSpotlightNameEngine(stage, ctx) {
  let pool = [...ctx.getStudents()];
  let pickedHistory = [];
  let noRepeat = true;
  let rolling = false;

  function draw() {
    stage.innerHTML = `
      <div class="text-center">
        <div style="background:var(--gradient-hero);color:#FFFFFF;border-radius:20px;padding:38px 20px;border:3px solid #FBBF24;box-shadow:var(--shadow-lg);margin-bottom:18px;">
          <div style="font-size:17px;color:#FEF3C7;margin-bottom:8px;">SÂN KHẤU GỌI TÊN NGẪU NHIÊN (${pool.length} học sinh còn lại)</div>
          <div id="sp-name" style="font-size:clamp(34px,5.2vw,58px);font-weight:700;min-height:74px;display:flex;align-items:center;justify-content:center;">
            Nhấn "Bắt đầu chọn" để quay tên!
          </div>
        </div>
        <div class="flex justify-center items-center flex-wrap gap-2 mb-3">
          <button type="button" class="btn btn-primary btn-lg" id="sp-go">▶ Bắt đầu chọn ngẫu nhiên</button>
          <label class="flex items-center gap-1" style="font-weight:700;cursor:pointer;">
            <input type="checkbox" id="sp-norep" ${noRepeat ? 'checked' : ''} style="width:18px;height:18px;" /> Không lặp lại người đã gọi
          </label>
          <button type="button" class="btn btn-secondary" id="sp-reset">🔄 Nạp lại danh sách</button>
        </div>
        ${pickedHistory.length ? `<div class="card-soft"><strong>Đã gọi (${pickedHistory.length}):</strong> ${pickedHistory.map((n) => `<span class="badge badge-featured" style="margin:2px;">${escapeHtml(n)}</span>`).join('')}</div>` : ''}
      </div>
    `;

    stage.querySelector('#sp-norep')?.addEventListener('change', (e) => { noRepeat = e.target.checked; });
    stage.querySelector('#sp-reset')?.addEventListener('click', () => { pool = [...ctx.getStudents()]; pickedHistory = []; draw(); });
    stage.querySelector('#sp-go')?.addEventListener('click', () => {
      if (rolling) return;
      if (!pool.length) { showToast('Đã gọi hết danh sách! Nhấn "Nạp lại danh sách" để bắt đầu vòng mới.', 'info'); return; }
      rolling = true;
      const disp = stage.querySelector('#sp-name');
      let ticks = 0;
      const iv = setInterval(() => {
        const rand = pool[Math.floor(Math.random() * pool.length)];
        disp.textContent = rand;
        soundEngine.playWheelClick();
        ticks++;
        if (ticks >= 22) {
          clearInterval(iv);
          rolling = false;
          const winner = pool[Math.floor(Math.random() * pool.length)];
          disp.textContent = `🌟 XIN MỜI: ${winner}`;
          pickedHistory.unshift(winner);
          if (noRepeat) pool = pool.filter((x) => x !== winner);
          soundEngine.playVictory();
          launchFireworks(1800);
          setTimeout(() => {
            const hist = stage.querySelector('.card-soft');
            if (!hist) draw();
            else hist.innerHTML = `<strong>Đã gọi (${pickedHistory.length}):</strong> ${pickedHistory.map((n) => `<span class="badge badge-featured" style="margin:2px;">${escapeHtml(n)}</span>`).join('')}`;
          }, 900);
        }
      }, 75);
      ctx.setIntervalRef(iv);
    });
  }
  draw();
}

/* ==================== 2. AI LÀ TRIỆU PHÚ (10 MỐC + 3 QUYỀN TRỢ GIÚP) ==================== */
export function mountMillionaireEngine(stage, ctx) {
  const ladder = ['200', '400', '600', '1.000', '2.000 ★', '5.000', '10.000', '25.000', '50.000', '150.000 ★'];
  const timer = createTimerController(ctx.setIntervalRef);
  let qIdx = 0;
  let timeLimit = ctx.getDefaultTime();
  let started = false;
  let answered = false;
  let hiddenOpts = new Set();
  let audienceHint = '';
  let used5050 = false, usedAud = false, usedSwap = false;

  function draw() {
    timer.stop();
    const qs = ctx.getQuestions();
    const q = qs[qIdx % qs.length];

    stage.innerHTML = `
      <div class="grid-2" style="grid-template-columns: 1fr 250px;align-items:start;">
        <div>
          <div class="flex flex-wrap justify-between items-center gap-2 mb-2">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="badge badge-featured" style="font-size:16px;">Mốc ${Math.min(qIdx + 1, ladder.length)} / ${ladder.length} · ${ladder[Math.min(qIdx, ladder.length - 1)]} điểm</span>
              <select id="mil-time" class="form-select" style="width:110px;padding:4px 8px;">
                ${[5, 10, 15, 20, 30, 45, 60].map((s) => `<option value="${s}" ${timeLimit === s ? 'selected' : ''}>${s} giây</option>`).join('')}
              </select>
              <button type="button" class="btn btn-primary btn-sm" id="mil-start">▶ Bắt đầu</button>
            </div>
            <div id="mil-clock" class="game-timer-pill">${started ? '' : 'Chờ Bắt đầu'}</div>
          </div>

          <!-- 3 Lifelines -->
          <div class="flex flex-wrap gap-2 mb-3">
            <button type="button" class="btn ${used5050 ? 'btn-ghost' : 'btn-gold'} btn-sm" id="ll-5050" ${used5050 ? 'disabled' : ''}>✂ 50:50</button>
            <button type="button" class="btn ${usedAud ? 'btn-ghost' : 'btn-gold'} btn-sm" id="ll-aud" ${usedAud ? 'disabled' : ''}>📊 Hỏi ý kiến lớp học</button>
            <button type="button" class="btn ${usedSwap ? 'btn-ghost' : 'btn-gold'} btn-sm" id="ll-swap" ${usedSwap ? 'disabled' : ''}>🔀 Đổi câu hỏi</button>
          </div>

          <div class="card-soft mb-2" style="background:linear-gradient(135deg,#7C2D12,#C2410C);color:#FFFFFF;border:2px solid #FBBF24;">
            <div style="font-size:24px;font-weight:700;color:#FFFFFF;">${escapeHtml(q.question)}</div>
            ${q.image ? `<img src="${escapeHtml(q.image)}" alt="Minh họa" style="max-height:200px;border-radius:12px;margin-top:10px;border:2px solid #FDE68A;" />` : ''}
          </div>

          ${audienceHint ? `<div class="notice notice-info mb-2">${audienceHint}</div>` : ''}

          <div class="quiz-option-grid">
            ${q.options.map((opt, i) => `
              <button type="button" class="quiz-option-btn mil-opt" data-oi="${i}" ${hiddenOpts.has(i) ? 'disabled style="opacity:0.22;text-decoration:line-through;"' : ''}>
                <span style="color:var(--orange-700);">${String.fromCharCode(65 + i)}.</span> ${escapeHtml(opt)}
              </button>
            `).join('')}
          </div>

          <div id="mil-fb" class="notice notice-info mt-3" style="font-weight:700;">
            Chọn thời gian suy nghĩ rồi nhấn <strong>▶ Bắt đầu</strong>. Hết giờ hệ thống không tự mở đáp án.
          </div>

          <div class="flex flex-wrap gap-2 mt-2">
            <button type="button" class="btn btn-gold btn-sm" id="mil-reveal">👁 Giáo viên mở đáp án</button>
            <button type="button" class="btn btn-primary btn-sm" id="mil-next">Câu tiếp theo ➡</button>
            <button type="button" class="btn btn-secondary btn-sm" id="mil-replay">🔄 Chơi lại</button>
          </div>
        </div>

        <aside class="card-soft">
          <h4 style="color:var(--orange-700);text-align:center;margin-bottom:8px;">💎 THANG ĐIỂM TRIỆU PHÚ</h4>
          <div style="display:flex;flex-direction:column-reverse;gap:4px;">
            ${ladder.map((val, idx) => `
              <div style="padding:5px 10px;border-radius:8px;font-weight:700;font-size:15.5px;display:flex;justify-content:space-between;background:${idx === qIdx ? 'var(--gradient-brand)' : idx < qIdx ? 'var(--success-bg)' : 'var(--surface-alt)'};color:${idx === qIdx ? '#FFF' : 'var(--text-primary)'};">
                <span>Mốc ${idx + 1}</span><span>${val}</span>
              </div>
            `).join('')}
          </div>
        </aside>
      </div>
    `;

    const clock = stage.querySelector('#mil-clock');
    const fb = stage.querySelector('#mil-fb');

    stage.querySelector('#mil-time')?.addEventListener('change', (e) => { timeLimit = Number(e.target.value); });
    stage.querySelector('#mil-start')?.addEventListener('click', () => {
      if (started) return;
      started = true;
      fb.textContent = '⏳ Đồng hồ đang chạy! Mời thí sinh chọn đáp án cuối cùng...';
      timer.start(timeLimit, (rem) => {
        clock.textContent = `${rem}s`;
        clock.classList.toggle('urgent', rem <= 5 && rem > 0);
      }, () => {
        clock.textContent = 'Hết giờ!';
        fb.className = 'notice notice-warning mt-3';
        fb.textContent = '⏰ Đã hết giờ! Đáp án CHƯA tự động mở. Giáo viên nhấn "Giáo viên mở đáp án" khi sẵn sàng.';
      });
    });

    stage.querySelector('#ll-5050')?.addEventListener('click', () => {
      used5050 = true;
      const wrongs = [0, 1, 2, 3].filter((i) => i !== q.answer).sort(() => Math.random() - 0.5).slice(0, 2);
      wrongs.forEach((w) => hiddenOpts.add(w));
      soundEngine.playTick();
      draw();
    });

    stage.querySelector('#ll-aud')?.addEventListener('click', () => {
      usedAud = true;
      const pcts = [0, 0, 0, 0];
      const rightPct = 52 + Math.floor(Math.random() * 24);
      pcts[q.answer] = rightPct;
      let rem = 100 - rightPct;
      [0, 1, 2, 3].filter((i) => i !== q.answer).forEach((i, k, arr) => {
        const v = k === arr.length - 1 ? rem : Math.floor(Math.random() * rem);
        pcts[i] = v; rem -= v;
      });
      audienceHint = `📊 <strong>Khảo sát lớp học:</strong> ${pcts.map((p, i) => `<strong>${String.fromCharCode(65 + i)}:</strong> ${p}%`).join(' &nbsp;|&nbsp; ')}`;
      soundEngine.playTick();
      draw();
    });

    stage.querySelector('#ll-swap')?.addEventListener('click', () => {
      usedSwap = true;
      qIdx = (qIdx + 1) % qs.length;
      started = false; answered = false; hiddenOpts.clear(); audienceHint = '';
      soundEngine.playTick();
      draw();
    });

    stage.querySelectorAll('.mil-opt').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (answered) return;
        answered = true;
        timer.stop();
        const oi = Number(btn.dataset.oi);
        if (oi === q.answer) {
          btn.classList.add('correct');
          soundEngine.playVictory();
          launchFireworks(1800);
          fb.className = 'notice notice-success mt-3';
          fb.textContent = `🎉 CHÍNH XÁC! Chúc mừng bạn chinh phục Mốc ${qIdx + 1} (${ladder[Math.min(qIdx, ladder.length - 1)]} điểm)!`;
        } else {
          btn.classList.add('wrong');
          soundEngine.playWrong();
          fb.className = 'notice notice-danger mt-3';
          fb.textContent = '❌ Rất tiếc, chưa chính xác! Nhấn "Giáo viên mở đáp án" để công bố kết quả.';
        }
      });
    });

    stage.querySelector('#mil-reveal')?.addEventListener('click', () => {
      timer.stop();
      stage.querySelector(`.mil-opt[data-oi="${q.answer}"]`)?.classList.add('correct');
      fb.className = 'notice notice-success mt-3';
      fb.textContent = `✅ Đáp án đúng: ${String.fromCharCode(65 + q.answer)}. ${q.options[q.answer]}`;
    });

    stage.querySelector('#mil-next')?.addEventListener('click', () => {
      qIdx = (qIdx + 1) % qs.length;
      started = false; answered = false; hiddenOpts.clear(); audienceHint = '';
      draw();
    });

    stage.querySelector('#mil-replay')?.addEventListener('click', () => {
      qIdx = 0; started = false; answered = false; hiddenOpts.clear(); audienceHint = '';
      used5050 = false; usedAud = false; usedSwap = false;
      draw();
    });
  }
  draw();
}

/* ==================== 3. KÉO CO KIẾN THỨC (2 ĐỘI KÉO DÂY TRỰC QUAN) ==================== */
export function mountTugOfWarEngine(stage, ctx) {
  const timer = createTimerController(ctx.setIntervalRef);
  let ropePos = 0; // -3 (Đội Cam thắng) .. 0 (Giữa) .. +3 (Đội Xanh thắng)
  let activeTeam = 'cam';
  let qIdx = 0;
  let timeLimit = ctx.getDefaultTime();
  let started = false;
  let answered = false;

  function draw() {
    timer.stop();
    const qs = ctx.getQuestions();
    const q = qs[qIdx % qs.length];
    const knotPct = 50 + ropePos * 13;

    stage.innerHTML = `
      <!-- Tug-of-War Rope Visual -->
      <div class="card-soft mb-3" style="background:linear-gradient(90deg,#FFEDD5 0%,#FFFBF5 50%,#DBEAFE 100%);border:2px solid var(--border-orange);">
        <div class="flex justify-between items-center mb-2" style="font-size:21px;font-weight:700;">
          <span style="color:#C2410C;">🟠 ĐỘI CAM ${ropePos <= -3 ? '🏆 CHIẾN THẮNG!' : ''}</span>
          <span>🪢 Vạch giữa (${ropePos === 0 ? 'Cân bằng' : ropePos < 0 ? `Đội Cam dẫn ${Math.abs(ropePos)} bước` : `Đội Xanh dẫn ${ropePos} bước`})</span>
          <span style="color:#1D4ED8;">🔵 ĐỘI XANH ${ropePos >= 3 ? '🏆 CHIẾN THẮNG!' : ''}</span>
        </div>
        <div style="position:relative;height:56px;display:flex;align-items:center;">
          <div style="position:absolute;left:50%;top:0;bottom:0;width:3px;background:#DC2626;"></div>
          <div style="width:100%;height:12px;border-radius:99px;background:repeating-linear-gradient(45deg,#B45309,#B45309 10px,#F59E0B 10px,#F59E0B 20px);"></div>
          <div style="position:absolute;left:${knotPct}%;transform:translateX(-50%);font-size:32px;transition:left 0.45s cubic-bezier(.34,1.56,.64,1);">🚩</div>
        </div>
      </div>

      <div class="flex flex-wrap justify-between items-center gap-2 mb-2">
        <div class="flex items-center gap-2 flex-wrap">
          <strong>Lượt trả lời:</strong>
          <button type="button" class="btn ${activeTeam === 'cam' ? 'btn-primary' : 'btn-secondary'} btn-sm tow-team" data-t="cam">🟠 Đội Cam</button>
          <button type="button" class="btn ${activeTeam === 'xanh' ? 'btn-primary' : 'btn-secondary'} btn-sm tow-team" data-t="xanh">🔵 Đội Xanh</button>
          <select id="tow-time" class="form-select" style="width:105px;padding:4px 8px;">
            ${[5, 10, 15, 20, 30, 45, 60].map((s) => `<option value="${s}" ${timeLimit === s ? 'selected' : ''}>${s}s</option>`).join('')}
          </select>
          <button type="button" class="btn btn-primary btn-sm" id="tow-start">▶ Bắt đầu</button>
        </div>
        <div id="tow-clock" class="game-timer-pill">Chờ Bắt đầu</div>
      </div>

      <div class="card-soft mb-2">
        <div style="font-size:23px;font-weight:700;">Câu ${qIdx + 1}: ${escapeHtml(q.question)}</div>
        ${q.image ? `<img src="${escapeHtml(q.image)}" alt="Minh họa" style="max-height:190px;border-radius:10px;margin-top:8px;" />` : ''}
      </div>

      <div class="quiz-option-grid">
        ${q.options.map((opt, i) => `<button type="button" class="quiz-option-btn tow-opt" data-oi="${i}"><span style="color:var(--orange-700);">${String.fromCharCode(65 + i)}.</span> ${escapeHtml(opt)}</button>`).join('')}
      </div>

      <div id="tow-fb" class="notice notice-info mt-3" style="font-weight:700;">Chọn đội đang giành quyền trả lời, chọn thời gian và nhấn <strong>▶ Bắt đầu</strong>!</div>
      <div class="flex flex-wrap gap-2 mt-2">
        <button type="button" class="btn btn-gold btn-sm" id="tow-reveal">👁 Giáo viên mở đáp án</button>
        <button type="button" class="btn btn-primary btn-sm" id="tow-next">Câu tiếp theo ➡</button>
        <button type="button" class="btn btn-secondary btn-sm" id="tow-reset">🔄 Kéo lại từ vạch giữa</button>
      </div>
    `;

    const clock = stage.querySelector('#tow-clock');
    const fb = stage.querySelector('#tow-fb');
    stage.querySelectorAll('.tow-team').forEach((b) => b.addEventListener('click', () => { activeTeam = b.dataset.t; draw(); }));
    stage.querySelector('#tow-time')?.addEventListener('change', (e) => { timeLimit = Number(e.target.value); });
    stage.querySelector('#tow-start')?.addEventListener('click', () => {
      if (started) return;
      started = true;
      timer.start(timeLimit, (rem) => { clock.textContent = `${rem}s`; clock.classList.toggle('urgent', rem <= 5 && rem > 0); }, () => {
        clock.textContent = 'Hết giờ!';
        fb.className = 'notice notice-warning mt-3';
        fb.textContent = '⏰ Hết giờ! Đáp án chưa tự mở — Giáo viên có thể chuyển lượt hoặc bấm mở đáp án.';
      });
    });

    stage.querySelectorAll('.tow-opt').forEach((btn) => btn.addEventListener('click', () => {
      if (answered) return;
      answered = true; timer.stop();
      if (Number(btn.dataset.oi) === q.answer) {
        btn.classList.add('correct');
        ropePos = activeTeam === 'cam' ? Math.max(-3, ropePos - 1) : Math.min(3, ropePos + 1);
        soundEngine.playCorrect();
        launchFireworks(Math.abs(ropePos) >= 3 ? 2500 : 1200);
        if (Math.abs(ropePos) >= 3) soundEngine.playVictory();
        showToast(activeTeam === 'cam' ? '🟠 Đội Cam kéo dây về phía mình 1 bước!' : '🔵 Đội Xanh kéo dây về phía mình 1 bước!', 'success');
        setTimeout(() => { qIdx = (qIdx + 1) % qs.length; started = false; answered = false; activeTeam = activeTeam === 'cam' ? 'xanh' : 'cam'; draw(); }, 1100);
      } else {
        btn.classList.add('wrong');
        soundEngine.playWrong();
        fb.className = 'notice notice-danger mt-3';
        fb.textContent = '❌ Chưa chính xác! Dây giữ nguyên vị trí — nhấn "Giáo viên mở đáp án" hoặc chuyển lượt đội kia.';
      }
    }));

    stage.querySelector('#tow-reveal')?.addEventListener('click', () => {
      timer.stop();
      stage.querySelector(`.tow-opt[data-oi="${q.answer}"]`)?.classList.add('correct');
      fb.className = 'notice notice-success mt-3';
      fb.textContent = `✅ Đáp án đúng: ${String.fromCharCode(65 + q.answer)}. ${q.options[q.answer]}`;
    });
    stage.querySelector('#tow-next')?.addEventListener('click', () => { qIdx = (qIdx + 1) % qs.length; started = false; answered = false; draw(); });
    stage.querySelector('#tow-reset')?.addEventListener('click', () => { ropePos = 0; qIdx = 0; started = false; answered = false; draw(); });
  }
  draw();
}

/* ==================== 4. Ô CHỮ BÍ MẬT (CROSSWORD + KEYWORD COLUMN) ==================== */
export function mountCrosswordEngine(stage, ctx) {
  const timer = createTimerController(ctx.setIntervalRef);
  let openedRows = new Set();
  let keywordRevealed = false;
  let activeRow = 0;
  let timeLimit = ctx.getDefaultTime();
  let running = false;

  const normalize = (s) => String(s || '').trim().toUpperCase().replace(/\s+/g, '');

  function draw() {
    timer.stop();
    const cw = ctx.getCrossword();
    const rows = cw.rows || [];
    const cur = rows[activeRow] || rows[0];

    stage.innerHTML = `
      <div class="grid-2" style="align-items:start;">
        <div class="card-soft">
          <div class="flex justify-between items-center mb-2">
            <h3 style="margin:0;color:var(--orange-700);">🔤 Bảng Ô chữ (${openedRows.size}/${rows.length} hàng ngang)</h3>
            <span class="badge badge-featured">Từ khóa: ${keywordRevealed ? escapeHtml(cw.keyword) : '★ ★ ★ ★ ★'}</span>
          </div>

          <div style="display:flex;flex-direction:column;gap:8px;margin:12px 0;">
            ${rows.map((r, ri) => {
              const chars = r.answer.replace(/\s+/g, '').split('');
              const isOpen = openedRows.has(ri);
              return `
                <div class="flex items-center gap-1" style="cursor:pointer;" data-cw-row="${ri}">
                  <button type="button" class="btn ${ri === activeRow ? 'btn-primary' : 'btn-secondary'} btn-sm" style="min-width:44px;padding:4px 8px;">H${ri + 1}</button>
                  <div class="flex gap-1 flex-wrap">
                    ${chars.map((ch, ci) => `
                      <span style="width:36px;height:38px;border-radius:8px;display:inline-flex;align-items:center;justify-content:center;font-weight:700;font-size:19px;border:2px solid ${ci === (r.keyIndex || 0) ? '#DC2626' : 'var(--border-orange)'};background:${isOpen ? (ci === (r.keyIndex || 0) ? '#FEF08A' : '#DCFCE7') : 'var(--surface)'};color:#1F1610;">
                        ${isOpen ? escapeHtml(ch) : ''}
                      </span>
                    `).join('')}
                  </div>
                </div>
              `;
            }).join('')}
          </div>

          <div class="flex flex-wrap gap-2 mt-2">
            <button type="button" class="btn btn-gold btn-sm" id="cw-open-kw">🔑 Giáo viên mở Từ khóa bí mật</button>
            <button type="button" class="btn btn-secondary btn-sm" id="cw-reset">🔄 Đóng lại chơi mới</button>
          </div>
        </div>

        <div class="card">
          <h3 style="color:var(--orange-700);">Gợi ý Hàng ngang số ${activeRow + 1} (${cur.answer.replace(/\s+/g, '').length} chữ cái)</h3>
          <div class="flex items-center gap-2 flex-wrap mb-2">
            <select id="cw-time" class="form-select" style="width:105px;padding:4px 8px;">
              ${[5, 10, 15, 20, 30, 45, 60].map((s) => `<option value="${s}" ${timeLimit === s ? 'selected' : ''}>${s}s</option>`).join('')}
            </select>
            <button type="button" class="btn btn-primary btn-sm" id="cw-start">▶ Bắt đầu</button>
            <span id="cw-clock" class="badge badge-api" style="font-size:17px;">Chờ Bắt đầu</span>
          </div>

          <p style="font-size:21px;font-weight:700;background:var(--gradient-soft);padding:14px;border-radius:12px;">${escapeHtml(cur.clue)}</p>

          <form id="cw-guess-form" class="flex gap-2 mb-2">
            <input type="text" id="cw-guess" class="form-control" placeholder="Nhập đáp án hàng ngang ${activeRow + 1}..." autocomplete="off" />
            <button type="submit" class="btn btn-primary">Kiểm tra</button>
          </form>

          <div id="cw-fb" class="notice notice-info">Ô chữ chỉ mở khi trả lời đúng hoặc khi giáo viên nhấn nút mở hàng ngang bên dưới (KHÔNG tự mở khi hết giờ).</div>
          <button type="button" class="btn btn-gold btn-sm" id="cw-manual-open">👁 Giáo viên mở Hàng ngang ${activeRow + 1}</button>
        </div>
      </div>
    `;

    const clock = stage.querySelector('#cw-clock');
    const fb = stage.querySelector('#cw-fb');
    stage.querySelectorAll('[data-cw-row]').forEach((el) => el.addEventListener('click', () => { activeRow = Number(el.dataset.cwRow); running = false; draw(); }));
    stage.querySelector('#cw-time')?.addEventListener('change', (e) => { timeLimit = Number(e.target.value); });
    stage.querySelector('#cw-start')?.addEventListener('click', () => {
      if (running) return;
      running = true;
      timer.start(timeLimit, (rem) => { clock.textContent = `${rem}s`; }, () => {
        running = false;
        clock.textContent = 'Hết giờ!';
        fb.className = 'notice notice-warning';
        fb.textContent = '⏰ Đã hết giờ! Hàng ngang CHƯA tự động mở. Giáo viên có thể chuyển lượt hoặc bấm mở hàng ngang.';
      });
    });

    stage.querySelector('#cw-guess-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      timer.stop(); running = false;
      const g = normalize(stage.querySelector('#cw-guess').value);
      if (g && g === normalize(cur.answer)) {
        openedRows.add(activeRow);
        soundEngine.playCorrect();
        launchFireworks(1500);
        showToast(`Chính xác! Đã mở Hàng ngang số ${activeRow + 1}: ${cur.answer}`, 'success');
        draw();
      } else {
        soundEngine.playWrong();
        fb.className = 'notice notice-danger';
        fb.textContent = '❌ Chưa trùng khớp! Hàng ngang vẫn đóng để học sinh khác thử sức.';
      }
    });

    stage.querySelector('#cw-manual-open')?.addEventListener('click', () => { openedRows.add(activeRow); soundEngine.playCorrect(); draw(); });
    stage.querySelector('#cw-open-kw')?.addEventListener('click', () => { keywordRevealed = true; rows.forEach((_, i) => openedRows.add(i)); soundEngine.playVictory(); launchFireworks(2000); draw(); });
    stage.querySelector('#cw-reset')?.addEventListener('click', () => { openedRows.clear(); keywordRevealed = false; activeRow = 0; draw(); });
  }
  draw();
}

/* ==================== 5. STAGE REVEAL: MẢNH GHÉP / TẤM MÀN / HANG BÍ MẬT ==================== */
export function mountStageRevealEngine(stage, ctx, variant) {
  // variant: 'puzzle' | 'curtain' | 'cave-doors'
  const timer = createTimerController(ctx.setIntervalRef);
  let opened = new Set();
  let activeSlot = null;
  let timeLimit = ctx.getDefaultTime();
  let running = false;

  const titles = {
    puzzle: { item: 'Mảnh ghép', action: 'mở Mảnh ghép', bg: 'var(--gradient-brand)', icon: '🧩' },
    curtain: { item: 'Tấm màn', action: 'vén Tấm màn', bg: 'linear-gradient(180deg,#991B1B 0%,#DC2626 60%,#7F1D1D 100%)', icon: '🎭' },
    'cave-doors': { item: 'Cửa hang', action: 'mở khóa Cửa hang', bg: 'linear-gradient(180deg,#57534E 0%,#292524 100%)', icon: '🗝️' }
  }[variant] || { item: 'Ô số', action: 'mở Ô số', bg: 'var(--gradient-brand)', icon: '🧩' };

  function draw() {
    timer.stop();
    const qs = ctx.getQuestions();
    const q = activeSlot !== null ? qs[activeSlot % qs.length] : null;
    const imgUrl = ctx.getRevealImage();

    stage.innerHTML = `
      <div class="grid-2" style="align-items:start;">
        <div>
          <div class="puzzle-stage">
            <img src="${escapeHtml(imgUrl)}" alt="Hình ảnh bí mật" style="width:100%;height:100%;object-fit:cover;" />
            <div class="puzzle-grid-overlay" style="${variant === 'curtain' ? 'grid-template-columns:repeat(6,1fr);grid-template-rows:1fr;' : ''}">
              ${[0, 1, 2, 3, 4, 5].map((i) => `
                <button type="button" class="puzzle-tile ${opened.has(i) ? 'opened' : ''}" data-slot="${i}" style="background:${titles.bg};${variant === 'curtain' && opened.has(i) ? 'transform:translateY(-100%);' : ''}">
                  <span style="font-size:${variant === 'curtain' ? '22px' : '28px'};">${titles.icon}</span>
                  <span style="font-size:${variant === 'curtain' ? '18px' : '22px'};">${titles.item} ${i + 1}</span>
                </button>
              `).join('')}
            </div>
          </div>
          <div class="flex justify-center flex-wrap gap-2 mt-2">
            <button type="button" class="btn btn-gold btn-sm" id="rv-open-all">👁 Giáo viên mở toàn bộ</button>
            <button type="button" class="btn btn-secondary btn-sm" id="rv-reset">🔄 Đóng lại chơi mới</button>
          </div>
        </div>

        <div class="card-soft">
          <h3 style="color:var(--orange-700);">Điều khiển ${titles.item} (${opened.size}/6 đã mở)</h3>
          ${q ? `
            <div class="flex items-center gap-2 flex-wrap mb-2">
              <span class="badge badge-featured">Đang chọn ${titles.item} ${activeSlot + 1}</span>
              <select id="rv-time" class="form-select" style="width:100px;padding:4px 8px;">
                ${[5, 10, 15, 20, 30, 45, 60].map((s) => `<option value="${s}" ${timeLimit === s ? 'selected' : ''}>${s}s</option>`).join('')}
              </select>
              <button type="button" class="btn btn-primary btn-sm" id="rv-start">▶ Bắt đầu</button>
              <span id="rv-clock" class="badge badge-api" style="font-size:16px;">Chờ Bắt đầu</span>
            </div>
            <p style="font-size:21px;font-weight:700;">${escapeHtml(q.question)}</p>
            ${q.image ? `<img src="${escapeHtml(q.image)}" alt="Minh họa câu hỏi" style="max-height:150px;border-radius:10px;margin-bottom:10px;" />` : ''}
            <div style="display:flex;flex-direction:column;gap:8px;">
              ${q.options.map((opt, oi) => `<button type="button" class="quiz-option-btn rv-opt" data-oi="${oi}" style="padding:10px 14px;font-size:18px;">${String.fromCharCode(65 + oi)}. ${escapeHtml(opt)}</button>`).join('')}
            </div>
            <div id="rv-msg" class="notice notice-info mt-2">Khi hết giờ ${titles.item.toLowerCase()} KHÔNG tự mở. Chỉ mở khi trả lời đúng hoặc giáo viên chủ động mở.</div>
            <button type="button" class="btn btn-gold btn-sm mt-1" id="rv-manual">🔓 Giáo viên chủ động ${titles.action} ${activeSlot + 1}</button>
          ` : `<p>Nhấn chọn một <strong>${titles.item} (1–6)</strong> bên trái để mở câu hỏi thử thách!</p>`}
        </div>
      </div>
    `;

    stage.querySelectorAll('[data-slot]').forEach((b) => b.addEventListener('click', () => { activeSlot = Number(b.dataset.slot); running = false; draw(); }));
    stage.querySelector('#rv-time')?.addEventListener('change', (e) => { timeLimit = Number(e.target.value); });
    stage.querySelector('#rv-start')?.addEventListener('click', () => {
      if (running) return;
      running = true;
      const cl = stage.querySelector('#rv-clock');
      const msg = stage.querySelector('#rv-msg');
      timer.start(timeLimit, (rem) => { cl.textContent = `${rem}s`; }, () => {
        running = false; cl.textContent = 'Hết giờ!';
        msg.className = 'notice notice-warning mt-2';
        msg.textContent = `⏰ Hết giờ! ${titles.item} KHÔNG tự động mở. Giáo viên nhấn nút mở thủ công nếu muốn.`;
      });
    });

    stage.querySelectorAll('.rv-opt').forEach((b) => b.addEventListener('click', () => {
      timer.stop(); running = false;
      soundEngine.playSelect();
      if (Number(b.dataset.oi) === q.answer) {
        b.classList.add('correct');
        opened.add(activeSlot);
        if (variant === 'cave-doors') soundEngine.playDoorOpen();
        else soundEngine.playPuzzleOpen();
        soundEngine.playCorrect();
        launchFireworks(1400);
        setTimeout(draw, 550);
      } else {
        b.classList.add('wrong', 'fx-shake');
        soundEngine.playWrong();
        stage.querySelector('#rv-msg').textContent = `❌ Chưa đúng! ${titles.item} vẫn giữ nguyên đóng.`;
      }
    }));

    stage.querySelector('#rv-manual')?.addEventListener('click', () => {
      opened.add(activeSlot);
      if (variant === 'cave-doors') soundEngine.playDoorOpen();
      else soundEngine.playPuzzleOpen();
      draw();
    });
    stage.querySelector('#rv-open-all')?.addEventListener('click', () => { [0, 1, 2, 3, 4, 5].forEach((i) => opened.add(i)); soundEngine.playVictory(); launchFireworks(1800); draw(); });
    stage.querySelector('#rv-reset')?.addEventListener('click', () => { opened.clear(); activeSlot = null; draw(); });
  }
  draw();
}

/* ==================== 6. THEMED BOARDS: HỘP QUÀ / ĐUA SAO / HÁI HOA / ĐUA XE KIẾN THỨC ==================== */
export function mountInteractiveBoardEngine(stage, ctx, variant) {
  // variant: 'gift-box' | 'star-race' | 'flower-pick' | 'car-quiz'
  const timer = createTimerController(ctx.setIntervalRef);
  let openedItems = new Set();
  let activeIdx = null;
  let timeLimit = ctx.getDefaultTime();
  let running = false;
  let racerPos = [0, 0, 0]; // For star-race & car-quiz (0..5 finish!)
  let activeTeam = 0;

  const isTrack = variant === 'star-race' || variant === 'car-quiz';
  const teamNames = variant === 'car-quiz' ? ['🏎️ Xe Đỏ', '🚙 Xe Cam', '🚕 Xe Vàng'] : ['🚀 Sao Cam', '⭐ Sao Vàng', '🌟 Sao Xanh'];

  function draw() {
    timer.stop();
    const qs = ctx.getQuestions();
    const q = activeIdx !== null ? qs[activeIdx % qs.length] : (isTrack ? qs[(racerPos[0] + racerPos[1] + racerPos[2]) % qs.length] : null);
    const isLuckyGift = variant === 'gift-box' && activeIdx === 2;

    stage.innerHTML = `
      ${isTrack ? `
        <div class="card-soft mb-3" style="background:${variant === 'car-quiz' ? '#1E293B' : 'linear-gradient(135deg,#312E81,#7C2D12)'};color:#FFFFFF;border:3px solid #FBBF24;">
          <div class="flex justify-between items-center mb-2 flex-wrap gap-2">
            <strong style="color:#FDE68A;font-size:20px;">${variant === 'car-quiz' ? '🏁 ĐƯỜNG ĐUA XE TRI THỨC (5 chặng về đích)' : '🌌 CUỘC ĐUA NGÔI SAO (5 sao chạm cúp)'}</strong>
            <div class="flex gap-1">
              ${teamNames.map((nm, ti) => `<button type="button" class="btn ${activeTeam === ti ? 'btn-gold' : 'btn-secondary'} btn-sm trk-team" data-ti="${ti}">${nm}</button>`).join('')}
            </div>
          </div>
          ${teamNames.map((nm, ti) => `
            <div style="display:flex;align-items:center;gap:10px;margin:8px 0;">
              <span style="min-width:120px;font-weight:700;color:#FFF7ED;">${nm} (${racerPos[ti]}/5)</span>
              <div style="flex:1;height:36px;background:rgba(255,255,255,0.14);border-radius:99px;position:relative;overflow:hidden;border:1px dashed rgba(255,255,255,0.35);">
                <div style="position:absolute;left:${Math.min(86, racerPos[ti] * 17)}%;top:3px;font-size:24px;transition:left 0.45s ease;">${variant === 'car-quiz' ? '🏎️' : '⭐'}</div>
                <span style="position:absolute;right:10px;top:4px;font-size:22px;">🏆</span>
              </div>
            </div>
          `).join('')}
        </div>
      ` : `
        <div class="grid-3 mb-3">
          ${[0, 1, 2, 3, 4, 5].map((i) => {
            const done = openedItems.has(i);
            const icon = variant === 'flower-pick' ? ['🌸', '🌺', '🌻', '🌷', '🌼', '💐'][i] : ['🎁', '🎀', '⭐', '🎁', '🎉', '🏆'][i];
            return `
              <button type="button" class="card card-hover brd-pick" data-i="${i}" style="text-align:center;min-height:110px;background:${done ? 'var(--success-bg)' : 'var(--gradient-soft)'};opacity:${done ? 0.65 : 1};">
                <div style="font-size:40px;">${icon}</div>
                <div style="font-size:20px;font-weight:700;color:var(--orange-700);">${variant === 'flower-pick' ? `Bông hoa số ${i + 1}` : `Hộp quà số ${i + 1}`} ${done ? '(Đã mở)' : ''}</div>
              </button>
            `;
          }).join('')}
        </div>
      `}

      <div class="card">
        ${isLuckyGift ? `
          <div class="text-center" style="padding:20px;">
            <div style="font-size:64px;">🎉🌟🎁</div>
            <h2 style="color:var(--orange-700);">CHÚC MỪNG HỘP QUÀ MAY MẮN!</h2>
            <p style="font-size:22px;">Bạn nhận ngay <strong>+15 điểm thưởng</strong> và một tràng pháo tay cổ vũ cả lớp mà không cần trả lời câu hỏi!</p>
            <button type="button" class="btn btn-gold" id="lucky-claim">👏 Nhận thưởng ngay</button>
          </div>
        ` : q ? `
          <div class="flex justify-between items-center flex-wrap gap-2 mb-2">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="badge badge-featured">${isTrack ? `Đội đang thi: ${teamNames[activeTeam]}` : `${variant === 'flower-pick' ? 'Bông hoa' : 'Hộp quà'} số ${activeIdx + 1}`}</span>
              <select id="bd-time" class="form-select" style="width:105px;padding:4px 8px;">
                ${[5, 10, 15, 20, 30, 45, 60].map((s) => `<option value="${s}" ${timeLimit === s ? 'selected' : ''}>${s}s</option>`).join('')}
              </select>
              <button type="button" class="btn btn-primary btn-sm" id="bd-start">▶ Bắt đầu</button>
            </div>
            <div id="bd-clock" class="game-timer-pill">Chờ Bắt đầu</div>
          </div>
          <p style="font-size:23px;font-weight:700;">${escapeHtml(q.question)}</p>
          ${q.image ? `<img src="${escapeHtml(q.image)}" alt="Minh họa" style="max-height:180px;border-radius:10px;margin-bottom:10px;" />` : ''}
          <div class="quiz-option-grid">
            ${q.options.map((opt, oi) => `<button type="button" class="quiz-option-btn bd-opt" data-oi="${oi}"><span style="color:var(--orange-700);">${String.fromCharCode(65 + oi)}.</span> ${escapeHtml(opt)}</button>`).join('')}
          </div>
          <div id="bd-fb" class="notice notice-info mt-2">Chọn thời gian và nhấn <strong>▶ Bắt đầu</strong>. Hết giờ đáp án không tự động mở.</div>
          <div class="flex flex-wrap gap-2 mt-2">
            <button type="button" class="btn btn-gold btn-sm" id="bd-reveal">👁 Giáo viên mở đáp án</button>
            <button type="button" class="btn btn-secondary btn-sm" id="bd-reset">🔄 Chơi lại từ đầu</button>
          </div>
        ` : `<p class="text-center" style="font-size:20px;">Hãy nhấn chọn một ${variant === 'flower-pick' ? '<strong>Bông hoa</strong>' : '<strong>Hộp quà</strong>'} ở phía trên để bắt đầu!</p>`}
      </div>
    `;

    stage.querySelectorAll('.trk-team').forEach((b) => b.addEventListener('click', () => { activeTeam = Number(b.dataset.ti); draw(); }));
    stage.querySelectorAll('.brd-pick').forEach((b) => b.addEventListener('click', () => {
      activeIdx = Number(b.dataset.i);
      running = false;
      if (variant === 'gift-box') soundEngine.playGiftOpen();
      else soundEngine.playSelect();
      draw();
    }));
    stage.querySelector('#lucky-claim')?.addEventListener('click', () => { openedItems.add(activeIdx); soundEngine.playGiftOpen(); soundEngine.playCheer(); soundEngine.playApplause(); launchFireworks(1800); activeIdx = null; draw(); });
    stage.querySelector('#bd-time')?.addEventListener('change', (e) => { timeLimit = Number(e.target.value); });
    stage.querySelector('#bd-start')?.addEventListener('click', () => {
      if (running) return;
      running = true;
      const cl = stage.querySelector('#bd-clock');
      const fb = stage.querySelector('#bd-fb');
      timer.start(timeLimit, (rem) => { cl.textContent = `${rem}s`; cl.classList.toggle('urgent', rem <= 5 && rem > 0); }, () => {
        running = false; cl.textContent = 'Hết giờ!';
        fb.className = 'notice notice-warning mt-2';
        fb.textContent = '⏰ Đã hết giờ! Đáp án CHƯA tự động mở — Giáo viên nhấn "Giáo viên mở đáp án" khi sẵn sàng.';
      });
    });

    stage.querySelectorAll('.bd-opt').forEach((b) => b.addEventListener('click', () => {
      timer.stop(); running = false;
      const fb = stage.querySelector('#bd-fb');
      soundEngine.playSelect();
      if (Number(b.dataset.oi) === q.answer) {
        b.classList.add('correct');
        soundEngine.playCorrect();
        soundEngine.playScoreUp();
        launchFireworks(1500);
        if (isTrack) {
          racerPos[activeTeam] = Math.min(5, racerPos[activeTeam] + 1);
          if (racerPos[activeTeam] >= 5) { soundEngine.playVictory(); soundEngine.playCheer(); showToast(`🏆 ${teamNames[activeTeam]} ĐÃ VỀ ĐÍCH CHIẾN THẮNG!`, 'success'); }
          setTimeout(() => { activeTeam = (activeTeam + 1) % 3; draw(); }, 950);
        } else {
          openedItems.add(activeIdx);
          fb.className = 'notice notice-success mt-2';
          fb.textContent = '🎉 Chính xác! Hãy chọn ô tiếp theo!';
        }
      } else {
        b.classList.add('wrong', 'fx-shake');
        soundEngine.playWrong();
        soundEngine.playLoseTurn();
        fb.className = 'notice notice-danger mt-2';
        fb.textContent = '❌ Chưa chính xác! Nhấn "Giáo viên mở đáp án" để công bố kết quả.';
      }
    }));

    stage.querySelector('#bd-reveal')?.addEventListener('click', () => {
      timer.stop();
      stage.querySelector(`.bd-opt[data-oi="${q.answer}"]`)?.classList.add('correct');
      stage.querySelector('#bd-fb').textContent = `✅ Đáp án đúng: ${String.fromCharCode(65 + q.answer)}. ${q.options[q.answer]}`;
    });
    stage.querySelector('#bd-reset')?.addEventListener('click', () => { openedItems.clear(); activeIdx = null; racerPos = [0, 0, 0]; activeTeam = 0; draw(); });
  }
  draw();
}
