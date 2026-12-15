/**
 * AI MASTER 360 - 5 Dedicated Interactive Review Game Engines
 * - minesweeper: Dò mìn kiến thức (4x4 interactive knowledge + bonus + mine board)
 * - fill-blank: Điền từ còn thiếu (Interactive fill-in-the-blank + Hint + Check)
 * - sentence-order: Sắp xếp câu (Clickable scrambled word chips)
 * - classify: Phân loại đối tượng (2-group interactive sorting board)
 * - target-pop: Chém hoa quả / Bắt bong bóng (Floating colorful answer targets)
 *
 * Lưu ý minh bạch: Bộ dữ liệu tích hợp sẵn được ghi rõ là "Dữ liệu mẫu chơi thử".
 */
import { audioManager } from '../utils/audio.js';
import { escapeHtml, showToast, launchFireworks } from '../utils/ui.js';

const SAMPLE_FILL_BLANKS = [
  { sentence: 'Công thức tính tốc độ chuyển động đều là v = ___ / t.', answer: 's', hint: 'Quãng đường đi được (1 chữ cái)' },
  { sentence: 'Thủ đô của nước Cộng hòa xã hội chủ nghĩa Việt Nam là ___.', answer: 'Hà Nội', hint: 'Thành phố ngàn năm văn hiến' },
  { sentence: 'Công thức hóa học của nước tinh khiết là ___.', answer: 'H2O', hint: 'Gồm 2 nguyên tử Hydro và 1 nguyên tử Oxy' },
  { sentence: 'Thể thức và kỹ thuật trình bày văn bản hành chính hiện hành thực hiện theo Nghị định số ___/2020/NĐ-CP.', answer: '30', hint: 'Số có 2 chữ số' }
];

const SAMPLE_SENTENCES = [
  { hint: 'Tục ngữ Việt Nam về tinh thần học tập', words: ['Học', 'thầy', 'không', 'tày', 'học', 'bạn'] },
  { hint: 'Khẩu hiệu hệ sinh thái AI MASTER 360', words: ['Kết nối', 'tri thức', 'Lan tỏa', 'sáng tạo', 'Kiến tạo', 'tương lai số'] },
  { hint: 'Quy trình 4 hoạt động bài dạy theo GDPT 2018', words: ['Khởi động', '→ Hình thành kiến thức', '→ Luyện tập', '→ Vận dụng'] }
];

const SAMPLE_CLASSIFY = {
  title: 'Phân loại Sinh vật / Hiện tượng (Dữ liệu mẫu chơi thử)',
  groupA: 'Động vật sống dưới nước',
  groupB: 'Động vật sống trên cạn',
  items: [
    { text: '🐟 Cá chép', group: 'A' },
    { text: '🐘 Voi châu Á', group: 'B' },
    { text: '🐬 Cá heo', group: 'A' },
    { text: '🦅 Đại bàng', group: 'B' },
    { text: '🐙 Bạch tuộc', group: 'A' },
    { text: '🦒 Hươu cao cổ', group: 'B' }
  ]
};

