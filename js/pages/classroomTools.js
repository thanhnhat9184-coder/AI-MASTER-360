/**
 * AI MASTER 360 - Mảng 3: TIỆN ÍCH LỚP HỌC (MỞ LÀ DÙNG NGAY)
 * 100% xử lý trên trình duyệt, không tốn điểm tín dụng AI.
 */
import { store } from '../store.js';
import { CLASSROOM_UTILITIES } from '../data/catalog.js';
import { soundEngine } from '../utils/audio.js';
import { renderQRSvg } from '../utils/qr.js';
import { escapeHtml, showToast, toggleFullscreen, launchFireworks } from '../utils/ui.js';
import { exportTextFile } from '../utils/export.js';
import { renderDomainAppSection, bindDomainAppSection } from '../components/domainAppHub.js';
import { renderDomainAudioSection, bindDomainAudioSection } from '../components/domainAudioHub.js';

export function renderClassroomToolsPage(container, params = {}) {
  let activeId = params.tool || 'countdown';
  let activeTimer = null;
  let micStream = null;
  let micRaf = null;

  const cleanup = () => {
    if (activeTimer) { clearInterval(activeTimer); activeTimer = null; }
    if (micRaf) { cancelAnimationFrame(micRaf); micRaf = null; }
    if (micStream) { micStream.getTracks().forEach((t) => t.stop()); micStream = null; }
  };

  function render() {
    cleanup();
    const cur = CLASSROOM_UTILITIES.find((u) => u.id === activeId) || CLASSROOM_UTILITIES[0];

    container.innerHTML = `
      <div class="container">
        <section class="page-banner">
          <div>
            <h1>⏱️ TIỆN ÍCH LỚP HỌC – MỞ LÀ DÙNG NGAY</h1>
            <p>${CLASSROOM_UTILITIES.length} công cụ giảng dạy thiết yếu chạy trực tiếp trên trình duyệt: Đồng hồ, Chia nhóm, Bảng điểm, Đèn giao thông, Đo tiếng ồn, Bảng viết, Mã QR, Phiếu khen thưởng.</p>
          </div>
          <span class="badge badge-browser" style="font-size:16px;padding:8px 14px;">⚡ Miễn phí 100% · Không dùng API AI</span>
        </section>

        ${renderDomainAppSection({
          category: 'Tiện ích lớp học',
          title: 'Kho Link App ngoài — Tiện ích Lớp học',
          subtitle: 'Đường dẫn các app hỗ trợ giờ dạy, điểm danh, quản lý lớp và công cụ máy chiếu do Admin cập nhật.'
        })}

        ${renderDomainAudioSection({
          category: 'Tiện ích lớp học',
          title: '🔊 Ô Âm thanh & Chuông báo — Tiện ích Lớp học',
          subtitle: 'Nhạc nền thảo luận nhóm, chuông báo hết giờ và hiệu lệnh lớp học do Admin cập nhật cho toàn hệ thống.'
        })}

        <div class="grid-2" style="grid-template-columns: 330px 1fr;align-items:start;">
          <aside class="card-soft" style="max-height:760px;overflow-y:auto;">
            <h3 style="color:var(--orange-700);margin-bottom:10px;">Chọn tiện ích nhanh</h3>
            <div style="display:flex;flex-direction:column;gap:7px;">
              ${CLASSROOM_UTILITIES.map((u) => `
                <button type="button" class="btn ${u.id === activeId ? 'btn-primary' : 'btn-ghost'} btn-sm util-pick" data-uid="${u.id}" style="justify-content:flex-start;text-align:left;white-space:normal;">
                  <span>${u.icon}</span> <span>${escapeHtml(u.name)}</span>
                </button>
              `).join('')}
            </div>
          </aside>

          <section class="card" id="classroom-stage-wrap">
            <div class="flex justify-between items-center flex-wrap gap-2 mb-3" style="border-bottom:2px solid var(--border-soft);padding-bottom:12px;">
              <div>
                <h2 style="margin:0;color:var(--orange-700);">${cur.icon} ${escapeHtml(cur.name)}</h2>
                <p class="text-muted" style="margin:2px 0 0;">${escapeHtml(cur.desc)}</p>
              </div>
              <button type="button" class="btn btn-primary btn-sm" id="util-fullscreen">⛶ Toàn màn hình</button>
            </div>
            <div id="util-stage"></div>
          </section>
        </div>
      </div>
    `;

    bindDomainAppSection(container, { category: 'Tiện ích lớp học', onChanged: render });
    bindDomainAudioSection(container, { category: 'Tiện ích lớp học', onChanged: render });

    container.querySelectorAll('.util-pick').forEach((b) => {
      b.addEventListener('click', () => { activeId = b.dataset.uid; render(); });
    });
    container.querySelector('#util-fullscreen')?.addEventListener('click', () => {
      toggleFullscreen(container.querySelector('#classroom-stage-wrap'));
    });

    const stage = container.querySelector('#util-stage');
    switch (activeId) {
      case 'countdown': mountCountdown(stage); break;
      case 'stopwatch': mountStopwatch(stage); break;
      case 'analog-clock': mountAnalogClock(stage); break;
      case 'wheel-quick':
        stage.innerHTML = `<div class="text-center" style="padding:30px;"><p>Mở ngay Vòng quay may mắn toàn màn hình với đầy đủ âm thanh và tải bản HTML ngoại tuyến.</p><a href="#tro-choi?game=vong-quay" class="btn btn-primary btn-lg">🎡 Mở Vòng quay may mắn</a></div>`;
        break;
      case 'group-split': mountGroupSplit(stage); break;
      case 'random-name': mountRandomName(stage); break;
      case 'scoreboard':
      case 'star-board': mountScoreboard(stage, activeId === 'star-board'); break;
      case 'dice-tool': mountDice(stage); break;
      case 'traffic-light': mountTrafficLight(stage); break;
      case 'bell-drum': mountBellDrum(stage); break;
      case 'class-commands': mountClassCommands(stage); break;
      case 'noise-meter': mountNoiseMeter(stage); break;
      case 'whiteboard': mountWhiteboard(stage); break;
      case 'seating-chart': mountSeatingChart(stage); break;
      case 'calculator': mountCalculator(stage); break;
      case 'geometry': mountGeometry(stage); break;
      case 'qr-gen': mountQRGen(stage); break;
      case 'flashcard': mountFlashcards(stage); break;
      case 'mindmap-quick': mountMindmap(stage); break;
      case 'timetable': mountTimetable(stage); break;
      case 'certificate': mountCertificate(stage); break;
      default: mountCountdown(stage);
    }
  }

  function mountCountdown(stage) {
    let secLeft = 300;
    stage.innerHTML = `
      <div class="text-center">
        <div id="cd-display" style="font-size:clamp(64px,11vw,118px);font-weight:700;color:var(--orange-700);margin:16px 0;">05:00</div>
        <div class="flex justify-center flex-wrap gap-2 mb-3">
          ${[60, 180, 300, 600, 900].map((s) => `<button type="button" class="btn btn-secondary btn-sm cd-preset" data-s="${s}">${s / 60} phút</button>`).join('')}
          <input type="number" id="cd-custom-min" class="form-control" style="width:110px;" value="5" min="1" max="120" />
          <button type="button" class="btn btn-ghost btn-sm" id="cd-set">Đặt phút</button>
        </div>
        <div class="flex justify-center gap-2">
          <button type="button" class="btn btn-primary btn-lg" id="cd-start">▶ Bắt đầu</button>
          <button type="button" class="btn btn-secondary btn-lg" id="cd-pause">⏸ Tạm dừng</button>
          <button type="button" class="btn btn-ghost btn-lg" id="cd-reset">🔄 Đặt lại</button>
        </div>
      </div>
    `;
    const disp = stage.querySelector('#cd-display');
    const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
    const upd = () => { disp.textContent = fmt(secLeft); disp.style.color = secLeft <= 10 ? 'var(--danger)' : 'var(--orange-700)'; };

    stage.querySelectorAll('.cd-preset').forEach((b) => b.addEventListener('click', () => { cleanup(); secLeft = Number(b.dataset.s); upd(); }));
    stage.querySelector('#cd-set')?.addEventListener('click', () => { cleanup(); secLeft = Math.max(1, Number(stage.querySelector('#cd-custom-min').value)) * 60; upd(); });
    stage.querySelector('#cd-start')?.addEventListener('click', () => {
      cleanup();
      activeTimer = setInterval(() => {
        if (secLeft > 0) {
          secLeft--;
          upd();
          if (secLeft <= 5 && secLeft > 0) soundEngine.playUrgentTick();
        } else {
          cleanup();
          soundEngine.playSchoolBell();
          showToast('⏰ Đã hết thời gian đếm ngược!', 'warning');
        }
      }, 1000);
    });
    stage.querySelector('#cd-pause')?.addEventListener('click', cleanup);
    stage.querySelector('#cd-reset')?.addEventListener('click', () => { cleanup(); secLeft = 300; upd(); });
  }

  function mountStopwatch(stage) {
    let ms = 0;
    const laps = [];
    stage.innerHTML = `
      <div class="text-center">
        <div id="sw-disp" style="font-size:clamp(54px,9vw,96px);font-weight:700;color:var(--orange-700);margin:14px 0;">00:00.0</div>
        <div class="flex justify-center flex-wrap gap-2 mb-3">
          <button type="button" class="btn btn-primary btn-lg" id="sw-start">▶ Bắt đầu</button>
          <button type="button" class="btn btn-secondary btn-lg" id="sw-stop">⏸ Dừng</button>
          <button type="button" class="btn btn-gold btn-lg" id="sw-lap">🚩 Ghi mốc</button>
          <button type="button" class="btn btn-ghost btn-lg" id="sw-reset">🔄 Đặt lại</button>
        </div>
        <div id="sw-laps" style="max-width:420px;margin:0 auto;text-align:left;"></div>
      </div>
    `;
    const disp = stage.querySelector('#sw-disp');
    const fmt = (m) => `${String(Math.floor(m / 60000)).padStart(2, '0')}:${String(Math.floor((m % 60000) / 1000)).padStart(2, '0')}.${Math.floor((m % 1000) / 100)}`;
    stage.querySelector('#sw-start')?.addEventListener('click', () => { cleanup(); activeTimer = setInterval(() => { ms += 100; disp.textContent = fmt(ms); }, 100); });
    stage.querySelector('#sw-stop')?.addEventListener('click', cleanup);
    stage.querySelector('#sw-lap')?.addEventListener('click', () => {
      laps.unshift(`Mốc ${laps.length + 1}: ${fmt(ms)}`);
      stage.querySelector('#sw-laps').innerHTML = laps.map((l) => `<div class="card-soft mb-1" style="padding:8px 14px;">${l}</div>`).join('');
    });
    stage.querySelector('#sw-reset')?.addEventListener('click', () => { cleanup(); ms = 0; laps.length = 0; disp.textContent = '00:00.0'; stage.querySelector('#sw-laps').innerHTML = ''; });
  }

  function mountAnalogClock(stage) {
    let teachingMode = false;
    let manualH = 9, manualM = 30;
    stage.innerHTML = `
      <div class="text-center">
        <div class="flex justify-center gap-2 mb-3">
          <button type="button" class="btn btn-primary btn-sm" id="clk-live">🕒 Giờ hiện tại</button>
          <button type="button" class="btn btn-gold btn-sm" id="clk-teach">🎓 Chế độ dạy xem giờ (Xoay kim)</button>
        </div>
        <svg id="analog-svg" viewBox="0 0 240 240" width="300" height="300" style="margin:0 auto;">
          <circle cx="120" cy="120" r="112" fill="#FFFBF5" stroke="#EA580C" stroke-width="6"/>
          ${Array.from({ length: 12 }, (_, i) => {
            const a = ((i + 1) * 30 - 90) * Math.PI / 180;
            return `<text x="${120 + Math.cos(a) * 88}" y="${127 + Math.sin(a) * 88}" text-anchor="middle" font-size="20" font-weight="bold" fill="#7C2D12">${i + 1}</text>`;
          }).join('')}
          <line id="hand-h" x1="120" y1="120" x2="120" y2="62" stroke="#1F1610" stroke-width="6" stroke-linecap="round"/>
          <line id="hand-m" x1="120" y1="120" x2="120" y2="38" stroke="#EA580C" stroke-width="4" stroke-linecap="round"/>
          <line id="hand-s" x1="120" y1="120" x2="120" y2="32" stroke="#DC2626" stroke-width="2" stroke-linecap="round"/>
          <circle cx="120" cy="120" r="6" fill="#7C2D12"/>
        </svg>
        <div id="clk-digital" style="font-size:32px;font-weight:700;color:var(--orange-700);margin-top:10px;"></div>
        <div id="clk-sliders" style="display:none;max-width:420px;margin:14px auto 0;">
          <label class="form-label">Chỉnh Giờ (<span id="lbl-h">9</span>)</label>
          <input type="range" id="rng-h" min="1" max="12" value="9" class="w-full" />
          <label class="form-label mt-1">Chỉnh Phút (<span id="lbl-m">30</span>)</label>
          <input type="range" id="rng-m" min="0" max="59" value="30" class="w-full" />
        </div>
      </div>
    `;
    const drawHands = (h, m, s = 0) => {
      const hAng = ((h % 12) * 30 + m * 0.5 - 90) * Math.PI / 180;
      const mAng = (m * 6 - 90) * Math.PI / 180;
      const sAng = (s * 6 - 90) * Math.PI / 180;
      stage.querySelector('#hand-h').setAttribute('x2', 120 + Math.cos(hAng) * 58);
      stage.querySelector('#hand-h').setAttribute('y2', 120 + Math.sin(hAng) * 58);
      stage.querySelector('#hand-m').setAttribute('x2', 120 + Math.cos(mAng) * 80);
      stage.querySelector('#hand-m').setAttribute('y2', 120 + Math.sin(mAng) * 80);
      stage.querySelector('#hand-s').setAttribute('x2', 120 + Math.cos(sAng) * 88);
      stage.querySelector('#hand-s').setAttribute('y2', 120 + Math.sin(sAng) * 88);
      stage.querySelector('#clk-digital').textContent = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}${teachingMode ? '' : ':' + String(s).padStart(2, '0')}`;
    };
    const tick = () => {
      if (teachingMode) drawHands(manualH, manualM, 0);
      else { const d = new Date(); drawHands(d.getHours(), d.getMinutes(), d.getSeconds()); }
    };
    tick();
    activeTimer = setInterval(tick, 1000);
    stage.querySelector('#clk-live')?.addEventListener('click', () => { teachingMode = false; stage.querySelector('#clk-sliders').style.display = 'none'; tick(); });
    stage.querySelector('#clk-teach')?.addEventListener('click', () => { teachingMode = true; stage.querySelector('#clk-sliders').style.display = 'block'; tick(); });
    stage.querySelector('#rng-h')?.addEventListener('input', (e) => { manualH = Number(e.target.value); stage.querySelector('#lbl-h').textContent = manualH; tick(); });
    stage.querySelector('#rng-m')?.addEventListener('input', (e) => { manualM = Number(e.target.value); stage.querySelector('#lbl-m').textContent = manualM; tick(); });
  }

  function mountGroupSplit(stage) {
    stage.innerHTML = `
      <div class="grid-2">
        <div>
          <label class="form-label">Danh sách học sinh (mỗi dòng 1 em)</label>
          <textarea id="gs-names" class="form-textarea" style="min-height:200px;">Nguyễn Minh An\nTrần Gia Bảo\nLê Thảo Chi\nPhạm Hoàng Dũng\nVũ Khánh Linh\nĐặng Quốc Huy\nBùi Ngọc Hân\nHoàng Anh Tuấn\nNgô Bảo Châu\nĐỗ Minh Khôi\nPhan Gia Hân\nLý Quang Minh</textarea>
          <div class="flex items-center gap-2 mt-2">
            <label class="form-label" style="margin:0;">Số nhóm:</label>
            <input type="number" id="gs-count" class="form-control" style="width:90px;" value="4" min="2" max="12" />
            <button type="button" class="btn btn-primary" id="gs-go">🔀 Chia nhóm ngay</button>
          </div>
        </div>
        <div id="gs-result" class="grid-2"></div>
      </div>
    `;
    const run = () => {
      const names = stage.querySelector('#gs-names').value.split('\n').map((s) => s.trim()).filter(Boolean).sort(() => Math.random() - 0.5);
      const k = Math.max(2, Math.min(12, Number(stage.querySelector('#gs-count').value) || 4));
      const groups = Array.from({ length: k }, () => []);
      names.forEach((n, i) => groups[i % k].push(n));
      stage.querySelector('#gs-result').innerHTML = groups.map((g, i) => `
        <div class="card-soft">
          <h4 style="color:var(--orange-700);">Nhóm ${i + 1} (${g.length} em)</h4>
          <ol style="padding-left:20px;margin:0;">${g.map((n) => `<li>${escapeHtml(n)}</li>`).join('')}</ol>
        </div>
      `).join('');
    };
    run();
    stage.querySelector('#gs-go')?.addEventListener('click', () => { soundEngine.playCorrect(); run(); });
  }

  function mountRandomName(stage) {
    let remaining = ['Nguyễn Minh An', 'Trần Gia Bảo', 'Lê Thảo Chi', 'Phạm Hoàng Dũng', 'Vũ Khánh Linh', 'Đặng Quốc Huy'];
    stage.innerHTML = `
      <div class="text-center">
        <div id="rn-picked" style="font-size:clamp(32px,5vw,52px);font-weight:700;color:var(--orange-700);padding:26px;background:var(--gradient-soft);border-radius:16px;border:2px solid var(--border-orange);margin-bottom:16px;">
          Nhấn nút bên dưới để gọi tên!
        </div>
        <button type="button" class="btn btn-primary btn-lg" id="rn-btn">🎯 Gọi tên ngẫu nhiên</button>
        <div class="form-group mt-3" style="max-width:520px;margin:18px auto 0;text-align:left;">
          <label class="form-label">Chỉnh danh sách lớp:</label>
          <textarea id="rn-list" class="form-textarea">${remaining.join('\n')}</textarea>
        </div>
      </div>
    `;
    stage.querySelector('#rn-btn')?.addEventListener('click', () => {
      const list = stage.querySelector('#rn-list').value.split('\n').map((s) => s.trim()).filter(Boolean);
      if (!list.length) return;
      const pick = list[Math.floor(Math.random() * list.length)];
      stage.querySelector('#rn-picked').textContent = `🌟 Xin mời em: ${pick}`;
      soundEngine.playCorrect();
    });
  }

  function mountScoreboard(stage, isStars) {
    const groups = [
      { name: 'Tổ 1', val: 5 },
      { name: 'Tổ 2', val: 7 },
      { name: 'Tổ 3', val: 6 },
      { name: 'Tổ 4', val: 8 }
    ];
    const renderBoard = () => {
      stage.innerHTML = `
        <div class="grid-4">
          ${groups.map((g, i) => `
            <div class="card text-center">
              <h3 style="color:var(--orange-700);">${escapeHtml(g.name)}</h3>
              <div style="font-size:48px;font-weight:700;margin:10px 0;">${g.val} ${isStars ? '⭐' : 'đ'}</div>
              ${isStars ? `<div style="min-height:28px;margin-bottom:10px;">${'⭐'.repeat(Math.min(12, g.val))}</div>` : ''}
              <div class="flex justify-center gap-2">
                <button type="button" class="btn btn-ghost btn-sm sb-dec" data-i="${i}">−</button>
                <button type="button" class="btn btn-primary btn-sm sb-inc" data-i="${i}">+ ${isStars ? '1 Sao' : '10đ'}</button>
              </div>
            </div>
          `).join('')}
        </div>
      `;
      stage.querySelectorAll('.sb-inc').forEach((b) => b.addEventListener('click', () => { groups[b.dataset.i].val += isStars ? 1 : 10; soundEngine.playScoreUp(); renderBoard(); }));
      stage.querySelectorAll('.sb-dec').forEach((b) => b.addEventListener('click', () => { groups[b.dataset.i].val = Math.max(0, groups[b.dataset.i].val - (isStars ? 1 : 5)); soundEngine.playLoseTurn(); renderBoard(); }));
    };
    renderBoard();
  }

  function mountDice(stage) {
    const faces = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
    stage.innerHTML = `
      <div class="text-center">
        <div id="dice-out" style="font-size:110px;line-height:1.2;margin:16px 0;color:var(--orange-700);">🎲 🎲</div>
        <div id="dice-sum" style="font-size:26px;font-weight:700;margin-bottom:16px;">Chọn số lượng xúc xắc và nhấn Tung!</div>
        <div class="flex justify-center items-center gap-2">
          <select id="dice-cnt" class="form-select" style="width:140px;"><option value="1">1 xúc xắc</option><option value="2" selected>2 xúc xắc</option><option value="3">3 xúc xắc</option></select>
          <button type="button" class="btn btn-primary btn-lg" id="dice-roll">🎲 Tung xúc xắc</button>
        </div>
      </div>
    `;
    stage.querySelector('#dice-roll')?.addEventListener('click', () => {
      const cnt = Number(stage.querySelector('#dice-cnt').value);
      const vals = Array.from({ length: cnt }, () => Math.floor(Math.random() * 6) + 1);
      stage.querySelector('#dice-out').textContent = vals.map((v) => faces[v - 1]).join(' ');
      stage.querySelector('#dice-sum').textContent = `Kết quả: ${vals.join(' + ')} = ${vals.reduce((a, b) => a + b, 0)}`;
      soundEngine.playDiceRoll();
    });
  }

  function mountTrafficLight(stage) {
    let state = 'green';
    const labels = {
      red: '🔴 ĐÈN ĐỎ: Giữ trật tự tuyệt đối – Tập trung lắng nghe / Làm bài cá nhân',
      yellow: '🟡 ĐÈN VÀNG: Thảo luận nhóm nhỏ – Nói đủ nghe trong bàn',
      green: '🟢 ĐÈN XANH: Hoạt động tích cực – Tự do trao đổi & di chuyển khi cần'
    };
    const draw = () => {
      stage.innerHTML = `
        <div class="text-center">
          <div class="traffic-light-box mb-3">
            <button type="button" class="traffic-bulb red ${state === 'red' ? 'on' : ''}" data-c="red" aria-label="Đèn đỏ"></button>
            <button type="button" class="traffic-bulb yellow ${state === 'yellow' ? 'on' : ''}" data-c="yellow" aria-label="Đèn vàng"></button>
            <button type="button" class="traffic-bulb green ${state === 'green' ? 'on' : ''}" data-c="green" aria-label="Đèn xanh"></button>
          </div>
          <div style="font-size:26px;font-weight:700;color:var(--orange-700);">${labels[state]}</div>
        </div>
      `;
      stage.querySelectorAll('.traffic-bulb').forEach((b) => b.addEventListener('click', () => { state = b.dataset.c; soundEngine.playTick(); draw(); }));
    };
    draw();
  }

  function mountBellDrum(stage) {
    stage.innerHTML = `
      <div class="grid-3 mb-3">
        <button type="button" class="card card-hover text-center" id="snd-bell"><div style="font-size:48px;">🔔</div><h3>Chuông vào lớp</h3></button>
        <button type="button" class="card card-hover text-center" id="snd-drum"><div style="font-size:48px;">🥁</div><h3>Tiếng trống trường</h3></button>
        <button type="button" class="card card-hover text-center" id="snd-cheer"><div style="font-size:48px;">🎉</div><h3>Cổ vũ cả lớp</h3></button>
        <button type="button" class="card card-hover text-center" id="snd-applause"><div style="font-size:48px;">👏</div><h3>Vỗ tay khen ngợi</h3></button>
        <button type="button" class="card card-hover text-center" id="snd-victory"><div style="font-size:48px;">🎺</div><h3>Nhạc chiến thắng</h3></button>
        <button type="button" class="card card-hover text-center" id="snd-firework"><div style="font-size:48px;">🎆</div><h3>Pháo hoa chúc mừng</h3></button>
      </div>
      <div class="card-soft text-center">
        <strong>Mẹo lớp học:</strong> Nhấn biểu tượng chiếc loa 🔊 ở góc trên thanh menu để mở <strong>Bảng điều khiển 26 Âm thanh &amp; 3 Nhạc nền</strong> (Vui nhộn / Hồi hộp / Mầm non) bất kỳ lúc nào!
      </div>
    `;
    stage.querySelector('#snd-bell')?.addEventListener('click', () => soundEngine.playSchoolBell());
    stage.querySelector('#snd-drum')?.addEventListener('click', () => soundEngine.playDrum());
    stage.querySelector('#snd-cheer')?.addEventListener('click', () => soundEngine.playCheer());
    stage.querySelector('#snd-applause')?.addEventListener('click', () => soundEngine.playApplause());
    stage.querySelector('#snd-victory')?.addEventListener('click', () => soundEngine.playVictory());
    stage.querySelector('#snd-firework')?.addEventListener('click', () => { soundEngine.playFirework(); launchFireworks(1800); });
  }

  function mountClassCommands(stage) {
    const cmds = ['🤫 TRẬT TỰ LẮNG NGHE', '🗣️ THẢO LUẬN NHÓM', '✍️ LÀM BÀI CÁ NHÂN', '📝 NỘP PHIẾU HỌC TẬP', '👏 TUYÊN DƯƠNG CẢ LỚP', '🧹 THU DỌN ĐỒ DÙNG'];
    stage.innerHTML = `
      <div id="cmd-banner" style="background:var(--gradient-hero);color:#FFF;border-radius:18px;padding:48px 24px;text-align:center;font-size:clamp(30px,5vw,56px);font-weight:700;margin-bottom:18px;">
        ${cmds[0]}
      </div>
      <div class="flex flex-wrap justify-center gap-2">
        ${cmds.map((c) => `<button type="button" class="btn btn-secondary cmd-pick">${c}</button>`).join('')}
      </div>
    `;
    stage.querySelectorAll('.cmd-pick').forEach((b) => b.addEventListener('click', () => {
      stage.querySelector('#cmd-banner').textContent = b.textContent;
      soundEngine.playSchoolBell();
    }));
  }

  function mountNoiseMeter(stage) {
    stage.innerHTML = `
      <div class="notice notice-warning">
        🔒 <strong>Quyền riêng tư Micro:</strong> Công cụ chỉ đo cường độ âm thanh trực tiếp trên thiết bị của bạn khi bạn nhấn "Bật Micro". Hệ thống <strong>không ghi âm và không gửi âm thanh</strong> đi bất cứ đâu.
      </div>
      <div class="text-center">
        <div id="nm-status" style="font-size:28px;font-weight:700;color:var(--orange-700);margin-bottom:12px;">Chưa bật Micro</div>
        <div style="height:40px;background:var(--surface-alt);border:2px solid var(--border-orange);border-radius:99px;overflow:hidden;max-width:600px;margin:0 auto 18px;">
          <div id="nm-bar" style="height:100%;width:0%;background:var(--gradient-brand);transition:width 0.08s;"></div>
        </div>
        <button type="button" class="btn btn-primary" id="nm-start">🎙️ Cấp quyền & Bật đo tiếng ồn</button>
        <button type="button" class="btn btn-secondary" id="nm-stop">⏹ Dừng đo</button>
      </div>
    `;
    stage.querySelector('#nm-start')?.addEventListener('click', async () => {
      try {
        micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const src = ctx.createMediaStreamSource(micStream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 256;
        src.connect(analyser);
        const data = new Uint8Array(analyser.frequencyBinCount);
        const loop = () => {
          analyser.getByteFrequencyData(data);
          const avg = data.reduce((a, b) => a + b, 0) / data.length;
          const pct = Math.min(100, Math.round((avg / 95) * 100));
          stage.querySelector('#nm-bar').style.width = pct + '%';
          stage.querySelector('#nm-status').textContent = pct < 35 ? `🟢 Yên tĩnh (${pct}%)` : pct < 70 ? `🟡 Thảo luận vừa phải (${pct}%)` : `🔴 Quá ồn! Xin giữ trật tự (${pct}%)`;
          micRaf = requestAnimationFrame(loop);
        };
        loop();
      } catch {
        showToast('Không thể truy cập Micro (thiết bị không có mic hoặc chưa cấp quyền).', 'warning');
      }
    });
    stage.querySelector('#nm-stop')?.addEventListener('click', () => {
      cleanup();
      stage.querySelector('#nm-bar').style.width = '0%';
      stage.querySelector('#nm-status').textContent = 'Đã dừng đo tiếng ồn';
    });
  }

  function mountWhiteboard(stage) {
    stage.innerHTML = `
      <div class="flex flex-wrap gap-2 items-center mb-2">
        <label style="font-weight:700;">Màu bút:</label>
        <input type="color" id="wb-color" value="#EA580C" />
        <label style="font-weight:700;">Cỡ nét:</label>
        <input type="range" id="wb-size" min="2" max="24" value="4" />
        <button type="button" class="btn btn-secondary btn-sm" id="wb-clear">🗑️ Xóa bảng</button>
        <button type="button" class="btn btn-gold btn-sm" id="wb-save">📥 Lưu ảnh PNG</button>
      </div>
      <canvas id="wb-canvas" class="whiteboard-canvas" width="900" height="420"></canvas>
    `;
    const canvas = stage.querySelector('#wb-canvas');
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    let drawing = false;
    const pos = (e) => {
      const r = canvas.getBoundingClientRect();
      const pt = e.touches ? e.touches[0] : e;
      return { x: ((pt.clientX - r.left) * canvas.width) / r.width, y: ((pt.clientY - r.top) * canvas.height) / r.height };
    };
    const start = (e) => { drawing = true; const p = pos(e); ctx.beginPath(); ctx.moveTo(p.x, p.y); };
    const move = (e) => {
      if (!drawing) return;
      e.preventDefault();
      const p = pos(e);
      ctx.strokeStyle = stage.querySelector('#wb-color').value;
      ctx.lineWidth = Number(stage.querySelector('#wb-size').value);
      ctx.lineCap = 'round';
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
    };
    const end = () => { drawing = false; };
    canvas.addEventListener('mousedown', start); canvas.addEventListener('mousemove', move); window.addEventListener('mouseup', end);
    canvas.addEventListener('touchstart', start, { passive: false }); canvas.addEventListener('touchmove', move, { passive: false }); canvas.addEventListener('touchend', end);
    stage.querySelector('#wb-clear')?.addEventListener('click', () => { ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, canvas.width, canvas.height); });
    stage.querySelector('#wb-save')?.addEventListener('click', () => {
      const a = document.createElement('a'); a.href = canvas.toDataURL('image/png'); a.download = 'bang-viet-edu-ai-pro.png'; a.click();
    });
  }

  function mountCalculator(stage) {
    let expr = '';
    const keys = ['7','8','9','/','4','5','6','*','1','2','3','-','0','.','=','+','(',' )','C','⌫'];
    stage.innerHTML = `
      <div style="max-width:360px;margin:0 auto;">
        <input type="text" id="calc-screen" class="form-control mb-2" style="font-size:28px;text-align:right;font-weight:700;" readonly value="0" />
        <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;">
          ${keys.map((k) => `<button type="button" class="btn ${k === '=' ? 'btn-primary' : 'btn-secondary'} calc-k" data-k="${k.trim()}">${k.trim()}</button>`).join('')}
        </div>
      </div>
    `;
    const scr = stage.querySelector('#calc-screen');
    stage.querySelectorAll('.calc-k').forEach((b) => b.addEventListener('click', () => {
      const k = b.dataset.k;
      if (k === 'C') expr = '';
      else if (k === '⌫') expr = expr.slice(0, -1);
      else if (k === '=') {
        try {
          if (/^[0-9+\-*/().\s]+$/.test(expr)) expr = String(Function(`"use strict";return (${expr})`)());
          else throw new Error();
        } catch { expr = 'Lỗi cú pháp'; }
      } else expr += k;
      scr.value = expr || '0';
    }));
  }

  function mountGeometry(stage) {
    let deg = 60;
    const draw = () => {
      const rad = (deg * Math.PI) / 180;
      const x2 = 200 + Math.cos(-rad) * 140;
      const y2 = 200 + Math.sin(-rad) * 140;
      const kind = deg < 90 ? 'Góc nhọn' : deg === 90 ? 'Góc vuông' : deg < 180 ? 'Góc tù' : 'Góc bẹt';
      stage.innerHTML = `
        <div class="text-center">
          <svg viewBox="0 0 400 230" width="460" style="margin:0 auto;background:#FFFBF5;border:2px solid var(--border-orange);border-radius:14px;">
            <path d="M 60 200 A 140 140 0 0 1 340 200 Z" fill="rgba(251,146,60,0.12)" stroke="#EA580C" stroke-width="2"/>
            <line x1="200" y1="200" x2="340" y2="200" stroke="#1F1610" stroke-width="4"/>
            <line x1="200" y1="200" x2="${x2}" y2="${y2}" stroke="#EA580C" stroke-width="4"/>
            <circle cx="200" cy="200" r="5" fill="#7C2D12"/>
            <text x="200" y="34" text-anchor="middle" font-size="22" font-weight="bold" fill="#C2410C">${deg}° – ${kind}</text>
          </svg>
          <div style="max-width:440px;margin:14px auto 0;">
            <label class="form-label">Kéo điều chỉnh số đo góc (0° – 180°): <strong>${deg}°</strong></label>
            <input type="range" id="geo-deg" min="5" max="180" value="${deg}" class="w-full" />
          </div>
        </div>
      `;
      stage.querySelector('#geo-deg')?.addEventListener('input', (e) => { deg = Number(e.target.value); draw(); });
    };
    draw();
  }

  function mountQRGen(stage) {
    let text = 'https://thanhnhat9184-coder.github.io/edu-ai-pro/';
    const draw = () => {
      let svg = '';
      let err = '';
      try { svg = renderQRSvg(text, '#1F1610', '#FFFFFF', 250); } catch (e) { err = e.message; }
      stage.innerHTML = `
        <div class="grid-2" style="align-items:center;">
          <div>
            <label class="form-label">Nhập đường dẫn bài giảng, Google Form hoặc nội dung</label>
            <input type="text" id="qr-in" class="form-control mb-2" value="${escapeHtml(text)}" />
            <div class="flex gap-2">
              <button type="button" class="btn btn-primary" id="qr-make">📱 Tạo mã QR</button>
              <button type="button" class="btn btn-gold" id="qr-dl">📥 Tải mã QR (.svg)</button>
            </div>
            <p class="form-hint mt-1">Tạo trực tiếp trên trình duyệt theo chuẩn QR quốc tế (quét được bằng Zalo/Camera điện thoại).</p>
          </div>
          <div class="text-center">
            ${err ? `<div class="notice notice-warning">${escapeHtml(err)}</div>` : `<div style="display:inline-block;padding:14px;background:#FFF;border:3px solid var(--border-orange);border-radius:16px;">${svg}</div>`}
          </div>
        </div>
      `;
      stage.querySelector('#qr-make')?.addEventListener('click', () => { text = stage.querySelector('#qr-in').value.trim() || 'AI MASTER 360'; draw(); });
      stage.querySelector('#qr-dl')?.addEventListener('click', () => {
        if (!svg) return;
        exportTextFile('ma-qr-edu-ai-pro.svg', svg, 'image/svg+xml;charset=utf-8');
        showToast('Đã tải mã QR chất lượng vector (.svg)!', 'success');
      });
    };
    draw();
  }

  function mountSeatingChart(stage) {
    let seats = [...(store.getState().gameStorage?.seatingSeats || store.getState().homeroom?.students?.map((x) => x.name) || [])];
    let selectedSwap = null;

    const draw = () => {
      stage.innerHTML = `
        <div class="flex flex-wrap justify-between items-center gap-2 mb-3">
          <div class="flex flex-wrap gap-2">
            <button type="button" class="btn btn-primary btn-sm" id="sc-shuffle">🔀 Đảo chỗ ngồi ngẫu nhiên</button>
            <button type="button" class="btn btn-gold btn-sm" id="sc-save">💾 Lưu sơ đồ chỗ ngồi</button>
            <button type="button" class="btn btn-secondary btn-sm" onclick="window.print()">🖨️ In sơ đồ lớp</button>
          </div>
          <small class="text-muted">Nhấp trực tiếp tên để sửa, hoặc nhấn nút "Đổi chỗ" ở 2 ghế để hoán đổi.</small>
        </div>
        <div style="background:var(--gradient-brand);color:#FFF;text-align:center;padding:10px;border-radius:12px;font-weight:700;margin-bottom:14px;">BẢNG ĐEN · BÀN GIÁO VIÊN</div>
        <div class="seating-grid">
          ${seats.map((name, i) => `
            <div class="seat-desk" style="${selectedSwap === i ? 'border:3px solid #16A34A;background:var(--success-bg);' : ''}">
              <small class="text-muted">Bàn ${Math.floor(i / 2) + 1} · Ghế ${(i % 2) + 1}</small>
              <div contenteditable="true" class="sc-name" data-i="${i}" style="font-weight:700;font-size:17px;margin:4px 0;">${escapeHtml(name)}</div>
              <button type="button" class="btn btn-ghost btn-sm sc-swap" data-i="${i}" style="padding:2px 8px;font-size:14px;">${selectedSwap === i ? 'Đang chọn...' : '⇄ Đổi chỗ'}</button>
            </div>
          `).join('')}
        </div>
      `;

      stage.querySelectorAll('.sc-name').forEach((el) => el.addEventListener('blur', () => { seats[Number(el.dataset.i)] = el.textContent.trim(); }));
      stage.querySelectorAll('.sc-swap').forEach((b) => b.addEventListener('click', () => {
        const idx = Number(b.dataset.i);
        if (selectedSwap === null) { selectedSwap = idx; draw(); }
        else {
          [seats[selectedSwap], seats[idx]] = [seats[idx], seats[selectedSwap]];
          selectedSwap = null; soundEngine.playTick(); draw();
        }
      }));
      stage.querySelector('#sc-shuffle')?.addEventListener('click', () => { seats.sort(() => Math.random() - 0.5); soundEngine.playCorrect(); draw(); });
      stage.querySelector('#sc-save')?.addEventListener('click', () => {
        store.update((s) => { s.gameStorage.seatingSeats = [...seats]; });
        showToast('Đã lưu sơ đồ chỗ ngồi vào máy!', 'success');
      });
    };
    draw();
  }

  function mountFlashcards(stage) {
    let idx = 0, flipped = false;
    const draw = () => {
      const cards = store.getState().gameStorage?.flashcards || [];
      const c = cards[idx] || { front: 'Chưa có thẻ', back: 'Hãy thêm thẻ mới bên dưới' };
      stage.innerHTML = `
        <div class="text-center mb-3">
          <div id="fc-box" class="card card-hover" style="max-width:560px;min-height:200px;margin:0 auto 14px;display:flex;flex-direction:column;justify-content:center;cursor:pointer;background:${flipped ? 'var(--success-bg)' : 'var(--gradient-soft)'};">
            <small class="text-muted">${flipped ? 'MẶT SAU (ĐÁP ÁN / GIẢI THÍCH)' : 'MẶT TRƯỚC (TỪ KHÓA / CÂU HỎI) – Nhấn để lật'}</small>
            <div style="font-size:27px;font-weight:700;margin-top:10px;">${escapeHtml(flipped ? c.back : c.front)}</div>
          </div>
          <div class="flex justify-center flex-wrap gap-2">
            <button type="button" class="btn btn-secondary btn-sm" id="fc-prev">⬅ Thẻ trước</button>
            <button type="button" class="btn btn-primary btn-sm" id="fc-flip">🔄 Lật thẻ (${cards.length ? idx + 1 : 0}/${cards.length})</button>
            <button type="button" class="btn btn-secondary btn-sm" id="fc-next">Thẻ sau ➡</button>
          </div>
        </div>
        <form id="fc-add" class="card-soft">
          <h4 style="color:var(--orange-700);margin-bottom:8px;">➕ Thêm thẻ Flashcard mới (Tự động lưu)</h4>
          <div class="grid-2">
            <input type="text" id="fc-f" class="form-control" placeholder="Mặt trước (Thuật ngữ / Câu hỏi)..." required />
            <input type="text" id="fc-b" class="form-control" placeholder="Mặt sau (Định nghĩa / Đáp án)..." required />
          </div>
          <button type="submit" class="btn btn-primary btn-sm mt-2">💾 Thêm & Lưu thẻ</button>
        </form>
      `;
      stage.querySelector('#fc-box')?.addEventListener('click', () => { flipped = !flipped; draw(); });
      stage.querySelector('#fc-flip')?.addEventListener('click', () => { flipped = !flipped; draw(); });
      stage.querySelector('#fc-prev')?.addEventListener('click', () => { if (!cards.length) return; idx = (idx - 1 + cards.length) % cards.length; flipped = false; draw(); });
      stage.querySelector('#fc-next')?.addEventListener('click', () => { if (!cards.length) return; idx = (idx + 1) % cards.length; flipped = false; draw(); });
      stage.querySelector('#fc-add')?.addEventListener('submit', (e) => {
        e.preventDefault();
        store.update((s) => { s.gameStorage.flashcards.push({ front: stage.querySelector('#fc-f').value.trim(), back: stage.querySelector('#fc-b').value.trim() }); });
        idx = store.getState().gameStorage.flashcards.length - 1; flipped = false;
        showToast('Đã lưu thẻ Flashcard mới!', 'success');
        draw();
      });
    };
    draw();
  }

  function mountMindmap(stage) {
    stage.innerHTML = `
      <div class="grid-2">
        <div>
          <label class="form-label">Chủ đề trung tâm</label>
          <input type="text" id="mm-center" class="form-control mb-2" value="Chuyển đổi số Giáo dục" />
          <label class="form-label">Các nhánh ý chính (mỗi dòng 1 nhánh)</label>
          <textarea id="mm-branches" class="form-textarea">Soạn giáo án thông minh\nBài giảng điện tử trực quan\nTrò chơi tương tác lớp học\nQuản lý hồ sơ số bảo mật</textarea>
          <button type="button" class="btn btn-primary btn-sm mt-2" id="mm-draw">🧠 Vẽ sơ đồ tư duy</button>
        </div>
        <div id="mm-svg-box" class="text-center"></div>
      </div>
    `;
    const renderSvg = () => {
      const center = stage.querySelector('#mm-center').value.trim();
      const brs = stage.querySelector('#mm-branches').value.split('\n').map((s) => s.trim()).filter(Boolean).slice(0, 8);
      const colors = ['#EA580C', '#16A34A', '#2563EB', '#9333EA', '#D97706', '#DC2626', '#0D9488', '#BE185D'];
      const nodes = brs.map((b, i) => {
        const ang = (i / brs.length) * Math.PI * 2 - Math.PI / 2;
        const x = 260 + Math.cos(ang) * 165;
        const y = 175 + Math.sin(ang) * 120;
        return `<line x1="260" y1="175" x2="${x}" y2="${y}" stroke="${colors[i % colors.length]}" stroke-width="3"/>
                <rect x="${x - 82}" y="${y - 20}" width="164" height="40" rx="12" fill="#FFF" stroke="${colors[i % colors.length]}" stroke-width="2.5"/>
                <text x="${x}" y="${y + 5}" text-anchor="middle" font-size="13" font-weight="bold" fill="#1F1610">${escapeHtml(b.slice(0, 22))}</text>`;
      }).join('');
      stage.querySelector('#mm-svg-box').innerHTML = `
        <svg viewBox="0 0 520 350" style="width:100%;background:#FFFBF5;border:2px solid var(--border-orange);border-radius:14px;">
          ${nodes}
          <ellipse cx="260" cy="175" rx="88" ry="36" fill="#EA580C" stroke="#FBBF24" stroke-width="3"/>
          <text x="260" y="180" text-anchor="middle" font-size="15" font-weight="bold" fill="#FFF">${escapeHtml(center.slice(0, 22))}</text>
        </svg>
      `;
    };
    renderSvg();
    stage.querySelector('#mm-draw')?.addEventListener('click', renderSvg);
  }

  function mountTimetable(stage) {
    const days = ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6'];
    const grid = store.getState().gameStorage?.timetable || Array.from({ length: 5 }, () => days.map(() => 'Môn học'));
    stage.innerHTML = `
      <p class="text-muted">Nhấp trực tiếp vào từng ô để nhập môn học, nhấn <strong>💾 Lưu thời khóa biểu</strong> để ghi nhớ lâu dài hoặc In trực tiếp.</p>
      <div class="table-wrap mb-2">
        <table class="data-table">
          <thead><tr><th>Tiết</th>${days.map((d) => `<th>${d}</th>`).join('')}</tr></thead>
          <tbody>
            ${grid.map((row, ri) => `<tr><td><strong>Tiết ${ri + 1}</strong></td>${row.map((cell, ci) => `<td contenteditable="true" class="tt-cell" data-r="${ri}" data-c="${ci}">${escapeHtml(cell)}</td>`).join('')}</tr>`).join('')}
          </tbody>
        </table>
      </div>
      <div class="flex flex-wrap gap-2">
        <button type="button" class="btn btn-primary btn-sm" id="tt-save">💾 Lưu Thời khóa biểu</button>
        <button type="button" class="btn btn-secondary btn-sm" onclick="window.print()">🖨️ In Thời khóa biểu</button>
      </div>
    `;
    stage.querySelector('#tt-save')?.addEventListener('click', () => {
      const next = Array.from({ length: 5 }, () => Array(5).fill(''));
      stage.querySelectorAll('.tt-cell').forEach((td) => { next[Number(td.dataset.r)][Number(td.dataset.c)] = td.textContent.trim(); });
      store.update((s) => { s.gameStorage.timetable = next; });
      showToast('Đã lưu Thời khóa biểu vào máy!', 'success');
    });
  }

  function mountCertificate(stage) {
    stage.innerHTML = `
      <div class="grid-2" style="align-items:start;">
        <div>
          <div class="form-group"><label class="form-label">Tên đơn vị / Trường</label><input type="text" id="cf-school" class="form-control" value="TRƯỜNG TIỂU HỌC / THCS [TÊN TRƯỜNG]" /></div>
          <div class="form-group"><label class="form-label">Tiêu đề phiếu khen</label><input type="text" id="cf-title" class="form-control" value="PHIẾU KHEN THƯỞNG" /></div>
          <div class="form-group"><label class="form-label">Tuyên dương em</label><input type="text" id="cf-student" class="form-control" value="Nguyễn Minh An" /></div>
          <div class="form-group"><label class="form-label">Thành tích đạt được</label><input type="text" id="cf-reason" class="form-control" value="Đã có thành tích xuất sắc trong tuần học tốt và tích cực phát biểu xây dựng bài!" /></div>
          <button type="button" class="btn btn-primary" onclick="window.print()">🖨️ In / Lưu PDF Phiếu khen</button>
        </div>
        <div class="certificate-frame" id="cf-preview">
          <div id="cf-p-school" style="font-weight:700;font-size:17px;">TRƯỜNG TIỂU HỌC / THCS [TÊN TRƯỜNG]</div>
          <div style="font-size:38px;margin:8px 0;">🏅</div>
          <h2 id="cf-p-title" style="color:#C2410C !important;font-size:34px;margin:4px 0 10px;">PHIẾU KHEN THƯỞNG</h2>
          <p>Trân trọng tuyên dương em:</p>
          <div id="cf-p-student" style="font-size:32px;font-weight:700;color:#EA580C !important;margin:8px 0;">Nguyễn Minh An</div>
          <p id="cf-p-reason" style="font-style:italic;font-size:19px;">Đã có thành tích xuất sắc trong tuần học tốt và tích cực phát biểu xây dựng bài!</p>
          <div style="margin-top:24px;text-align:right;font-weight:700;">Giáo viên chủ nhiệm</div>
        </div>
      </div>
    `;
    const sync = () => {
      stage.querySelector('#cf-p-school').textContent = stage.querySelector('#cf-school').value;
      stage.querySelector('#cf-p-title').textContent = stage.querySelector('#cf-title').value;
      stage.querySelector('#cf-p-student').textContent = stage.querySelector('#cf-student').value;
      stage.querySelector('#cf-p-reason').textContent = stage.querySelector('#cf-reason').value;
    };
    ['#cf-school', '#cf-title', '#cf-student', '#cf-reason'].forEach((id) => stage.querySelector(id)?.addEventListener('input', sync));
  }

  render();
}
