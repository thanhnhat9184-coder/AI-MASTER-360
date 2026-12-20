/**
 * AI MASTER 360 - Mảng 5: CÔNG CỤ AI ĐA NĂNG
 * A. Tạo hình ảnh AI (25 phong cách, ảnh tham chiếu / dán clipboard, sinh Prompt chuẩn)
 * B. Tạo video AI & Storyboard (Chia cảnh, khóa nhất quán nhân vật, Google Flow / Veo)
 * C. Công cụ âm thanh chạy trực tiếp trên trình duyệt (TTS, STT, Cắt & Chỉnh tốc độ xuất WAV, SRT)
 * D. Chuyển đổi tài liệu & Xử lý ảnh trực tiếp trên trình duyệt (Nén/Đổi cỡ/Đổi định dạng ảnh, Ảnh từ chữ) + Trạng thái minh bạch cho OCR/Server
 */
import { store } from '../store.js';
import { AI_IMAGE_STYLES, QUICK_PROMPT_PRESETS } from '../data/catalog.js';
import { escapeHtml, showToast, copyToClipboard } from '../utils/ui.js';
import { exportTextFile, exportWordDoc, downloadBlob } from '../utils/export.js';
import { aiService, GEMINI_MODELS } from '../services/aiService.js';
import { renderDomainAppSection, bindDomainAppSection } from '../components/domainAppHub.js';
import { renderDomainAudioSection, bindDomainAudioSection } from '../components/domainAudioHub.js';