/* ==================== 1. DÒ MÌN KIẾN THỨC (MINESWEEPER) ==================== */
export function mountMinesweeperEngine(stage, ctx) {
  const qs = ctx.getQuestions();
  // Create 16 tiles: 10 knowledge tiles, 3 bonus stars, 3 surprise mines
  let board = [];
  let score = 0;
  let activeTileIdx = null;

  function initBoard() {
    const types = [
      ...Array(10).fill('quiz'),
      ...Array(3).fill('bonus'),
      ...Array(3).fill('mine')
    ].sort(() => Math.random() - 0.5);
    board = types.map((type, idx) => ({
      idx,
      type,
      opened: false,
      status: 'closed',
      qIndex: idx % qs.length
    }));
    score = 0;
    activeTileIdx = null;
    audioManager.playGameStart();
    draw();
  }

  function draw() {
    const activeTile = activeTileIdx !== null ? board[activeTileIdx] : null;
    const q = activeTile ? qs[activeTile.qIndex] : null;

    stage.innerHTML = `
      <div class="notice notice-info mb-2" style="font-size:15px;">
        <strong>Dữ liệu mẫu chơi thử:</strong> Chọn 1 ô bất kỳ trong 16 ô (10 ô câu hỏi kiến thức, 3 ô Sao thưởng +20đ, 3 ô Mìn trừ lượt). Nhấn <strong>⚙️ Thiết lập</strong> để nhập câu hỏi riêng của lớp.
      </div>
      <div class="flex justify-between items-center flex-wrap gap-2 mb-2">
        <strong style="font-size:20px;color:var(--orange-700);">💣 Điểm Dò mìn: ${score} điểm</strong>
        <button type="button" class="btn btn-secondary btn-sm" id="ms-reset">🔄 Xếp lại bàn mìn</button>
      </div>
      <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px;max-width:620px;margin:0 auto 16px;">
        ${board.map((t) => `
          <button type="button" class="btn ${t.opened ? (t.status === 'mine' ? 'btn-danger' : t.status === 'bonus' ? 'btn-gold' : 'btn-secondary') : 'btn-primary'} ms-tile ${t.opened ? 'fx-pop' : ''}" data-i="${t.idx}" style="height:76px;font-size:20px;" ${t.opened ? 'disabled' : ''}>
            ${!t.opened ? `Ô ${t.idx + 1}` : (t.status === 'mine' ? '💣 Mìn!' : t.status === 'bonus' ? '⭐ +20đ' : '✅ Xong')}
          </button>
        `).join('')}
      </div>
      ${activeTile && q ? `
        <div class="card fx-pop" style="border:2px solid var(--orange-500);">
          <h3 style="color:var(--orange-700);margin-bottom:10px;">Ô số ${activeTile.idx + 1} – Câu hỏi giải mã: ${escapeHtml(q.question)}</h3>
          <div class="grid-2">
            ${q.options.map((opt, oi) => `
              <button type="button" class="btn btn-secondary ms-opt" data-oi="${oi}" style="justify-content:flex-start;text-align:left;padding:12px 16px;">
                <strong>${String.fromCharCode(65 + oi)}.</strong> ${escapeHtml(opt)}
              </button>
            `).join('')}
          </div>
        </div>
      ` : ''}
    `;

    stage.querySelector('#ms-reset')?.addEventListener('click', initBoard);
    stage.querySelectorAll('.ms-tile').forEach((b) => {
      b.addEventListener('click', () => {
        const t = board[Number(b.dataset.i)];
        if (!t || t.opened) return;
        if (t.type === 'mine') {
          t.opened = true;
          t.status = 'mine';
          audioManager.playLoseTurn();
          b.classList.add('fx-shake');
          showToast(`💣 Ô ${t.idx + 1} trúng mìn! Mất lượt chơi này!`, 'error');
          activeTileIdx = null;
          draw();
        } else if (t.type === 'bonus') {
          t.opened = true;
          t.status = 'bonus';
          score += 20;
          audioManager.playGiftOpen();
          audioManager.playScoreUp();
          launchFireworks(1400);
          showToast(`⭐ Ô ${t.idx + 1} là Ngôi sao may mắn! +20 điểm!`, 'success');
          activeTileIdx = null;
          draw();
        } else {
          audioManager.playPuzzleOpen();
          activeTileIdx = t.idx;
          draw();
        }
      });
    });

    stage.querySelectorAll('.ms-opt').forEach((b) => {
      b.addEventListener('click', () => {
        if (!activeTile || !q) return;
        const chosen = Number(b.dataset.oi);
        audioManager.playSelect();
        if (chosen === q.answer) {
          activeTile.opened = true;
          activeTile.status = 'solved';
          score += 10;
          audioManager.playCorrect();
          audioManager.playScoreUp();
          showToast('✅ Chính xác! Đã gỡ an toàn ô kiến thức (+10đ).', 'success');
          activeTileIdx = null;
          if (board.filter((x) => x.type === 'quiz').every((x) => x.opened)) {
            audioManager.playVictory();
            launchFireworks(2200);
            showToast('🏆 Chúc mừng! Bạn đã chinh phục toàn bộ bàn Dò mìn kiến thức!', 'success');
          }
          draw();
        } else {
          audioManager.playWrong();
          b.classList.add('fx-shake');
          showToast('❌ Chưa chính xác! Đội khác có thể giành quyền trả lời.', 'error');
        }
      });
    });
  }

  initBoard();
}

