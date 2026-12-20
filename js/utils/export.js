/**
 * AI MASTER 360 - Client-side Export Utilities
 * Supports Word (.doc), Excel-compatible CSV (UTF-8 BOM), JSON, Markdown, and Offline HTML Games.
 */

export function downloadBlob(filename, blob) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, 200);
}

export function exportTextFile(filename, content, mime = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mime });
  downloadBlob(filename, blob);
}

export function exportCSV(filename, headers, rows) {
  const escapeCell = (val) => {
    const str = String(val ?? '').replace(/"/g, '""');
    return `"${str}"`;
  };
  const lines = [
    headers.map(escapeCell).join(','),
    ...rows.map((row) => row.map(escapeCell).join(','))
  ];
  // UTF-8 BOM ensures Vietnamese characters render properly in Microsoft Excel
  const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
  downloadBlob(filename.endsWith('.csv') ? filename : `${filename}.csv`, blob);
}

export function exportWordDoc(filename, title, htmlBody) {
  const docHtml = `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office"
      xmlns:w="urn:schemas-microsoft-com:office:word"
      xmlns="http://www.w3.org/TR/REC-html40" lang="vi">
<head>
  <meta charset="UTF-8" />
  <title>${title}</title>
  <style>
    @page WordSection1 {
      size: 210mm 297mm;
      margin: 20mm 15mm 20mm 30mm;
    }
    div.WordSection1 { page: WordSection1; }
    body, p, td, th, div, span, li, h1, h2, h3 {
      font-family: "Times New Roman", Times, serif;
      font-size: 14pt;
      line-height: 1.45;
      color: #000000;
    }
    table { border-collapse: collapse; width: 100%; }
  </style>
</head>
<body>
  <div class="WordSection1">
    ${htmlBody}
  </div>
</body>
</html>`;
  const blob = new Blob(['\uFEFF' + docHtml], { type: 'application/msword;charset=utf-8' });
  downloadBlob(filename.endsWith('.doc') ? filename : `${filename}.doc`, blob);
}

/**
 * Generates a standalone offline HTML5 Lucky Wheel game file
 */
export function generateOfflineWheelHtml(title, names) {
  const safeNames = JSON.stringify(names.length ? names : ['Học sinh 1', 'Học sinh 2', 'Học sinh 3']);
  return `<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${title} – AI MASTER 360 (Ngoại tuyến)</title>
<style>
  * { box-sizing: border-box; font-family: "Times New Roman", Times, serif; }
  body { margin: 0; background: #FFFBF5; color: #1F1610; text-align: center; padding: 20px; }
  h1 { color: #C2410C; font-size: 36px; margin: 0 0 14px; }
  .wrap { max-width: 820px; margin: 0 auto; background: #FFF; border: 3px solid #EA580C; border-radius: 20px; padding: 24px; box-shadow: 0 10px 28px rgba(194,65,12,0.14); }
  canvas { max-width: 100%; height: auto; margin: 10px auto; display: block; }
  .btn { background: linear-gradient(135deg,#C2410C,#F59E0B); color: #FFF; border: 2px solid #9A3412; border-radius: 12px; padding: 12px 26px; font-size: 20px; font-weight: 700; cursor: pointer; margin: 6px; }
  .btn:hover { filter: brightness(1.06); }
  .winner { font-size: 28px; font-weight: 700; color: #EA580C; min-height: 44px; margin: 12px 0; }
</style>
</head>
<body>
  <div class="wrap">
    <h1>🎡 ${title}</h1>
    <div id="winner" class="winner">Nhấn "Bắt đầu quay" để chọn ngẫu nhiên</div>
    <canvas id="wheel" width="460" height="460"></canvas>
    <div>
      <button class="btn" onclick="spin()">▶ Bắt đầu quay</button>
      <button class="btn" onclick="document.documentElement.requestFullscreen?.()">⛶ Toàn màn hình</button>
    </div>
    <p style="color:#785B46;margin-top:16px;">Xuất từ Hệ sinh thái AI MASTER 360 – Chạy ngoại tuyến không cần Internet</p>
  </div>
<script>
  const items = ${safeNames};
  const colors = ['#EA580C','#F59E0B','#DC2626','#D97706','#16A34A','#2563EB','#9333EA','#0D9488'];
  const canvas = document.getElementById('wheel');
  const ctx = canvas.getContext('2d');
  let angle = 0, spinning = false;
  function draw() {
    const cx = 230, cy = 230, r = 205;
    ctx.clearRect(0, 0, 460, 460);
    const arc = (Math.PI * 2) / items.length;
    items.forEach((name, i) => {
      const start = angle + i * arc;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, start, start + arc);
      ctx.fillStyle = colors[i % colors.length];
      ctx.fill();
      ctx.strokeStyle = '#FFF';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(start + arc / 2);
      ctx.fillStyle = '#FFF';
      ctx.font = 'bold 18px "Times New Roman", serif';
      ctx.textAlign = 'right';
      ctx.fillText(name.slice(0, 18), r - 18, 6);
      ctx.restore();
    });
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
  function spin() {
    if (spinning) return;
    spinning = true;
    const target = angle + Math.PI * (8 + Math.random() * 6);
    const start = angle, dur = 4200, t0 = performance.now();
    function anim(now) {
      const p = Math.min(1, (now - t0) / dur);
      const ease = 1 - Math.pow(1 - p, 3);
      angle = start + (target - start) * ease;
      draw();
      if (p < 1) requestAnimationFrame(anim);
      else {
        spinning = false;
        const arc = (Math.PI * 2) / items.length;
        const norm = (Math.PI * 2 - (angle % (Math.PI * 2))) % (Math.PI * 2);
        const idx = Math.floor(norm / arc) % items.length;
        document.getElementById('winner').textContent = '🎉 Xin chúc mừng: ' + items[idx];
      }
    }
    requestAnimationFrame(anim);
  }
  draw();
</script>
</body>
</html>`;
}

/**
 * Generates a standalone offline HTML5 Quiz Game honoring strict rules:
 * - Timer selector + Start button
 * - Never auto-reveals answer on timeout
 * - Times New Roman + Orange palette
 */
export function generateOfflineQuizHtml(title, questions, defaultTime = 15) {
  const safeQ = JSON.stringify(questions);
  return `<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${title} – AI MASTER 360 (Ngoại tuyến)</title>
<style>
  * { box-sizing: border-box; font-family: "Times New Roman", Times, serif; }
  body { margin: 0; background: #FFFBF5; color: #1F1610; padding: 20px; }
  .box { max-width: 900px; margin: 0 auto; background: #FFF; border: 3px solid #EA580C; border-radius: 20px; padding: 26px; box-shadow: 0 12px 30px rgba(194,65,12,0.16); }
  h1 { color: #C2410C; text-align: center; margin-top: 0; }
  .hud { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; background: #FFF7ED; padding: 12px 16px; border-radius: 14px; border: 2px solid #FDBA74; margin-bottom: 18px; font-size: 20px; font-weight: 700; }
  .q { font-size: 24px; font-weight: 700; margin: 16px 0; }
  .opts { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  .opt { padding: 16px; border: 2px solid #EA580C; border-radius: 14px; background: #FFF8F0; font-size: 20px; font-weight: 700; cursor: pointer; text-align: left; }
  .opt.correct { background: #DCFCE7; border-color: #16A34A; }
  .opt.wrong { background: #FEE2E2; border-color: #DC2626; }
  .btn { background: linear-gradient(135deg,#C2410C,#F59E0B); color: #FFF; border: 2px solid #9A3412; border-radius: 12px; padding: 10px 20px; font-size: 18px; font-weight: 700; cursor: pointer; margin: 4px; }
  .status { font-size: 20px; font-weight: 700; margin-top: 14px; min-height: 30px; color: #C2410C; }
</style>
</head>
<body>
  <div class="box">
    <h1>🏆 ${title}</h1>
    <div class="hud">
      <div id="info">Câu 1</div>
      <div>⏱ Thời gian: <select id="timeSel"><option>5</option><option>10</option><option selected>${defaultTime}</option><option>20</option><option>30</option><option>45</option><option>60</option></select> giây</div>
      <div id="timer">Sẵn sàng</div>
      <div id="score">Điểm: 0</div>
    </div>
    <div id="qText" class="q"></div>
    <div id="opts" class="opts"></div>
    <div id="status" class="status"></div>
    <div style="margin-top:18px;text-align:center;">
      <button class="btn" onclick="startTimer()">▶ Bắt đầu</button>
      <button class="btn" onclick="revealAnswer()">👁 Giáo viên mở đáp án</button>
      <button class="btn" onclick="nextQ()">Câu tiếp theo ➡</button>
      <button class="btn" onclick="document.documentElement.requestFullscreen?.()">⛶ Toàn màn hình</button>
    </div>
  </div>
<script>
  const questions = ${safeQ};
  let idx = 0, score = 0, remaining = ${defaultTime}, iv = null, started = false, answered = false;
  function render() {
    clearInterval(iv); started = false; answered = false;
    const q = questions[idx];
    document.getElementById('info').textContent = 'Câu ' + (idx + 1) + ' / ' + questions.length;
    document.getElementById('qText').textContent = q.question;
    document.getElementById('timer').textContent = 'Chờ Bắt đầu';
    document.getElementById('status').textContent = '';
    const opts = document.getElementById('opts');
    opts.innerHTML = '';
    q.options.forEach((opt, i) => {
      const b = document.createElement('button');
      b.className = 'opt';
      b.textContent = String.fromCharCode(65 + i) + '. ' + opt;
      b.onclick = () => pick(i, b);
      opts.appendChild(b);
    });
  }
  function startTimer() {
    if (started) return;
    started = true;
    remaining = Number(document.getElementById('timeSel').value);
    document.getElementById('timer').textContent = remaining + 's';
    clearInterval(iv);
    iv = setInterval(() => {
      remaining--;
      document.getElementById('timer').textContent = remaining + 's';
      if (remaining <= 0) {
        clearInterval(iv);
        document.getElementById('status').textContent = '⏰ Đã hết giờ! Đáp án CHƯA tự động mở. Giáo viên nhấn "Giáo viên mở đáp án" khi sẵn sàng.';
      }
    }, 1000);
  }
  function pick(i, btn) {
    if (answered) return;
    answered = true;
    clearInterval(iv);
    const q = questions[idx];
    if (i === q.answer) {
      btn.classList.add('correct');
      score += 10;
      document.getElementById('score').textContent = 'Điểm: ' + score;
      document.getElementById('status').textContent = '🎉 Chính xác! +10 điểm';
    } else {
      btn.classList.add('wrong');
      document.getElementById('status').textContent = '❌ Chưa chính xác! Nhấn "Giáo viên mở đáp án" để công bố.';
    }
  }
  function revealAnswer() {
    const q = questions[idx];
    document.querySelectorAll('.opt')[q.answer]?.classList.add('correct');
    document.getElementById('status').textContent = '✅ Đáp án đúng: ' + String.fromCharCode(65 + q.answer) + '. ' + q.options[q.answer];
  }
  function nextQ() {
    idx = (idx + 1) % questions.length;
    render();
  }
  render();
</script>
</body>
</html>`;
}