export function renderAiStudioPage(container, params = {}) {
  let activeTab = params.tab || 'live-ai';

  function render() {
    const aiCfg = aiService.getConfig();
    container.innerHTML = `
      <div class="container">
        <section class="page-banner">
          <div>
            <h1>CÔNG CỤ AI TRỰC TIẾP &amp; ĐA PHƯƠNG TIỆN</h1>
            <p>Trợ lý AI Gemini trực tiếp (Cloudflare Proxy / BYOK) · Tạo ảnh 25 phong cách · Kịch bản &amp; Storyboard Video · Âm thanh &amp; Chuyển đổi.</p>
          </div>
          <span class="badge ${aiCfg.isReady ? 'badge-free' : 'badge-api'}" style="font-size:15.5px;padding:8px 14px;">${escapeHtml(aiService.getModeLabel())}</span>
        </section>

        ${renderDomainAppSection({
          category: 'Công cụ AI',
          title: 'Kho Link App & Ứng dụng ngoài — Công cụ AI',
          subtitle: 'Đường dẫn trực tiếp tới các ứng dụng AI (Google AI Studio, Gemini Gem, ChatGPT, Canva AI, tạo ảnh/video AI) do Admin tuyển chọn.'
        })}

        ${renderDomainAudioSection({
          category: 'Công cụ AI',
          title: '🔊 Ô Âm thanh mẫu & Thuyết minh — Công cụ AI',
          subtitle: 'Giọng đọc mẫu AI, nhạc nền dựng video và tệp âm thanh thuyết minh do Admin cập nhật cho toàn hệ thống.'
        })}

        <div class="tabs-bar">
          <button type="button" class="tab-btn ${activeTab === 'live-ai' ? 'active' : ''}" data-aitab="live-ai">✨ Trợ lý AI Trực tiếp (Gemini)</button>
          <button type="button" class="tab-btn ${activeTab === 'image' ? 'active' : ''}" data-aitab="image">🎨 A. Tạo hình ảnh AI (25 phong cách)</button>
          <button type="button" class="tab-btn ${activeTab === 'video' ? 'active' : ''}" data-aitab="video">🎬 B. Tạo Video AI &amp; Storyboard</button>
          <button type="button" class="tab-btn ${activeTab === 'audio' ? 'active' : ''}" data-aitab="audio">🎧 C. Công cụ Âm thanh (Trình duyệt)</button>
          <button type="button" class="tab-btn ${activeTab === 'convert' ? 'active' : ''}" data-aitab="convert">🔄 D. Chuyển đổi Tài liệu &amp; Ảnh</button>
        </div>

        <div id="ai-tab-content"></div>
      </div>
    `;

    bindDomainAppSection(container, { category: 'Công cụ AI', onChanged: render });
    bindDomainAudioSection(container, { category: 'Công cụ AI', onChanged: render });

    container.querySelectorAll('[data-aitab]').forEach((b) => {
      b.addEventListener('click', () => { activeTab = b.dataset.aitab; render(); });
    });

    const content = container.querySelector('#ai-tab-content');
    if (activeTab === 'live-ai') mountLiveGeminiStudio(content);
    else if (activeTab === 'image') mountImageStudio(content);
    else if (activeTab === 'video') mountVideoStudio(content);
    else if (activeTab === 'audio') mountAudioStudio(content);
    else mountConvertStudio(content);
  }

  /* ==================== TRỢ LÝ AI TRỰC TIẾP (GEMINI PROXY / BYOK) ==================== */
  function mountLiveGeminiStudio(el) {
    const cfg = aiService.getConfig();
    const presets = [
      { label: 'Soạn giáo án GDPT 2018 (4 hoạt động)', prompt: 'Hãy soạn giáo án chuẩn Công văn 5512 / GDPT 2018 môn Khoa học tự nhiên lớp 7, bài "Tốc độ và đo tốc độ" (2 tiết), gồm mục tiêu, thiết bị, 4 hoạt động chi tiết và phiếu học tập nhóm.' },
      { label: 'Tạo 10 câu trắc nghiệm + Đáp án', prompt: 'Tạo 10 câu hỏi trắc nghiệm môn Lịch sử lớp 8 kèm 4 phương án A, B, C, D, đáp án đúng và giải thích ngắn gọn (gồm 4 câu nhận biết, 4 câu thông hiểu, 2 câu vận dụng).' },
      { label: 'Tham mưu Công văn triển khai NĐ 30', prompt: 'Soạn dự thảo Công văn triển khai phong trào ứng dụng AI trong giảng dạy năm học mới cho một trường phổ thông, đúng văn phong hành chính chuẩn Nghị định 30/2020/NĐ-CP.' },
      { label: 'Viết nhận xét học sinh theo 3 mức', prompt: 'Viết 12 mẫu nhận xét học sinh Tiểu học môn Toán và Tiếng Việt chia thành 3 mức (Hoàn thành tốt, Hoàn thành, Cần cố gắng) với ngôn từ tích cực, khích lệ.' }
    ];

    el.innerHTML = `
      <div class="grid-2" style="align-items:start;">
        <!-- Cấu hình nguồn AI minh bạch -->
        <div class="card">
          <h3 style="color:var(--orange-700);">1. Cấu hình Kết nối AI Trực tiếp (An toàn &amp; Miễn phí)</h3>
          <div class="notice ${cfg.isReady ? 'notice-success' : 'notice-warning'} mb-2" style="font-size:15.5px;">
            <strong>Trạng thái hiện tại:</strong> ${escapeHtml(aiService.getModeLabel())}
          </div>

          <div class="form-group">
            <label class="form-label">Chọn chế độ vận hành AI</label>
            <select id="live-ai-mode" class="form-select">
              <option value="offline" ${cfg.mode === 'offline' ? 'selected' : ''}>Mẫu ngoại tuyến (0 đồng – Không gọi API ngoài)</option>
              <option value="proxy" ${cfg.mode === 'proxy' ? 'selected' : ''}>Cloudflare Worker Proxy của chủ web (Khuyên dùng – Giấu 100% API Key)</option>
              <option value="byok" ${cfg.mode === 'byok' ? 'selected' : ''}>BYOK – Tự nhập Gemini API Key miễn phí từ Google AI Studio</option>
            </select>
          </div>

          <div class="form-group">
            <label class="form-label">Mô hình Gemini</label>
            <select id="live-ai-model" class="form-select">
              ${GEMINI_MODELS.map((m) => `<option value="${m.id}" ${cfg.model === m.id ? 'selected' : ''}>${escapeHtml(m.label)}</option>`).join('')}
            </select>
          </div>

          <div id="live-proxy-wrap" class="form-group" style="${cfg.mode === 'proxy' ? '' : 'display:none;'}">
            <label class="form-label">URL Cloudflare Worker Proxy (tệp mẫu: <code>cloudflare-worker/ai-proxy-worker.js</code>)</label>
            <input type="text" id="live-proxy-url" class="form-control" value="${escapeHtml(cfg.proxyUrl)}" placeholder="https://ai-master-360-proxy.yourname.workers.dev" />
          </div>

          <div id="live-byok-wrap" class="form-group" style="${cfg.mode === 'byok' ? '' : 'display:none;'}">
            <label class="form-label">Gemini API Key cá nhân (chỉ lưu trong <code>sessionStorage</code> tab này, tự xóa khi đóng trình duyệt)</label>
            <input type="password" id="live-byok-key" class="form-control" value="${escapeHtml(aiService.getSessionApiKey())}" placeholder="Dán khóa lấy miễn phí tại aistudio.google.com/apikey..." autocomplete="off" />
            <small class="text-muted">Lấy miễn phí tại <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer" style="text-decoration:underline;">Google AI Studio</a>. Tuyệt đối không chia sẻ khóa của bạn cho người khác.</small>
          </div>

          <div class="flex flex-wrap gap-2 mb-2">
            <button type="button" class="btn btn-primary btn-sm" id="live-save-ai">Lưu cấu hình AI</button>
            <button type="button" class="btn btn-gold btn-sm" id="live-test-ai">Kiểm tra kết nối AI thực tế</button>
            ${cfg.hasSessionKey ? '<button type="button" class="btn btn-danger btn-sm" id="live-clear-key">Xóa Key cá nhân</button>' : ''}
          </div>
          <div id="live-test-box" class="notice notice-info" style="font-size:15px;">
            Chưa kiểm thử kết nối AI thực tế trong phiên này. Nhấn <strong>"Kiểm tra kết nối AI thực tế"</strong> sau khi điền Proxy URL hoặc Gemini API Key.
          </div>
        </div>

        <!-- Khung sinh nội dung AI trực tiếp -->
        <div class="card">
          <h3 style="color:var(--orange-700);">2. Soạn thảo &amp; Gợi ý Prompt 1 chạm ngay trong AI MASTER 360</h3>

          <!-- Khung chọn nhanh Lĩnh vực + Cấp/Lớp + Chủ đề -->
          <div class="card-soft mb-2" style="background:#FFF7ED;border:1.5px solid var(--border-orange);padding:12px;">
            <div class="grid-3" style="gap:8px;margin-bottom:8px;">
              <div>
                <label class="form-label" style="font-size:13.5px;margin-bottom:3px;">Lĩnh vực gợi ý</label>
                <select id="live-scaf-domain" class="form-select" style="font-size:14px;padding:6px 10px;">
                  <option value="Giáo dục số">Giáo dục số (Năng lực số · Nhận xét HS)</option>
                  <option value="Quản trị nhà trường">Quản trị Nhà trường (BGH · Kiểm định)</option>
                  <option value="Hành chính">Hành chính – NĐ 30 (Công văn · Báo cáo)</option>
                  <option value="Công cụ AI">Ngoại ngữ · Dịch học liệu · Slide/Video</option>
                </select>
              </div>
              <div>
                <label class="form-label" style="font-size:13.5px;margin-bottom:3px;">Chọn Lớp / Đối tượng</label>
                <select id="live-scaf-grade" class="form-select" style="font-size:14px;padding:6px 10px;">
                  <option>Mầm non (3–6 tuổi)</option>
                  <option>Tiểu học (Lớp 1–5)</option>
                  <option selected>THCS (Lớp 6–9)</option>
                  <option>THPT (Lớp 10–12)</option>
                  <option>Ban Giám hiệu / Cán bộ Hành chính</option>
                </select>
              </div>
              <div>
                <label class="form-label" style="font-size:13.5px;margin-bottom:3px;">Nhập Chủ đề / Bài học</label>
                <input type="text" id="live-scaf-topic" class="form-control" style="font-size:14px;padding:6px 10px;" value="Tốc độ và đo tốc độ" placeholder="VD: Bảng nhân 6 / Kế hoạch học kỳ II..." />
              </div>
            </div>
            <div id="live-scaf-cards" class="grid-2" style="gap:8px;"></div>
          </div>

          <div class="flex flex-wrap gap-1 mb-2">
            ${presets.map((p, idx) => `<button type="button" class="btn btn-ghost btn-sm live-preset-btn" data-pidx="${idx}">${escapeHtml(p.label)}</button>`).join('')}
          </div>
          <div class="form-group">
            <label class="form-label">Yêu cầu gửi tới Trợ lý AI Gemini (Có thể chỉnh sửa hoặc Sao chép dùng miễn phí)</label>
            <textarea id="live-prompt-in" class="form-textarea" style="min-height:115px;" placeholder="Nhập yêu cầu soạn giáo án, tạo đề thi, viết công văn, tổng hợp báo cáo...">${escapeHtml(presets[0].prompt)}</textarea>
          </div>
          <div class="flex flex-wrap gap-2 mb-2">
            <button type="button" class="btn btn-primary" id="live-run-btn">✨ Gửi yêu cầu &amp; Sinh nội dung bằng AI</button>
            <button type="button" class="btn btn-gold btn-sm" id="live-copy-prompt">📋 Sao chép Prompt</button>
            <button type="button" class="btn btn-secondary btn-sm" id="live-copy-out">Sao chép kết quả</button>
            <button type="button" class="btn btn-gold btn-sm" id="live-export-doc">Xuất Word (.doc)</button>
          </div>
          <div id="live-ai-out" contenteditable="true" style="min-height:220px;background:#FFFFFF;color:#292524;padding:18px;border-radius:12px;border:1.5px solid var(--border-soft);white-space:pre-wrap;line-height:1.65;">Kết quả AI trả về trực tiếp sẽ hiển thị tại đây (nhấp để chỉnh sửa trước khi sao chép hoặc xuất Word)...</div>
        </div>
      </div>
    `;

    const modeSel = el.querySelector('#live-ai-mode');
    modeSel?.addEventListener('change', () => {
      el.querySelector('#live-proxy-wrap').style.display = modeSel.value === 'proxy' ? '' : 'none';
      el.querySelector('#live-byok-wrap').style.display = modeSel.value === 'byok' ? '' : 'none';
    });

    el.querySelector('#live-save-ai')?.addEventListener('click', () => {
      const m = modeSel.value;
      const model = el.querySelector('#live-ai-model').value;
      const proxyUrl = el.querySelector('#live-proxy-url').value.trim();
      const byokKey = el.querySelector('#live-byok-key').value.trim();
      if (m === 'byok') aiService.setSessionApiKey(byokKey);
      store.update((s) => {
        s.noPaidApiMode = m === 'offline';
        s.siteConfig.apiConfig = {
          ...(s.siteConfig.apiConfig || {}),
          aiMode: m,
          model,
          endpointProxyUrl: proxyUrl
        };
      });
      showToast('Đã lưu cấu hình AI! Hãy bấm "Kiểm tra kết nối AI thực tế".', 'success');
      render();
    });

    el.querySelector('#live-clear-key')?.addEventListener('click', () => {
      aiService.setSessionApiKey('');
      store.update((s) => { s.siteConfig.apiConfig.aiMode = 'offline'; s.noPaidApiMode = true; });
      showToast('Đã xóa Gemini API Key cá nhân khỏi phiên trình duyệt.', 'info');
      render();
    });

    const testBox = el.querySelector('#live-test-box');
    el.querySelector('#live-test-ai')?.addEventListener('click', async () => {
      if (testBox) { testBox.className = 'notice notice-info'; testBox.textContent = 'Đang kiểm tra kết nối trực tiếp tới Gemini AI...'; }
      const res = await aiService.testConnection();
      if (res.ok) {
        store.update((s) => { s.siteConfig.apiConfig.lastAiVerifiedAt = new Date().toLocaleString('vi-VN'); });
        if (testBox) { testBox.className = 'notice notice-success'; testBox.textContent = res.message; }
        showToast('Kết nối AI trực tiếp thành công!', 'success');
      } else {
        if (testBox) { testBox.className = 'notice notice-warning'; testBox.textContent = res.message; }
        showToast(res.message, 'warning');
      }
    });

    const renderScaffoldCards = () => {
      const dom = el.querySelector('#live-scaf-domain')?.value || 'Giáo dục số';
      const cardsBox = el.querySelector('#live-scaf-cards');
      if (!cardsBox) return;
      const list = QUICK_PROMPT_PRESETS[dom] || QUICK_PROMPT_PRESETS['Giáo dục số'];
      cardsBox.innerHTML = list.map((item, idx) => `
        <button type="button" class="btn btn-secondary btn-sm live-scaf-pick" data-sidx="${idx}" style="text-align:left;justify-content:flex-start;flex-direction:column;align-items:flex-start;background:#FFFFFF;padding:8px 10px;">
          <span class="tool-hash-pill" style="margin-bottom:3px;">${escapeHtml(item.badge)}</span>
          <span style="font-weight:700;color:var(--orange-700);font-size:14px;">${escapeHtml(item.label)}</span>
        </button>
      `).join('');
      cardsBox.querySelectorAll('.live-scaf-pick').forEach((btn) => {
        btn.addEventListener('click', () => {
          const pr = list[Number(btn.dataset.sidx)];
          const g = el.querySelector('#live-scaf-grade')?.value || 'THCS (Lớp 6–9)';
          const tp = (el.querySelector('#live-scaf-topic')?.value || 'Chủ đề bài dạy').trim();
          const promptBox = el.querySelector('#live-prompt-in');
          if (pr && promptBox) {
            promptBox.value = pr.build(g, tp);
            showToast(`Đã điền sẵn ${pr.label} — bấm Gửi hoặc Sao chép ngay!`, 'success', 2800);
          }
        });
      });
    };
    el.querySelector('#live-scaf-domain')?.addEventListener('change', renderScaffoldCards);
    renderScaffoldCards();

    el.querySelector('#live-copy-prompt')?.addEventListener('click', () => {
      const txt = (el.querySelector('#live-prompt-in')?.value || '').trim();
      if (!txt) return showToast('Ô Prompt đang trống.', 'warning');
      copyToClipboard(txt, 'Đã sao chép Prompt chuẩn vào bộ nhớ tạm!');
    });

    el.querySelectorAll('.live-preset-btn').forEach((b) => {
      b.addEventListener('click', () => {
        const p = presets[Number(b.dataset.pidx)];
        if (p) el.querySelector('#live-prompt-in').value = p.prompt;
      });
    });

    el.querySelector('#live-run-btn')?.addEventListener('click', async () => {
      const btn = el.querySelector('#live-run-btn');
      const outEl = el.querySelector('#live-ai-out');
      const promptText = el.querySelector('#live-prompt-in').value.trim();
      if (!promptText) return;
      btn.disabled = true;
      btn.textContent = 'Đang gọi AI Gemini...';
      try {
        const reply = await aiService.generateText({ prompt: promptText });
        outEl.textContent = reply;
        store.recordHistory('Tạo nội dung trực tiếp bằng AI Gemini', '#cong-cu-ai?tab=live-ai', 'Công cụ AI');
        showToast('AI đã hoàn tất tạo nội dung!', 'success');
      } catch (err) {
        outEl.innerHTML = `<div class="notice notice-warning" style="margin:0;"><strong>Chưa thể gọi AI trực tiếp:</strong> ${escapeHtml(err.message)}</div>`;
        showToast(err.message, 'warning');
      } finally {
        btn.disabled = false;
        btn.textContent = '✨ Gửi yêu cầu & Sinh nội dung bằng AI';
      }
    });

    el.querySelector('#live-copy-out')?.addEventListener('click', () => {
      copyToClipboard(el.querySelector('#live-ai-out').innerText, 'Đã sao chép kết quả AI!');
    });
    el.querySelector('#live-export-doc')?.addEventListener('click', () => {
      const html = el.querySelector('#live-ai-out').innerHTML;
      exportWordDoc(`AI-MASTER-360-AI-${Date.now().toString().slice(-5)}.doc`, 'NỘI DUNG TẠO BỞI AI MASTER 360', html);
      store.recordDownload();
      showToast('Đã xuất tệp Word (.doc)!', 'success');
    });
  }

  /* ==================== A. TẠO HÌNH ẢNH AI (25 PHONG CÁCH) ==================== */
  function mountImageStudio(el) {
    let selectedStyle = AI_IMAGE_STYLES[0];
    let refDataUrl = '';

    el.innerHTML = `
      <div class="notice notice-info">
        🧩 <strong>Phân loại công cụ:</strong> Chế độ mặc định tạo <strong>Prompt hình ảnh chuyên nghiệp miễn phí trên trình duyệt</strong> để bạn dán ngay vào Gemini / Google AI Studio / Imagen / công cụ tạo ảnh yêu thích mà không phát sinh phí API. Khi kết nối máy chủ API riêng trong Trang Quản trị, có thể gọi tạo ảnh trực tiếp.
      </div>

      <div class="grid-2" style="align-items:start;">
        <div class="card">
          <h3 style="color:var(--orange-700);">1. Cấu hình ý tưởng & 25 Phong cách</h3>
          <div class="form-group">
            <label class="form-label">Chủ đề / Mô tả hình ảnh</label>
            <textarea id="img-topic" class="form-textarea" style="min-height:90px;">Cô giáo Việt Nam tươi cười giảng bài bên bảng tương tác thông minh cùng học sinh trong lớp học hiện đại ngập tràn ánh nắng</textarea>
          </div>
          <div class="grid-2">
            <div class="form-group">
              <label class="form-label">Tỷ lệ khung hình</label>
              <select id="img-ratio" class="form-select">
                <option value="16:9">16:9 (Slide / Banner)</option>
                <option value="9:16">9:16 (Video dọc / Story)</option>
                <option value="1:1">1:1 (Ảnh vuông / Avatar)</option>
                <option value="4:3">4:3 (Bài giảng truyền thống)</option>
                <option value="A4">A4 (Phiếu học tập / Poster in)</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Chất lượng mục tiêu</label>
              <select id="img-qual" class="form-select">
                <option>Tiêu chuẩn (Nhanh)</option>
                <option selected>Cao cấp 4K sắc nét</option>
                <option>In ấn chi tiết (300 DPI)</option>
              </select>
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">Ảnh tham chiếu (Tải tệp lên hoặc nhấn Ctrl+V để dán trực tiếp)</label>
            <input type="file" id="img-ref-file" class="form-control" accept="image/*" />
            <div id="img-ref-preview" class="mt-1"></div>
          </div>

          <label class="form-label">Chọn 1 trong 25 phong cách nghệ thuật:</label>
          <div class="flex flex-wrap gap-1 mb-3" id="img-style-chips">
            ${AI_IMAGE_STYLES.map((st) => `
              <button type="button" class="btn ${st === selectedStyle ? 'btn-primary' : 'btn-ghost'} btn-sm style-chip" data-st="${escapeHtml(st)}">${escapeHtml(st)}</button>
            `).join('')}
          </div>

          <button type="button" class="btn btn-primary w-full" id="btn-build-img-prompt">✨ Tạo Câu lệnh Tạo ảnh Chuẩn Chuyên Gia</button>
        </div>

        <div class="card">
          <h3 style="color:var(--orange-700);">2. Câu lệnh Tạo ảnh & Kết nối công cụ</h3>
          <div class="form-group">
            <label class="form-label">Prompt tối ưu (Tiếng Việt + Thuật ngữ nhiếp ảnh/đồ họa)</label>
            <textarea id="img-prompt-out" class="form-textarea" style="min-height:220px;" placeholder="Nhấn nút tạo câu lệnh ở cột bên trái..."></textarea>
          </div>
          <div class="flex flex-wrap gap-2 mb-3">
            <button type="button" class="btn btn-primary btn-sm" id="btn-copy-img-p">📋 Sao chép Prompt</button>
            <a href="https://aistudio.google.com/" target="_blank" rel="noopener noreferrer" class="btn btn-gold btn-sm">🚀 Mở Google AI Studio</a>
            <a href="https://gemini.google.com/" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">✨ Mở Gemini</a>
          </div>
          <div class="notice notice-warning">
            <strong>Minh bạch kỹ thuật:</strong> Hệ thống không tự động gọi API trả phí và không hiển thị ảnh giả lập. Hãy sao chép câu lệnh trên sang công cụ tạo ảnh AI hoặc cấu hình máy chủ proxy API trong <a href="#quan-tri">Trang Quản trị</a>.
          </div>
        </div>
      </div>
    `;

    const buildPrompt = () => {
      const topic = el.querySelector('#img-topic').value.trim();
      const ratio = el.querySelector('#img-ratio').value;
      const qual = el.querySelector('#img-qual').value;
      const refNote = refDataUrl ? 'Giữ nét gương mặt, bố cục và tinh thần từ ảnh tham chiếu đính kèm. ' : '';
      const out = `[PHONG CÁCH: ${selectedStyle}] [TỶ LỆ: ${ratio}] [CHẤT LƯỢNG: ${qual}]\n\nMô tả chính: ${refNote}${topic}.\n\nYêu cầu thẩm mỹ: Ánh sáng hài hòa, bố cục cân đối, sắc nét, chi tiết tinh tế chuẩn phong cách ${selectedStyle}, màu sắc sống động thân thiện môi trường giáo dục Việt Nam.\n\nLoại trừ (Negative Prompt): Không chữ lỗi chính tả, không watermark, không biến dạng bàn tay/khuôn mặt, không mờ nhòe.`;
      el.querySelector('#img-prompt-out').value = out;
    };

    buildPrompt();

    el.querySelectorAll('.style-chip').forEach((b) => {
      b.addEventListener('click', () => {
        selectedStyle = b.dataset.st;
        el.querySelectorAll('.style-chip').forEach((x) => {
          x.className = `btn ${x.dataset.st === selectedStyle ? 'btn-primary' : 'btn-ghost'} btn-sm style-chip`;
        });
        buildPrompt();
      });
    });

    const showRef = (url) => {
      refDataUrl = url;
      el.querySelector('#img-ref-preview').innerHTML = `<img src="${url}" alt="Ảnh tham chiếu" style="max-height:130px;border-radius:10px;border:2px solid var(--border-orange);" />`;
      buildPrompt();
    };

    el.querySelector('#img-ref-file')?.addEventListener('change', (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      const r = new FileReader();
      r.onload = () => showRef(r.result);
      r.readAsDataURL(f);
    });

    el.addEventListener('paste', (e) => {
      const items = e.clipboardData?.items || [];
      for (const item of items) {
        if (item.type.startsWith('image/')) {
          const r = new FileReader();
          r.onload = () => { showRef(r.result); showToast('Đã dán ảnh tham chiếu từ Clipboard!', 'success'); };
          r.readAsDataURL(item.getAsFile());
        }
      }
    });

    el.querySelector('#btn-build-img-prompt')?.addEventListener('click', () => { buildPrompt(); showToast('Đã cập nhật câu lệnh tạo ảnh!', 'success'); });
    el.querySelector('#btn-copy-img-p')?.addEventListener('click', () => copyToClipboard(el.querySelector('#img-prompt-out').value));
  }

  /* ==================== B. TẠO VIDEO AI & STORYBOARD ==================== */
  function mountVideoStudio(el) {
    let scenes = [];

    el.innerHTML = `
      <div class="notice notice-warning">
        🎬 <strong>Trạng thái kết xuất video:</strong> Studio tự động phân tích câu chuyện, chia cảnh, khóa tính nhất quán nhân vật – trang phục – bối cảnh và xuất trọn bộ Prompt Ảnh + Video Storyboard ngay trên trình duyệt. Kết xuất video trực tiếp chỉ khả dụng khi kết nối API Google Veo / Google Flow hoặc mô hình cục bộ hợp lệ (không giả lập video).
      </div>

      <div class="card mb-3">
        <h3 style="color:var(--orange-700);">1. Thiết lập Kịch bản & Đồng nhất Nhân vật</h3>
        <div class="grid-3">
          <div class="form-group"><label class="form-label">Chủ đề video</label><input type="text" id="vd-topic" class="form-control" value="Hành trình giọt nước – Vòng tuần hoàn của nước" /></div>
          <div class="form-group"><label class="form-label">Số cảnh</label><input type="number" id="vd-scenes" class="form-control" value="4" min="2" max="12" /></div>
          <div class="form-group"><label class="form-label">Thời lượng mỗi cảnh</label><select id="vd-dur" class="form-select"><option>5 giây</option><option selected>8 giây</option><option>10 giây</option></select></div>
        </div>
        <div class="grid-3">
          <div class="form-group"><label class="form-label">Phong cách hình ảnh</label><select id="vd-style" class="form-select"><option>Hoạt hình 3D giáo dục Pixar-style</option><option>Điện ảnh chân thực</option><option>Tranh màu nước kể chuyện</option><option>Hoạt hình 2D thiếu nhi</option></select></div>
          <div class="form-group"><label class="form-label">Tỷ lệ khung hình</label><select id="vd-ratio" class="form-select"><option>16:9 (YouTube / Máy chiếu)</option><option>9:16 (TikTok / Shorts)</option><option>1:1 (Vuông)</option></select></div>
          <div class="form-group"><label class="form-label">Giọng đọc tiếng Việt</label><select id="vd-voice" class="form-select"><option>Nữ miền Bắc (Truyền cảm)</option><option>Nữ miền Nam (Dịu dàng)</option><option>Nam miền Bắc (Trang trọng)</option><option>Nam miền Nam (Thân thiện)</option></select></div>
        </div>
        <div class="grid-3">
          <div class="form-group"><label class="form-label">Hồ sơ Nhân vật nhất quán</label><input type="text" id="vd-char" class="form-control" value="Bé Giọt Nước xanh trong đáng yêu, đôi mắt to tròn, đeo khăn quàng cam nhỏ" /></div>
          <div class="form-group"><label class="form-label">Bối cảnh & Chuyển động máy quay</label><input type="text" id="vd-cam" class="form-control" value="Thiên nhiên Việt Nam tươi sáng · Camera pan mượt, zoom nhẹ" /></div>
          <div class="form-group"><label class="form-label">Tùy chọn phụ đề & Chuyển cảnh</label><select id="vd-sub" class="form-select"><option>Không chữ trên khung hình (ghép phụ đề rời)</option><option>Có phụ đề tiếng Việt rõ nét</option></select></div>
        </div>
        <div class="form-group">
          <label class="form-label">Nội dung câu chuyện / Kịch bản gốc (mỗi câu hoặc đoạn sẽ được chia đều vào các cảnh)</label>
          <textarea id="vd-story" class="form-textarea">Dưới ánh nắng mặt trời ấm áp, giọt nước nhỏ từ mặt sông xanh bốc hơi bay lên bầu trời cao.
Lên cao gặp không khí lạnh, giọt nước cùng các bạn kết tụ thành đám mây trắng bồng bềnh.
Khi đám mây trở nên nặng hạt, cơn mưa mát lành rơi xuống tưới tắm cánh đồng lúa xanh tươi.
Nước thấm vào lòng đất, chảy về suối sông rồi ra biển lớn, sẵn sàng cho hành trình diệu kỳ tiếp theo.</textarea>
        </div>
        <div class="flex flex-wrap gap-2">
          <button type="button" class="btn btn-primary" id="vd-generate">✨ Phân tích & Tạo Storyboard đồng nhất</button>
          <button type="button" class="btn btn-secondary" id="vd-copy-all">📋 Sao chép toàn bộ Prompt</button>
          <button type="button" class="btn btn-gold" id="vd-export-txt">📥 Xuất Storyboard (.txt)</button>
          <a href="https://labs.google/fx/tools/flow" target="_blank" rel="noopener noreferrer" class="btn btn-ghost">🎥 Mở Google Flow / Veo</a>
        </div>
      </div>

      <div id="vd-board"></div>
    `;

    const generateBoard = () => {
      const topic = el.querySelector('#vd-topic').value.trim();
      const count = Math.max(2, Math.min(12, Number(el.querySelector('#vd-scenes').value) || 4));
      const dur = el.querySelector('#vd-dur').value;
      const style = el.querySelector('#vd-style').value;
      const ratio = el.querySelector('#vd-ratio').value;
      const voice = el.querySelector('#vd-voice').value;
      const charDesc = el.querySelector('#vd-char').value.trim();
      const cam = el.querySelector('#vd-cam').value.trim();
      const sub = el.querySelector('#vd-sub').value;
      const lines = el.querySelector('#vd-story').value.split(/\n+/).map((s) => s.trim()).filter(Boolean);

      scenes = Array.from({ length: count }, (_, i) => {
        const script = lines[i] || `Cảnh ${i + 1}: Triển khai tiếp nội dung về "${topic}" nối tiếp mượt mà từ cảnh trước.`;
        return {
          idx: i + 1,
          dur,
          script,
          imgPrompt: `[SCENE ${i + 1}/${count} | ${ratio} | ${style}] Consistent Character: ${charDesc}. Setting: ${cam}. Action: ${script}. ${sub}. High clarity, harmonious warm lighting, smooth visual continuity.`,
          vidPrompt: `[VIDEO ${dur} | ${ratio}] Starting from Scene ${i + 1} keyframe, smooth cinematic motion (${cam}), keep character (${charDesc}) 100% consistent in face & outfit. Voiceover (${voice}): "${script}". Smooth cross-dissolve transition to next scene.`
        };
      });

      el.querySelector('#vd-board').innerHTML = `
        <div class="card-soft mb-2">
          <h3 style="color:var(--orange-700);">Hồ sơ Đồng nhất (Consistency Bible)</h3>
          <p style="margin:0;"><strong>Nhân vật khóa cố định:</strong> ${escapeHtml(charDesc)} · <strong>Phong cách:</strong> ${escapeHtml(style)} · <strong>Giọng đọc:</strong> ${escapeHtml(voice)} · <strong>Tỷ lệ:</strong> ${escapeHtml(ratio)}</p>
        </div>
        <div class="grid-2">
          ${scenes.map((sc) => `
            <article class="card">
              <div class="flex justify-between items-center mb-1">
                <span class="badge badge-featured">Cảnh ${sc.idx} / ${count}</span>
                <span class="badge badge-new">⏱ ${escapeHtml(sc.dur)}</span>
              </div>
              <p><strong>Lời thoại (${escapeHtml(voice)}):</strong> ${escapeHtml(sc.script)}</p>
              <div class="form-group">
                <label class="form-label" style="font-size:16px;">Prompt Hình ảnh (Keyframe)</label>
                <textarea class="form-textarea" style="min-height:76px;font-size:15px;" readonly>${escapeHtml(sc.imgPrompt)}</textarea>
              </div>
              <div class="form-group">
                <label class="form-label" style="font-size:16px;">Prompt Video (Veo / Flow)</label>
                <textarea class="form-textarea" style="min-height:76px;font-size:15px;" readonly>${escapeHtml(sc.vidPrompt)}</textarea>
              </div>
              <button type="button" class="btn btn-secondary btn-sm copy-scene-btn" data-si="${sc.idx - 1}">📋 Sao chép cảnh ${sc.idx}</button>
            </article>
          `).join('')}
        </div>
      `;

      el.querySelectorAll('.copy-scene-btn').forEach((b) => {
        b.addEventListener('click', () => {
          const sc = scenes[Number(b.dataset.si)];
          copyToClipboard(`CẢNH ${sc.idx}:\nLời thoại: ${sc.script}\nImage Prompt: ${sc.imgPrompt}\nVideo Prompt: ${sc.vidPrompt}`);
        });
      });
    };

    generateBoard();
    el.querySelector('#vd-generate')?.addEventListener('click', () => { generateBoard(); showToast('Đã chia cảnh và tạo Storyboard đồng nhất!', 'success'); });
    el.querySelector('#vd-copy-all')?.addEventListener('click', () => {
      const all = scenes.map((sc) => `=== CẢNH ${sc.idx} (${sc.dur}) ===\nLời thoại: ${sc.script}\nImage Prompt: ${sc.imgPrompt}\nVideo Prompt: ${sc.vidPrompt}`).join('\n\n');
      copyToClipboard(all, 'Đã sao chép trọn bộ Storyboard!');
    });
    el.querySelector('#vd-export-txt')?.addEventListener('click', () => {
      const all = scenes.map((sc) => `=== CẢNH ${sc.idx} (${sc.dur}) ===\nLời thoại: ${sc.script}\nImage Prompt: ${sc.imgPrompt}\nVideo Prompt: ${sc.vidPrompt}`).join('\n\n');
      exportTextFile('storyboard-video-edu-ai-pro.txt', all);
      showToast('Đã xuất tệp kịch bản & prompt Storyboard!', 'success');
    });
  }

  /* ==================== C. CÔNG CỤ ÂM THANH (100% TRÌNH DUYỆT) ==================== */
  function mountAudioStudio(el) {
    let decodedBuffer = null;

    el.innerHTML = `
      <div class="grid-2" style="align-items:start;">
        <!-- Text to Speech -->
        <div class="card">
          <h3 style="color:var(--orange-700);">🔊 Chuyển Văn bản thành Giọng nói (Web Speech API)</h3>
          <div class="form-group">
            <label class="form-label">Nội dung cần đọc</label>
            <textarea id="tts-text" class="form-textarea">Chào mừng quý thầy cô và các em học sinh đến với Hệ sinh thái Giáo dục – Hành chính – Công nghệ AI AI MASTER 360.</textarea>
          </div>
          <div class="grid-2">
            <div class="form-group">
              <label class="form-label">Tốc độ đọc (<span id="tts-rate-v">1.0</span>x)</label>
              <input type="range" id="tts-rate" min="0.6" max="1.6" step="0.1" value="1.0" class="w-full" />
            </div>
            <div class="form-group">
              <label class="form-label">Cao độ (<span id="tts-pitch-v">1.0</span>)</label>
              <input type="range" id="tts-pitch" min="0.7" max="1.4" step="0.1" value="1.0" class="w-full" />
            </div>
          </div>
          <div class="flex gap-2">
            <button type="button" class="btn btn-primary btn-sm" id="tts-play">▶ Đọc ngay</button>
            <button type="button" class="btn btn-secondary btn-sm" id="tts-stop">⏹ Dừng</button>
          </div>
          <p class="form-hint mt-1">Sử dụng giọng đọc tích hợp của hệ điều hành/trình duyệt (miễn phí, không gửi văn bản lên máy chủ ngoài).</p>
        </div>

        <!-- Real Client-Side Audio Trimmer & WAV Export -->
        <div class="card">
          <h3 style="color:var(--orange-700);">✂️ Cắt âm thanh & Chỉnh âm lượng (Xuất WAV cục bộ)</h3>
          <div class="form-group">
            <label class="form-label">Chọn tệp âm thanh (MP3, WAV, OGG)</label>
            <input type="file" id="aud-file" class="form-control" accept="audio/*" />
          </div>
          <div id="aud-info" class="text-muted mb-2">Chưa tải tệp âm thanh.</div>
          <div class="grid-3">
            <div class="form-group"><label class="form-label">Bắt đầu (giây)</label><input type="number" id="aud-start" class="form-control" value="0" min="0" step="0.5" /></div>
            <div class="form-group"><label class="form-label">Kết thúc (giây)</label><input type="number" id="aud-end" class="form-control" value="10" min="0.5" step="0.5" /></div>
            <div class="form-group"><label class="form-label">Âm lượng (%)</label><input type="number" id="aud-vol" class="form-control" value="100" min="10" max="200" /></div>
          </div>
          <button type="button" class="btn btn-gold btn-sm" id="aud-export-wav">📥 Cắt & Tải xuống tệp WAV</button>
        </div>

        <!-- Subtitle SRT Builder -->
        <div class="card" style="grid-column:1/-1;">
          <h3 style="color:var(--orange-700);">💬 Tạo tệp phụ đề rời (.SRT) nhanh</h3>
          <div class="form-group">
            <label class="form-label">Nhập mỗi câu phụ đề 1 dòng (tự động chia mỗi dòng 4 giây)</label>
            <textarea id="srt-in" class="form-textarea" style="min-height:90px;">Xin chào quý thầy cô và các em học sinh!\nHôm nay chúng ta cùng khám phá bài học mới.\nChúc cả lớp một tiết học thật vui và hiệu quả!</textarea>
          </div>
          <button type="button" class="btn btn-primary btn-sm" id="srt-dl">📥 Xuất tệp phụ đề .SRT</button>
        </div>
      </div>
    `;

    el.querySelector('#tts-rate')?.addEventListener('input', (e) => { el.querySelector('#tts-rate-v').textContent = e.target.value; });
    el.querySelector('#tts-pitch')?.addEventListener('input', (e) => { el.querySelector('#tts-pitch-v').textContent = e.target.value; });
    el.querySelector('#tts-play')?.addEventListener('click', () => {
      if (!('speechSynthesis' in window)) { showToast('Trình duyệt không hỗ trợ đọc giọng nói.', 'warning'); return; }
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(el.querySelector('#tts-text').value);
      u.lang = 'vi-VN';
      u.rate = Number(el.querySelector('#tts-rate').value);
      u.pitch = Number(el.querySelector('#tts-pitch').value);
      window.speechSynthesis.speak(u);
    });
    el.querySelector('#tts-stop')?.addEventListener('click', () => window.speechSynthesis?.cancel());

    el.querySelector('#aud-file')?.addEventListener('change', async (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      try {
        const arr = await f.arrayBuffer();
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        decodedBuffer = await ctx.decodeAudioData(arr);
        el.querySelector('#aud-end').value = decodedBuffer.duration.toFixed(1);
        el.querySelector('#aud-info').textContent = `Đã nạp "${f.name}" — Thời lượng: ${decodedBuffer.duration.toFixed(2)} giây, ${decodedBuffer.numberOfChannels} kênh, ${decodedBuffer.sampleRate} Hz.`;
        showToast('Đã giải mã tệp âm thanh sẵn sàng cắt!', 'success');
      } catch {
        showToast('Không thể giải mã tệp âm thanh này.', 'error');
      }
    });

    el.querySelector('#aud-export-wav')?.addEventListener('click', () => {
      if (!decodedBuffer) { showToast('Hãy chọn tệp âm thanh trước.', 'warning'); return; }
      const sr = decodedBuffer.sampleRate;
      const s0 = Math.max(0, Math.floor(Number(el.querySelector('#aud-start').value) * sr));
      const s1 = Math.min(decodedBuffer.length, Math.floor(Number(el.querySelector('#aud-end').value) * sr));
      if (s1 <= s0) { showToast('Thời điểm kết thúc phải lớn hơn thời điểm bắt đầu.', 'warning'); return; }
      const gain = (Number(el.querySelector('#aud-vol').value) || 100) / 100;
      const len = s1 - s0;
      const ch = decodedBuffer.getChannelData(0);
      const wavBuf = new ArrayBuffer(44 + len * 2);
      const view = new DataView(wavBuf);
      const writeStr = (o, str) => { for (let i = 0; i < str.length; i++) view.setUint8(o + i, str.charCodeAt(i)); };
      writeStr(0, 'RIFF'); view.setUint32(4, 36 + len * 2, true); writeStr(8, 'WAVE');
      writeStr(12, 'fmt '); view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true);
      view.setUint32(24, sr, true); view.setUint32(28, sr * 2, true); view.setUint16(32, 2, true); view.setUint16(34, 16, true);
      writeStr(36, 'data'); view.setUint32(40, len * 2, true);
      for (let i = 0; i < len; i++) {
        const sample = Math.max(-1, Math.min(1, ch[s0 + i] * gain));
        view.setInt16(44 + i * 2, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
      }
      downloadBlob('am-thanh-da-cat-edu-ai-pro.wav', new Blob([wavBuf], { type: 'audio/wav' }));
      showToast('Đã xuất tệp WAV thành công!', 'success');
    });

    el.querySelector('#srt-dl')?.addEventListener('click', () => {
      const lines = el.querySelector('#srt-in').value.split('\n').map((s) => s.trim()).filter(Boolean);
      const fmt = (sec) => {
        const h = String(Math.floor(sec / 3600)).padStart(2, '0');
        const m = String(Math.floor((sec % 3600) / 60)).padStart(2, '0');
        const s = String(sec % 60).padStart(2, '0');
        return `${h}:${m}:${s},000`;
      };
      const srt = lines.map((l, i) => `${i + 1}\n${fmt(i * 4)} --> ${fmt((i + 1) * 4)}\n${l}\n`).join('\n');
      exportTextFile('phu-de-edu-ai-pro.srt', srt);
      store.recordDownload();
      showToast('Đã xuất tệp phụ đề .SRT!', 'success');
    });
  }

  /* ==================== D. CHUYỂN ĐỔI TÀI LIỆU & XỬ LÝ ẢNH ==================== */
  function mountConvertStudio(el) {
    el.innerHTML = `
      <div class="grid-2" style="align-items:start;">
        <!-- Real Browser Image Compressor / Resizer / Format Converter -->
        <div class="card">
          <div class="flex justify-between items-center mb-1">
            <h3 style="margin:0;color:var(--orange-700);">🖼️ Nén ảnh, Đổi kích thước & Định dạng</h3>
            <span class="badge badge-browser">⚡ Chạy thật trên trình duyệt</span>
          </div>
          <div class="form-group mt-2">
            <label class="form-label">Chọn ảnh nguồn (PNG, JPG, WebP)</label>
            <input type="file" id="cv-img-in" class="form-control" accept="image/*" />
          </div>
          <div class="grid-3">
            <div class="form-group"><label class="form-label">Chiều rộng tối đa (px)</label><input type="number" id="cv-w" class="form-control" value="1280" min="100" max="4096" /></div>
            <div class="form-group"><label class="form-label">Định dạng xuất</label><select id="cv-fmt" class="form-select"><option value="image/webp">WebP (Nhẹ nhất)</option><option value="image/jpeg">JPEG</option><option value="image/png">PNG</option></select></div>
            <div class="form-group"><label class="form-label">Chất lượng (0.1–1.0)</label><input type="number" id="cv-q" class="form-control" value="0.82" step="0.05" min="0.1" max="1" /></div>
          </div>
          <button type="button" class="btn btn-primary btn-sm" id="cv-run-img">⚡ Xử lý & Tải ảnh mới</button>
          <div id="cv-img-res" class="mt-2"></div>
        </div>

        <!-- Real Text to Poster Image -->
        <div class="card">
          <div class="flex justify-between items-center mb-1">
            <h3 style="margin:0;color:var(--orange-700);">🎨 Văn bản sang Hình ảnh (Thẻ trích dẫn)</h3>
            <span class="badge badge-browser">⚡ Chạy thật trên trình duyệt</span>
          </div>
          <div class="form-group mt-2">
            <label class="form-label">Nội dung câu trích dẫn / Thông điệp</label>
            <textarea id="t2i-text" class="form-textarea" style="min-height:80px;">Đổi mới mỗi ngày – Sáng tạo mỗi tiết học – Tối ưu mọi công việc.</textarea>
          </div>
          <canvas id="t2i-canvas" width="720" height="360" style="width:100%;border-radius:12px;border:2px solid var(--border-orange);margin-bottom:10px;"></canvas>
          <div class="flex gap-2">
            <button type="button" class="btn btn-secondary btn-sm" id="t2i-draw">🖌️ Vẽ lại ảnh</button>
            <button type="button" class="btn btn-gold btn-sm" id="t2i-dl">📥 Tải PNG</button>
          </div>
        </div>
      </div>

      <div class="card-soft mt-3">
        <div class="flex justify-between items-center flex-wrap gap-2 mb-2">
          <h3 style="margin:0;color:var(--orange-700);">📋 Trạng thái minh bạch các chức năng Chuyển đổi Tài liệu & OCR nâng cao</h3>
          <span class="badge badge-server">🖥️ Yêu cầu thư viện / Máy chủ xử lý</span>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>Chức năng</th><th>Trạng thái hiện tại</th><th>Yêu cầu cấu hình kỹ thuật</th></tr></thead>
            <tbody>
              <tr><td>Nén ảnh, Đổi kích thước, Đổi định dạng ảnh, Văn bản sang Ảnh</td><td><span class="badge badge-free">✅ Đã hoạt động ngay</span></td><td>HTML5 Canvas API cục bộ (Miễn phí)</td></tr>
              <tr><td>Soạn thảo văn bản → Xuất Word (.doc) & In PDF</td><td><span class="badge badge-free">✅ Đã hoạt động ngay</span></td><td>Trình soạn thảo Giáo dục số & Hành chính A4</td></tr>
              <tr><td>Ghép / Tách / Xoay / Nén PDF</td><td><span class="badge badge-api">⚙️ Cần nạp thư viện pdf-lib</span></td><td>Nhúng <code>pdf-lib</code> cục bộ khi đóng gói bản mở rộng</td></tr>
              <tr><td>Ảnh / Scan sang Văn bản (OCR Tiếng Việt)</td><td><span class="badge badge-server">⚙️ Cần cấu hình OCR</span></td><td>Cài <code>Tesseract.js</code> (vie.traineddata) hoặc máy chủ OCR</td></tr>
              <tr><td>Word ↔ PDF, Excel → PDF, PowerPoint → PDF</td><td><span class="badge badge-server">⚙️ Cần máy chủ xử lý</span></td><td>LibreOffice Headless / Gotenberg trên VPS hoặc Docker</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    `;

    el.querySelector('#cv-run-img')?.addEventListener('click', () => {
      const f = el.querySelector('#cv-img-in').files?.[0];
      if (!f) { showToast('Hãy chọn một tệp ảnh trước.', 'warning'); return; }
      const maxW = Number(el.querySelector('#cv-w').value) || 1280;
      const fmt = el.querySelector('#cv-fmt').value;
      const q = Number(el.querySelector('#cv-q').value) || 0.82;
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxW / img.width);
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * scale);
        c.height = Math.round(img.height * scale);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        c.toBlob((blob) => {
          if (!blob) return;
          const ext = fmt.split('/')[1];
          downloadBlob(`anh-toi-uu.${ext}`, blob);
          el.querySelector('#cv-img-res').innerHTML = `<div class="notice notice-success">✅ Xong! Kích thước: ${c.width}×${c.height}px · Dung lượng gốc: ${(f.size / 1024).toFixed(1)} KB → Mới: <strong>${(blob.size / 1024).toFixed(1)} KB</strong></div>`;
        }, fmt, q);
      };
      img.src = URL.createObjectURL(f);
    });

    const drawPoster = () => {
      const c = el.querySelector('#t2i-canvas');
      const ctx = c.getContext('2d');
      const grad = ctx.createLinearGradient(0, 0, 720, 360);
      grad.addColorStop(0, '#9A3412');
      grad.addColorStop(0.55, '#EA580C');
      grad.addColorStop(1, '#F59E0B');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 720, 360);
      ctx.strokeStyle = '#FDE68A';
      ctx.lineWidth = 8;
      ctx.strokeRect(18, 18, 684, 324);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 28px "Times New Roman", serif';
      ctx.textAlign = 'center';
      const words = el.querySelector('#t2i-text').value.trim().split(/\s+/);
      const lines = [];
      let cur = '';
      words.forEach((w) => {
        if ((cur + ' ' + w).length > 34) { lines.push(cur); cur = w; }
        else cur = cur ? cur + ' ' + w : w;
      });
      if (cur) lines.push(cur);
      const startY = 180 - ((lines.length - 1) * 20);
      lines.forEach((l, i) => ctx.fillText(l, 360, startY + i * 42));
      ctx.font = 'italic 18px "Times New Roman", serif';
      ctx.fillStyle = '#FEF3C7';
      ctx.fillText('— AI MASTER 360 · Hệ sinh thái Giáo dục – Hành chính – AI —', 360, 316);
    };
    drawPoster();
    el.querySelector('#t2i-draw')?.addEventListener('click', drawPoster);
    el.querySelector('#t2i-dl')?.addEventListener('click', () => {
      const a = document.createElement('a');
      a.href = el.querySelector('#t2i-canvas').toDataURL('image/png');
      a.download = 'thong-diep-edu-ai-pro.png';
      a.click();
      store.recordDownload();
    });
  }

  render();
}