/* ==================== 2. ĐIỀN TỪ CÒN THIẾU (FILL IN THE BLANK) ==================== */
export function mountFillBlankEngine(stage) {
  let idx = 0;
  let score = 0;
  let showHint = false;

  function draw() {
    const item = SAMPLE_FILL_BLANKS[idx % SAMPLE_FILL_BLANKS.length];
    stage.innerHTML = `
      <div class="notice notice-info mb-2" style="font-size:15px;">
        <strong>Dữ liệu mẫu chơi thử:</strong> Học sinh gõ từ/số còn thiếu vào chỗ trống <code>___</code> rồi nhấn <strong>Kiểm tra đáp án</strong>.
      </div>
      <div class="card text-center" style="border:2px solid var(--orange-500);padding:26px;">
        <div class="flex justify-between items-center mb-2">
          <span class="badge badge-featured">Câu ${idx + 1} / ${SAMPLE_FILL_BLANKS.length}</span>
          <strong style="color:var(--orange-700);font-size:20px;">Điểm: ${score}đ</strong>
        </div>
        <h2 style="color:var(--orange-700);margin:14px 0;">${escapeHtml(item.sentence)}</h2>
        ${showHint ? `<div class="notice notice-warning mb-2">💡 <strong>Gợi ý:</strong> ${escapeHtml(item.hint)}</div>` : ''}
        <form id="fb-form" style="max-width:460px;margin:0 auto;">
          <div class="form-group">
            <input type="text" id="fb-in" class="form-control text-center" style="font-size:22px;font-weight:700;" placeholder="Nhập từ còn thiếu..." required autocomplete="off" />
          </div>
          <div class="flex justify-center flex-wrap gap-2">
            <button type="submit" class="btn btn-primary">✅ Kiểm tra đáp án</button>
            <button type="button" class="btn btn-gold" id="fb-hint">💡 Xem gợi ý</button>
            <button type="button" class="btn btn-secondary" id="fb-next">Câu tiếp theo ➡</button>
          </div>
        </form>
      </div>
    `;
    stage.querySelector('#fb-hint')?.addEventListener('click', () => {
      audioManager.playClick();
      showHint = true;
      draw();
    });
    stage.querySelector('#fb-next')?.addEventListener('click', () => {
      audioManager.playClick();
      idx = (idx + 1) % SAMPLE_FILL_BLANKS.length;
      showHint = false;
      draw();
    });
    stage.querySelector('#fb-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = stage.querySelector('#fb-in').value.trim().toLowerCase();
      if (val === item.answer.trim().toLowerCase()) {
        score += 10;
        audioManager.playCorrect();
        audioManager.playCheer();
        launchFireworks(1400);
        showToast(`🎉 Tuyệt vời! Đáp án chính xác là "${item.answer}" (+10đ).`, 'success');
        idx = (idx + 1) % SAMPLE_FILL_BLANKS.length;
        showHint = false;
        draw();
      } else {
        audioManager.playWrong();
        stage.querySelector('#fb-in').classList.add('fx-shake');
        showToast('❌ Chưa đúng! Hãy thử lại hoặc bấm Xem gợi ý.', 'error');
      }
    });
  }

  audioManager.playGameStart();
  draw();
}

/* ==================== 3. SẮP XẾP CÂU (SENTENCE ORDERING) ==================== */
export function mountSentenceOrderEngine(stage) {
  let idx = 0;
  let score = 0;
  let pool = [];
  let chosen = [];

  function loadRound() {
    const item = SAMPLE_SENTENCES[idx % SAMPLE_SENTENCES.length];
    pool = item.words.map((w, i) => ({ id: i, text: w })).sort(() => Math.random() - 0.5);
    chosen = [];
    draw();
  }

  function draw() {
    const item = SAMPLE_SENTENCES[idx % SAMPLE_SENTENCES.length];
    stage.innerHTML = `
      <div class="notice notice-info mb-2" style="font-size:15px;">
        <strong>Dữ liệu mẫu chơi thử:</strong> Bấm lần lượt từng mảnh từ bên dưới để ghép thành câu hoàn chỉnh đúng trật tự.
      </div>
      <div class="card" style="border:2px solid var(--orange-500);">
        <div class="flex justify-between items-center mb-2">
          <span class="badge badge-featured">Vòng ${idx + 1} / ${SAMPLE_SENTENCES.length} · ${escapeHtml(item.hint)}</span>
          <strong style="color:var(--orange-700);font-size:20px;">Điểm: ${score}đ</strong>
        </div>
        <div class="card-soft mb-3" style="min-height:76px;display:flex;flex-wrap:wrap;gap:8px;align-items:center;border:2px dashed var(--orange-400);background:#FFF7ED;">
          ${chosen.length
            ? chosen.map((c, ci) => `<button type="button" class="btn btn-primary btn-sm so-unpick fx-pop" data-ci="${ci}">${escapeHtml(c.text)} ✕</button>`).join('')
            : '<span class="text-muted">Nhấn vào các thẻ từ bên dưới để xếp vào đây...</span>'}
        </div>
        <div class="flex flex-wrap gap-2 mb-3">
          ${pool.map((p, pi) => `<button type="button" class="btn btn-secondary so-pick" data-pi="${pi}" style="font-size:19px;">${escapeHtml(p.text)}</button>`).join('')}
        </div>
        <div class="flex flex-wrap gap-2">
          <button type="button" class="btn btn-gold" id="so-check">✅ Kiểm tra câu ghép</button>
          <button type="button" class="btn btn-ghost" id="so-reset">🔄 Xếp lại</button>
          <button type="button" class="btn btn-secondary" id="so-next">Vòng tiếp ➡</button>
        </div>
      </div>
    `;

    stage.querySelectorAll('.so-pick').forEach((b) => b.addEventListener('click', () => {
      audioManager.playSelect();
      const [w] = pool.splice(Number(b.dataset.pi), 1);
      if (w) chosen.push(w);
      draw();
    }));
    stage.querySelectorAll('.so-unpick').forEach((b) => b.addEventListener('click', () => {
      audioManager.playClick();
      const [w] = chosen.splice(Number(b.dataset.ci), 1);
      if (w) pool.push(w);
      draw();
    }));
    stage.querySelector('#so-reset')?.addEventListener('click', () => { audioManager.playClick(); loadRound(); });
    stage.querySelector('#so-next')?.addEventListener('click', () => { audioManager.playClick(); idx = (idx + 1) % SAMPLE_SENTENCES.length; loadRound(); });
    stage.querySelector('#so-check')?.addEventListener('click', () => {
      const target = item.words.join(' ');
      const userStr = chosen.map((c) => c.text).join(' ');
      if (userStr === target) {
        score += 15;
        audioManager.playVictory();
        launchFireworks(1600);
        showToast('🎉 Chính xác tuyệt đối! +15 điểm!', 'success');
        idx = (idx + 1) % SAMPLE_SENTENCES.length;
        loadRound();
      } else {
        audioManager.playWrong();
        showToast('❌ Thứ tự chưa đúng! Nhấn vào thẻ đã chọn để gỡ và xếp lại.', 'error');
      }
    });
  }

  audioManager.playGameStart();
  loadRound();
}

/* ==================== 4. PHÂN LOẠI ĐỐI TƯỢNG (CLASSIFY) ==================== */
export function mountClassifyEngine(stage) {
  let remaining = [...SAMPLE_CLASSIFY.items].sort(() => Math.random() - 0.5);
  let bucketA = [];
  let bucketB = [];
  let score = 0;

  function draw() {
    const current = remaining[0];
    stage.innerHTML = `
      <div class="notice notice-info mb-2" style="font-size:15px;">
        <strong>${escapeHtml(SAMPLE_CLASSIFY.title)}:</strong> Chọn đúng nhóm phân loại cho thẻ kiến thức đang hiển thị.
      </div>
      <div class="card text-center mb-3" style="border:2px solid var(--orange-500);">
        <div class="flex justify-between items-center mb-2">
          <span class="badge badge-featured">Còn lại: ${remaining.length} thẻ</span>
          <strong style="color:var(--orange-700);font-size:20px;">Điểm: ${score}đ</strong>
        </div>
        ${current ? `
          <div class="fx-pop" style="font-size:32px;font-weight:700;color:var(--orange-700);padding:18px;background:#FFF7ED;border-radius:16px;border:2px solid var(--orange-400);margin-bottom:14px;">
            ${escapeHtml(current.text)}
          </div>
          <div class="grid-2">
            <button type="button" class="btn btn-primary btn-lg cls-pick" data-g="A">📦 Nhóm A: ${escapeHtml(SAMPLE_CLASSIFY.groupA)}</button>
            <button type="button" class="btn btn-gold btn-lg cls-pick" data-g="B">📦 Nhóm B: ${escapeHtml(SAMPLE_CLASSIFY.groupB)}</button>
          </div>
        ` : `
          <h2 style="color:var(--success);">🏆 Hoàn thành phân loại xuất sắc! Tổng điểm: ${score}đ</h2>
          <button type="button" class="btn btn-primary mt-2" id="cls-replay">🔄 Chơi lại</button>
        `}
      </div>
      <div class="grid-2">
        <div class="card-soft"><strong>Nhóm A (${bucketA.length}):</strong> ${bucketA.map((x) => `<span class="badge badge-free" style="margin:3px;">${escapeHtml(x)}</span>`).join('')}</div>
        <div class="card-soft"><strong>Nhóm B (${bucketB.length}):</strong> ${bucketB.map((x) => `<span class="badge badge-featured" style="margin:3px;">${escapeHtml(x)}</span>`).join('')}</div>
      </div>
    `;

    stage.querySelector('#cls-replay')?.addEventListener('click', () => {
      remaining = [...SAMPLE_CLASSIFY.items].sort(() => Math.random() - 0.5);
      bucketA = []; bucketB = []; score = 0;
      audioManager.playGameStart();
      draw();
    });
    stage.querySelectorAll('.cls-pick').forEach((b) => {
      b.addEventListener('click', () => {
        if (!current) return;
        audioManager.playSelect();
        if (b.dataset.g === current.group) {
          score += 10;
          if (current.group === 'A') bucketA.push(current.text);
          else bucketB.push(current.text);
          remaining.shift();
          audioManager.playCorrect();
          audioManager.playScoreUp();
          if (!remaining.length) {
            audioManager.playVictory();
            launchFireworks(2000);
          }
          draw();
        } else {
          audioManager.playWrong();
          b.classList.add('fx-shake');
          showToast('❌ Nhầm nhóm rồi! Hãy quan sát đặc điểm đối tượng và chọn lại.', 'error');
        }
      });
    });
  }

  audioManager.playGameStart();
  draw();
}

/* ==================== 5. CHÉM HOA QUẢ / BẮT BONG BÓNG (TARGET POP) ==================== */
export function mountTargetPopEngine(stage, ctx, variant = 'fruit') {
  const qs = ctx.getQuestions();
  const isFruit = variant === 'fruit';
  const icons = isFruit ? ['🍉', '🍊', '🍓', '🍍'] : ['🫧', '🎈', '🔵', '🟣'];
  let qIdx = 0;
  let score = 0;

  function draw() {
    const q = qs[qIdx % qs.length];
    stage.innerHTML = `
      <div class="notice notice-info mb-2" style="font-size:15px;">
        <strong>${isFruit ? '🍉 Chém hoa quả' : '🫧 Bắt bong bóng'} (Dữ liệu mẫu chơi thử):</strong> Bấm chọn thật nhanh ${isFruit ? 'trái cây' : 'bong bóng'} mang đáp án đúng! Nhấn <strong>⚙️ Thiết lập</strong> để nhập câu hỏi của lớp.
      </div>
      <div class="card text-center" style="border:2px solid var(--orange-500);background:linear-gradient(180deg,#FFF7ED,#FFFFFF);">
        <div class="flex justify-between items-center mb-2">
          <span class="badge badge-featured">Câu ${qIdx + 1} / ${qs.length}</span>
          <strong style="color:var(--orange-700);font-size:20px;">Điểm: ${score}đ</strong>
        </div>
        <h2 style="color:var(--orange-700);margin-bottom:18px;">${escapeHtml(q.question)}</h2>
        <div class="grid-2" style="gap:16px;">
          ${q.options.map((opt, oi) => `
            <button type="button" class="btn btn-secondary tp-target fx-float" data-oi="${oi}" style="padding:20px;font-size:20px;border-radius:24px;border:2.5px solid var(--orange-400);background:#FFFFFF;animation-delay:${oi * 0.25}s;">
              <span style="font-size:32px;margin-right:8px;">${icons[oi % icons.length]}</span>
              <span><strong>${String.fromCharCode(65 + oi)}.</strong> ${escapeHtml(opt)}</span>
            </button>
          `).join('')}
        </div>
      </div>
    `;

    stage.querySelectorAll('.tp-target').forEach((b) => {
      b.addEventListener('click', () => {
        const oi = Number(b.dataset.oi);
        audioManager.playSelect();
        if (oi === q.answer) {
          score += 10;
          audioManager.playCorrect();
          audioManager.playCheer();
          launchFireworks(1400);
          showToast(`🎯 Trúng mục tiêu! Đáp án chính xác (+10đ).`, 'success');
          qIdx = (qIdx + 1) % qs.length;
          draw();
        } else {
          audioManager.playWrong();
          b.classList.add('fx-shake');
          showToast('❌ Trượt rồi! Hãy chọn lại mục tiêu chính xác.', 'error');
        }
      });
    });
  }

  audioManager.playGameStart();
  draw();
}
