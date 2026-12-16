/**
 * AI MASTER 360 - CHUYÊN TRANG ĐỘC LẬP: TRỢ LÝ VĂN PHÒNG AI (10 CÔNG CỤ NỘI BỘ 100%)
 * Xây dựng toàn bộ 10 nghiệp vụ văn phòng chạy trực tiếp trên website riêng AI MASTER 360,
 * không dẫn người dùng sang website ngoài.
 */
import { store } from '../store.js';
import { DOC_TYPES } from '../data/docTemplates.js';
import { escapeHtml, showToast, copyToClipboard } from '../utils/ui.js';
import { exportWordDoc, exportCSV } from '../utils/export.js';
import { exportPlainDocx } from '../utils/docx.js';
import { iconSvg } from '../utils/icons.js';
import { aiService } from '../services/aiService.js';
import { renderDomainAppSection, bindDomainAppSection } from '../components/domainAppHub.js';
import {
  mountTemplatesLibraryModule,
  mountMultiReportModule,
  mountExcelIndicatorModule,
  mountLegalCaseModule,
  mountMeetingAiModule,
  mountOffice5StepGuide
} from './officeAiModules.js';

const OFFICE_MODULES = [
  { id: 'advisory', num: '01', svg: 'briefcase', title: 'Tham mưu văn bản bất kỳ', cta: 'Mở công cụ', desc: 'Biến ý chỉ đạo, nhiệm vụ, công văn cấp trên hoặc tình huống phát sinh thành dự thảo hoàn chỉnh theo quy trình 7 bước.' },
  { id: 'scorer', num: '02', svg: 'award', title: 'Đánh giá & Hoàn thiện văn bản', cta: 'Rà soát ngay', desc: 'Chấm điểm (/100), chỉ rõ điểm yếu thể thức & diễn đạt, cho phép tích chọn từng đề xuất sửa và tải về Word.' },
  { id: 'incoming', num: '03', svg: 'mail', title: 'Xử lý Văn bản đến', cta: 'Bóc tách ngay', desc: 'Đọc văn bản đến, bóc tách hạn xử lý & đầu việc yêu cầu, dựng đồng thời Công văn phản hồi và Kế hoạch triển khai.' },
  { id: 'table-merge', num: '04', svg: 'layers', title: 'Tổng hợp Bảng số liệu đa tệp', cta: 'Gộp bảng ngay', desc: 'Gộp nhiều tệp CSV / bảng nguồn, tự động kiểm tra dòng trùng lặp, ô thiếu dữ liệu và xuất Excel tổng hợp UTF-8.' },
  { id: 'pdf-word', num: '05', svg: 'fileText', title: 'Chuyển PDF / Scan / Ảnh sang Word', cta: 'Chuyển sang Word', desc: 'Tải lên nhiều ảnh/PDF, sắp xếp thứ tự trang, so sánh 2 cột song song và xuất tệp Word chuẩn thể thức NĐ 30.' },
  { id: 'templates', num: '06', svg: 'folder', title: 'Kho Mẫu văn bản (Đơn vị & Hệ thống)', cta: 'Xem kho mẫu', desc: 'Lưu mẫu riêng của cơ quan, gắn thẻ theo hệ văn bản/ngành/năm và áp dụng ngay khi tham mưu văn bản mới.' },
  { id: 'aggregator', num: '07', svg: 'book', title: 'Tổng hợp Báo cáo đa đơn vị', cta: 'Tổng hợp ngay', desc: 'Gom báo cáo từ nhiều tổ/phòng/đơn vị kèm nhãn [Nguồn: Đơn vị] rõ ràng cho số liệu, khó khăn và kiến nghị.' },
  { id: 'excel', num: '08', svg: 'cpu', title: 'Trợ lý Excel theo công văn', cta: 'Lập biểu Excel', desc: 'Xây dựng biểu bảng chỉ tiêu theo yêu cầu công văn, tự tính tổng & tỷ lệ %, cảnh báo đỏ ô thiếu số liệu.' },
  { id: 'legal-case', num: '09', svg: 'shield', title: 'Hồ sơ Pháp lý Dân sự & Tố tụng', cta: 'Kiểm tra hồ sơ', desc: 'Chọn loại vụ việc hoặc thủ tục theo lô, kiểm tra trường dữ liệu bắt buộc theo mức Đỏ / Vàng / Xanh và xuất Word.' },
  { id: 'meeting-ai', num: '10', svg: 'mic', title: 'Trợ lý Cuộc họp thông minh', cta: 'Mở cuộc họp', desc: 'Ghi chép gắn mốc thời gian, chuyển giọng nói tiếng Việt (có xin phép), tách quyết định, giao việc và xuất Biên bản.' }
];

const ADVISORY_SOURCES = [
  'Ý kiến chỉ đạo của lãnh đạo',
  'Nhiệm vụ được giao',
  'Công văn cấp trên',
  'Tình huống phát sinh',
  'Vấn đề cần giải quyết',
  'Yêu cầu báo cáo',
  'Đề xuất, kiến nghị của đơn vị'
];

export function renderOfficeAiHubPage(container, params = {}) {
  let activeSec = params.sec || 'overview';
  let sharedDraftForScorer = '';
  let sharedTemplateForAdvisory = null;

  function render() {
    container.innerHTML = `
      <div class="container">
        <section class="page-banner">
          <div>
            <div class="hero-pill" style="margin-bottom:8px;">${iconSvg('briefcase', 15)} Hệ sinh thái nội bộ AI MASTER 360 · 10 Công cụ Văn phòng thực chiến</div>
            <h1>TRỢ LÝ VĂN PHÒNG AI – XỬ LÝ CÔNG VIỆC THÔNG MINH</h1>
            <p style="font-size:20px;font-weight:700;color:#FEF3C7;">Tham mưu chính xác – Soạn thảo chuyên nghiệp – Quản trị hiệu quả.</p>
          </div>
          <div class="flex flex-wrap gap-2">
            <button type="button" class="btn btn-gold btn-sm" id="oai-go-overview">${iconSvg('layers', 15)} Bảng 10 công cụ</button>
            <a href="#hanh-chinh?tab=editor" class="btn btn-secondary btn-sm">${iconSvg('fileText', 15)} Trình soạn thảo A4</a>
          </div>
        </section>

        ${renderDomainAppSection({
          category: 'Trợ lý Văn phòng AI',
          title: 'Kho Link App & Ứng dụng ngoài — Trợ lý Văn phòng AI',
          subtitle: 'Đường dẫn trực tiếp tới các trợ lý AI tham mưu văn bản, xử lý công văn, Excel và báo cáo do Admin cập nhật.'
        })}

        <div class="hub-layout">
          <aside class="hub-sidebar" aria-label="Điều hướng Trợ lý Văn phòng AI">
            <div class="hub-sidebar-title">${iconSvg('briefcase', 19)} Trợ lý Văn phòng AI</div>
            <div class="hub-nav-list">
              <button type="button" class="hub-nav-btn ${activeSec === 'overview' ? 'active' : ''}" data-sec="overview">
                ${iconSvg('star', 17)} <span>Tổng quan 10 Công cụ</span>
              </button>
              ${OFFICE_MODULES.map((m) => `
                <button type="button" class="hub-nav-btn ${activeSec === m.id ? 'active' : ''}" data-sec="${m.id}">
                  ${iconSvg(m.svg, 17)} <span>${m.num}. ${escapeHtml(m.title)}</span>
                </button>
              `).join('')}
              <button type="button" class="hub-nav-btn ${activeSec === 'guide5' ? 'active' : ''}" data-sec="guide5">
                ${iconSvg('info', 17)} <span>Hướng dẫn 5 bước</span>
              </button>
            </div>
            <hr style="border:none;border-top:1.5px dashed var(--border-subtle);margin:14px 0;" />
            <div style="display:flex;flex-direction:column;gap:8px;">
              <a href="#hanh-chinh?tab=editor" class="btn btn-secondary btn-sm">${iconSvg('building', 15)} Trình A4 chuẩn NĐ 30</a>
              <a href="#quan-tri-nha-truong" class="btn btn-gold btn-sm">${iconSvg('school', 15)} Quản trị Nhà trường</a>
            </div>
          </aside>

          <section id="office-ai-stage"></section>
        </div>
      </div>
    `;

    bindDomainAppSection(container, { category: 'Trợ lý Văn phòng AI', onChanged: render });

    container.querySelector('#oai-go-overview')?.addEventListener('click', () => { activeSec = 'overview'; render(); });
    container.querySelectorAll('.hub-nav-btn').forEach((b) => {
      b.addEventListener('click', () => { activeSec = b.dataset.sec; render(); });
    });

    const stage = container.querySelector('#office-ai-stage');
    switch (activeSec) {
      case 'overview': mountOverviewDashboard(stage); break;
      case 'advisory': mountAdvisory7Step(stage); break;
      case 'scorer': mountScorerAndImprover(stage); break;
      case 'incoming': mountIncomingPack(stage); break;
      case 'table-merge': mountTableMerger(stage); break;
      case 'pdf-word': mountPdfScanToWord(stage); break;
      case 'templates':
        mountTemplatesLibraryModule(stage, (tpl) => {
          sharedTemplateForAdvisory = tpl;
          activeSec = 'advisory';
          showToast(`Đã nạp mẫu "${tpl.name}" sang Tham mưu văn bản!`, 'success');
          render();
        });
        break;
      case 'aggregator': mountMultiReportModule(stage); break;
      case 'excel': mountExcelIndicatorModule(stage); break;
      case 'legal-case': mountLegalCaseModule(stage); break;
      case 'meeting-ai': mountMeetingAiModule(stage); break;
      case 'guide5': mountOffice5StepGuide(stage); break;
      default: mountOverviewDashboard(stage);
    }
  }

  /* ==================== OVERVIEW DASHBOARD (ALL 10 NATIVE TOOLS) ==================== */
  function mountOverviewDashboard(stage) {
    stage.innerHTML = `
      <div class="card mb-3" style="background:var(--gradient-soft);">
        <div class="grid-2" style="align-items:center;">
          <div>
            <h2 style="color:var(--orange-700);margin-bottom:8px;">Soạn thảo, kiểm tra, xử lý và tổng hợp văn bản trong một nơi duy nhất</h2>
            <p>Toàn bộ 10 nghiệp vụ hành chính – văn phòng chạy trực tiếp ngay trong hệ thống <strong>AI MASTER 360</strong> của bạn: bảo mật dữ liệu cục bộ, chuẩn thể thức Nghị định 30/2020/NĐ-CP, font Times New Roman và xuất Word/Excel tức thì.</p>
            <div class="flex flex-wrap gap-2 mt-2">
              <button type="button" class="btn btn-primary btn-sm oai-jump" data-sec="advisory">${iconSvg('briefcase', 15)} Bắt đầu Tham mưu văn bản</button>
              <button type="button" class="btn btn-gold btn-sm oai-jump" data-sec="scorer">${iconSvg('award', 15)} Chấm điểm & Hoàn thiện ngay</button>
              <button type="button" class="btn btn-secondary btn-sm oai-jump" data-sec="guide5">${iconSvg('info', 15)} Xem quy trình 5 bước</button>
            </div>
          </div>
          <div class="category-showcase-img">
            <img src="./assets/images/office-ai-school.jpg" alt="Minh họa Trợ lý Văn phòng AI nội bộ AI MASTER 360" />
          </div>
        </div>
      </div>

      <h3 style="color:var(--orange-700);margin-bottom:14px;">Danh mục 10 Công cụ Trợ lý Văn phòng AI (Hoạt động trực tiếp)</h3>
      <div class="grid-auto">
        ${OFFICE_MODULES.map((m) => `
          <article class="tool-card">
            <div>
              <div class="tool-card-top">
                <div class="tool-icon-box" style="background:#FFEDD5;color:#C2410C;">${iconSvg(m.svg, 25)}</div>
                <div class="tool-badges">
                  <span class="badge badge-featured">${m.num}</span>
                  <span class="badge badge-free">Hoạt động ngay</span>
                </div>
              </div>
              <h3 class="tool-title">${escapeHtml(m.title)}</h3>
              <p class="tool-desc">${escapeHtml(m.desc)}</p>
            </div>
            <div class="tool-actions">
              <button type="button" class="btn btn-primary btn-sm btn-start oai-jump" data-sec="${m.id}">${iconSvg('play', 14)} ${escapeHtml(m.cta)}</button>
            </div>
          </article>
        `).join('')}
      </div>
    `;

    stage.querySelectorAll('.oai-jump').forEach((b) => {
      b.addEventListener('click', () => { activeSec = b.dataset.sec; render(); });
    });
  }

  /* ==================== 01. THAM MƯU VĂN BẢN (QUY TRÌNH 7 BƯỚC ĐẦY ĐỦ) ==================== */
  function mountAdvisory7Step(stage) {
    const profile = store.getState().agencyProfile || {};
    const savedTpls = store.getState().savedDocTemplates || [];
    let selectedSrc = ADVISORY_SOURCES[0];
    let refFilesText = '';
    let generatedHtml = '';
    let generatedPrompt = '';

    stage.innerHTML = `
      <div class="card mb-3">
        <div class="flex justify-between items-center flex-wrap gap-2 mb-2">
          <h2 style="margin:0;color:var(--orange-700);">${iconSvg('briefcase', 22)} 01. Tham mưu văn bản bất kỳ (Quy trình 7 bước chuẩn)</h2>
          <span class="badge badge-browser">${iconSvg('check', 13)} Dự thảo trình ký & Dự thảo nâng cao</span>
        </div>

        <form id="adv7-form">
          <div class="form-group">
            <label class="form-label">Bước 1 · Chọn nguồn phát sinh công việc</label>
            <div class="flex flex-wrap gap-1" id="adv7-src-bar">
              ${ADVISORY_SOURCES.map((s) => `<button type="button" class="btn ${s === selectedSrc ? 'btn-primary' : 'btn-secondary'} btn-sm adv7-src" data-s="${escapeHtml(s)}">${escapeHtml(s)}</button>`).join('')}
            </div>
          </div>

          <div class="grid-3">
            <div class="form-group">
              <label class="form-label">Bước 2 · Hệ văn bản</label>
              <select id="a7-sys" class="form-select"><option>Văn bản Hành chính (NĐ 30)</option><option>Văn bản Đảng</option><option>Văn bản Đoàn – Hội</option><option>Văn bản Giáo dục / Nhà trường</option></select>
            </div>
            <div class="form-group">
              <label class="form-label">Loại văn bản mong muốn</label>
              <select id="a7-type" class="form-select">
                ${DOC_TYPES.slice(0, 14).map((t) => `<option value="${t.id}">${escapeHtml(t.name)} (${t.code})</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Chế độ đầu ra dự thảo</label>
              <select id="a7-mode" class="form-select">
                <option value="sign">Dự thảo trình ký (1 văn bản chính cô đọng)</option>
                <option value="advanced">Dự thảo nâng cao (Văn bản chính + Kế hoạch/Phụ lục kèm theo)</option>
              </select>
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">Bước 3 · Ý chỉ đạo hoặc vấn đề cần tham mưu (nêu rõ đầu việc, người phụ trách, hạn, kết quả mong muốn)</label>
            <textarea id="a7-prompt" class="form-textarea" style="min-height:115px;" required>Xây dựng kế hoạch triển khai chuyển đổi số và ứng dụng AI trong công tác giảng dạy, quản trị văn phòng học kỳ II năm học 2026–2027; phân công rõ trách nhiệm từng tổ chuyên môn, bộ phận văn thư và mốc báo cáo kết quả trước ngày 25/12/2026.</textarea>
          </div>

          <div class="grid-2">
            <div class="form-group">
              <label class="form-label">Bước 4 · Hồ sơ / Tài liệu đầu vào (tải tối đa 10 tệp .txt, .md, .csv)</label>
              <input type="file" id="a7-files" class="form-control" accept=".txt,.md,.csv,.html" multiple />
              <small id="a7-files-info" class="form-hint">Chưa đính kèm tệp tham chiếu.</small>
            </div>
            <div class="form-group">
              <label class="form-label">Văn bản tham khảo từ Kho mẫu (${savedTpls.length} mẫu đơn vị)</label>
              <div class="grid-2 gap-1">
                <select id="a7-tpl" class="form-select">
                  <option value="">-- Không dùng mẫu --</option>
                  ${sharedTemplateForAdvisory ? `<option value="shared" selected>Đang chọn: ${escapeHtml(sharedTemplateForAdvisory.name)}</option>` : ''}
                  ${savedTpls.map((t) => `<option value="${escapeHtml(t.id)}">${escapeHtml(t.name)}</option>`).join('')}
                </select>
                <select id="a7-tpl-mode" class="form-select">
                  <option>Giữ văn phong & logic của mẫu</option>
                  <option>Tạo văn bản mới dựa trên cấu trúc mẫu</option>
                </select>
              </div>
            </div>
          </div>

          <div class="card-soft mb-3">
            <div class="flex justify-between items-center flex-wrap gap-2 mb-2">
              <strong style="color:var(--orange-700);">Bước 5 · Thông tin Thể thức đơn vị (Lưu 1 lần dùng lại nhiều lần)</strong>
              <button type="button" class="btn btn-secondary btn-sm" id="a7-save-profile">Lưu hồ sơ đơn vị nhanh</button>
            </div>
            <div class="grid-3">
              <div class="form-group"><label class="form-label">Cơ quan chủ quản</label><input type="text" id="a7-cq1" class="form-control" value="${escapeHtml(profile.coQuanChuQuan || '[TÊN CƠ QUAN CHỦ QUẢN]')}" /></div>
              <div class="form-group"><label class="form-label">Cơ quan ban hành</label><input type="text" id="a7-cq2" class="form-control" value="${escapeHtml(profile.coQuanBanHanh || '[TÊN ĐƠN VỊ BAN HÀNH]')}" /></div>
              <div class="form-group"><label class="form-label">Địa danh</label><input type="text" id="a7-dd" class="form-control" value="${escapeHtml(profile.diaDanh || '[Địa danh]')}" /></div>
            </div>
            <div class="grid-2">
              <div class="form-group"><label class="form-label">Chức vụ người ký</label><input type="text" id="a7-cv" class="form-control" value="${escapeHtml(profile.chucVuKy || '[CHỨC VỤ NGƯỜI KÝ]')}" /></div>
              <div class="form-group"><label class="form-label">Họ và tên người ký</label><input type="text" id="a7-ht" class="form-control" value="${escapeHtml(profile.hoTenKy || '[Họ và tên người ký]')}" /></div>
            </div>
          </div>

          <div class="flex flex-wrap gap-2">
            <button type="submit" class="btn btn-primary">${iconSvg('sparkles', 16)} Bước 6 · Phân tích và Tạo dự thảo</button>
            <button type="button" class="btn btn-gold" id="a7-live-ai">${iconSvg('cpu', 16)} Viết dự thảo bằng AI Trực tiếp (Gemini)</button>
            <button type="button" class="btn btn-secondary" id="a7-dl-word">${iconSvg('download', 16)} Bước 7 · Tải dự thảo DOCX</button>
            <button type="button" class="btn btn-secondary" id="a7-to-scorer">${iconSvg('award', 16)} Đưa sang Chấm điểm &amp; Hoàn thiện</button>
            <button type="button" class="btn btn-ghost" id="a7-copy-p">${iconSvg('copy', 15)} Sao chép Prompt AI</button>
          </div>
        </form>
      </div>

      <div class="card-soft">
        <h3 style="color:var(--orange-700);margin-bottom:8px;">Bản xem trước Dự thảo (Nhấp trực tiếp để chỉnh sửa trước khi tải Word)</h3>
        <div id="a7-preview" contenteditable="true" style="min-height:240px;background:#FFFFFF;color:#292524;padding:24px;border-radius:14px;border:2px solid var(--border-soft);line-height:1.65;">
          <p style="color:#78716C;font-style:italic;">Nhấn <strong>"Phân tích và Tạo dự thảo"</strong> để dựng dự thảo chuẩn thể thức Nghị định 30/2020/NĐ-CP.</p>
        </div>
      </div>
    `;

    stage.querySelectorAll('.adv7-src').forEach((b) => b.addEventListener('click', () => {
      selectedSrc = b.dataset.s;
      stage.querySelectorAll('.adv7-src').forEach((x) => { x.className = `btn ${x.dataset.s === selectedSrc ? 'btn-primary' : 'btn-secondary'} btn-sm adv7-src`; });
    }));

    stage.querySelector('#a7-files')?.addEventListener('change', async (e) => {
      const files = Array.from(e.target.files || []).slice(0, 10);
      if (!files.length) return;
      const chunks = [];
      for (const f of files) {
        chunks.push(`--- Tài liệu: ${f.name} ---\n` + (await f.text()).slice(0, 2000));
      }
      refFilesText = chunks.join('\n\n');
      stage.querySelector('#a7-files-info').textContent = `Đã nạp ${files.length} tệp tham chiếu: ${files.map((f) => f.name).join(', ')}`;
      showToast(`Đã đọc ${files.length} tệp đầu vào!`, 'success');
    });

    stage.querySelector('#a7-save-profile')?.addEventListener('click', () => {
      store.update((s) => {
        s.agencyProfile = {
          coQuanChuQuan: stage.querySelector('#a7-cq1').value.trim(),
          coQuanBanHanh: stage.querySelector('#a7-cq2').value.trim(),
          diaDanh: stage.querySelector('#a7-dd').value.trim(),
          chucVuKy: stage.querySelector('#a7-cv').value.trim(),
          hoTenKy: stage.querySelector('#a7-ht').value.trim()
        };
      });
      showToast('Đã lưu hồ sơ thể thức đơn vị để tự động điền cho các lần sau!', 'success');
    });

    const buildDraft = () => {
      const sys = stage.querySelector('#a7-sys').value;
      const docType = DOC_TYPES.find((t) => t.id === stage.querySelector('#a7-type').value) || DOC_TYPES[0];
      const mode = stage.querySelector('#a7-mode').value;
      const promptIn = stage.querySelector('#a7-prompt').value.trim();
      const cq1 = stage.querySelector('#a7-cq1').value.trim();
      const cq2 = stage.querySelector('#a7-cq2').value.trim();
      const dd = stage.querySelector('#a7-dd').value.trim();
      const cv = stage.querySelector('#a7-cv').value.trim();
      const ht = stage.querySelector('#a7-ht').value.trim();
      const tplSel = stage.querySelector('#a7-tpl').value;
      const tplMode = stage.querySelector('#a7-tpl-mode').value;
      const tplObj = tplSel === 'shared' ? sharedTemplateForAdvisory : savedTpls.find((t) => t.id === tplSel);

      generatedPrompt = `Đóng vai chuyên viên tham mưu tổng hợp.
- Hệ văn bản: ${sys} | Loại văn bản: ${docType.name} | Chế độ: ${mode === 'advanced' ? 'Dự thảo nâng cao kèm phụ lục triển khai' : 'Dự thảo trình ký cô đọng'}
- Nguồn phát sinh: ${selectedSrc}
- Đơn vị ban hành: ${cq2} (thuộc ${cq1})
- Yêu cầu tham mưu:\n${promptIn}
${tplObj ? `\nVăn bản tham khảo (${tplMode}):\n${tplObj.body || ''}` : ''}
${refFilesText ? `\nTài liệu đầu vào đính kèm:\n${refFilesText}` : ''}
Không tự bịa số hiệu, ngày ban hành, căn cứ pháp lý hay số liệu chưa kiểm chứng.`;

      generatedHtml = `
        <table style="width:100%;border-collapse:collapse;margin-bottom:12px;">
          <tr>
            <td style="width:45%;text-align:center;vertical-align:top;">
              <div>${escapeHtml(cq1.toUpperCase())}</div>
              <div><strong>${escapeHtml(cq2.toUpperCase())}</strong></div>
              <div>Số: .../${escapeHtml(docType.code)}-[MÃ ĐV]</div>
            </td>
            <td style="width:55%;text-align:center;vertical-align:top;">
              <div><strong>CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</strong></div>
              <div><strong>Độc lập - Tự do - Hạnh phúc</strong></div>
              <div><em>${escapeHtml(dd)}, ngày ... tháng ... năm 20...</em></div>
            </td>
          </tr>
        </table>
        <h3 style="text-align:center;text-transform:uppercase;">${escapeHtml(docType.name)}</h3>
        <p style="text-align:center;"><strong>Về việc triển khai thực hiện nội dung theo ${escapeHtml(selectedSrc.toLowerCase())}</strong></p>
        <p>Căn cứ chức năng, nhiệm vụ của ${escapeHtml(cq2)} và các văn bản chỉ đạo còn hiệu lực [Kiểm tra và điền căn cứ chính thức];</p>
        <p>Thực hiện ${escapeHtml(selectedSrc.toLowerCase())}, ${escapeHtml(cq2)} ban hành ${escapeHtml(docType.name.toLowerCase())} triển khai các nội dung sau:</p>
        <p><strong>1. Mục tiêu và nội dung trọng tâm:</strong> ${escapeHtml(promptIn)}</p>
        ${tplObj?.body ? `<p><strong>2. Cấu trúc kế thừa từ mẫu (${escapeHtml(tplObj.name)}):</strong> ${escapeHtml(tplObj.body)}</p>` : `<p><strong>2. Phân công tổ chức thực hiện:</strong> Các tổ chuyên môn, phòng ban căn cứ chức năng nhiệm vụ xây dựng tiến độ cụ thể, tổng hợp báo cáo đúng thời hạn quy định.</p>`}
        ${refFilesText ? `<p><strong>3. Tổng hợp thông tin từ tài liệu đầu vào:</strong> Đã đối chiếu tài liệu đính kèm (cần cán bộ kiểm tra lại số liệu và tên riêng trước khi trình ký).</p>` : ''}
        <p>Đề nghị các bộ phận, cá nhân liên quan nghiêm túc triển khai thực hiện./.</p>
        ${mode === 'advanced' ? `<hr/><h4>PHỤ LỤC KÈM THEO: BẢNG PHÂN CÔNG ĐẦU MỐI TRIỂN KHAI</h4><table border="1" cellpadding="6" style="width:100%;border-collapse:collapse;"><tr><th>STT</th><th>Đầu việc chính</th><th>Đơn vị chủ trì</th><th>Thời hạn</th><th>Sản phẩm đầu ra</th></tr><tr><td>1</td><td>Xây dựng văn bản hướng dẫn chi tiết</td><td>[Bộ phận chủ trì]</td><td>[Ngày/Tháng]</td><td>Văn bản ban hành</td></tr><tr><td>2</td><td>Tổng hợp kết quả & báo cáo lãnh đạo</td><td>[Văn phòng / Tổ CM]</td><td>[Ngày/Tháng]</td><td>Báo cáo tổng hợp</td></tr></table>` : ''}
        <table style="width:100%;margin-top:18px;">
          <tr><td style="width:48%;"><strong><em>Nơi nhận:</em></strong><br/>- Như trên;<br/>- Lưu: VT.</td><td style="width:52%;text-align:center;"><strong>${escapeHtml(cv.toUpperCase())}</strong><br/><br/><br/><strong>${escapeHtml(ht)}</strong></td></tr>
        </table>
      `;
      stage.querySelector('#a7-preview').innerHTML = generatedHtml;
      sharedDraftForScorer = stage.querySelector('#a7-preview').innerText;
      store.recordHistory(`Tham mưu ${docType.name}`, '#tro-ly-van-phong-ai?sec=advisory', 'Trợ lý Văn phòng AI');
    };

    stage.querySelector('#adv7-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      buildDraft();
      showToast('Đã phân tích và tạo dự thảo chuẩn thể thức NĐ 30!', 'success');
    });
    stage.querySelector('#a7-live-ai')?.addEventListener('click', async () => {
      const btn = stage.querySelector('#a7-live-ai');
      buildDraft();
      if (!aiService.getConfig().isReady) {
        showToast('Chưa bật AI trực tiếp. Vào Công cụ AI (#cong-cu-ai) hoặc Trang Quản trị để cấu hình Cloudflare Proxy / Gemini API Key.', 'warning', 4800);
        return;
      }
      btn.disabled = true;
      btn.textContent = 'Đang soạn dự thảo bằng AI Gemini...';
      try {
        const reply = await aiService.generateText({
          systemInstruction: 'Bạn là chuyên viên tham mưu văn phòng hành chính Việt Nam am hiểu Nghị định 30/2020/NĐ-CP. Viết dự thảo văn bản rõ ràng, đúng thể thức, không bịa số hiệu hay số liệu chưa có.',
          prompt: generatedPrompt
        });
        generatedHtml = `<div style="white-space:pre-wrap;">${escapeHtml(reply)}</div>`;
        stage.querySelector('#a7-preview').innerHTML = generatedHtml;
        sharedDraftForScorer = stage.querySelector('#a7-preview').innerText;
        showToast('AI Gemini đã hoàn thiện dự thảo! Bạn có thể tải tệp .docx ngay.', 'success');
      } catch (err) {
        showToast(`Chưa thể gọi AI: ${err.message}`, 'error', 4800);
      } finally {
        btn.disabled = false;
        btn.innerHTML = `${iconSvg('cpu', 16)} Viết dự thảo bằng AI Trực tiếp (Gemini)`;
      }
    });
    stage.querySelector('#a7-dl-word')?.addEventListener('click', () => {
      if (!generatedHtml) buildDraft();
      exportPlainDocx('Du-thao-tham-muu-EDU-AI-PRO.docx', 'DỰ THẢO THAM MƯU VĂN BẢN', stage.querySelector('#a7-preview').innerText);
      store.recordDownload();
      showToast('Đã tải xuống tệp DOCX thực sự (.docx) chuẩn Times New Roman!', 'success');
    });
    stage.querySelector('#a7-to-scorer')?.addEventListener('click', () => {
      if (!generatedHtml) buildDraft();
      sharedDraftForScorer = stage.querySelector('#a7-preview').innerText;
      activeSec = 'scorer';
      render();
    });
    stage.querySelector('#a7-copy-p')?.addEventListener('click', () => {
      if (!generatedPrompt) buildDraft();
      copyToClipboard(generatedPrompt, 'Đã sao chép Prompt tham mưu đầy đủ!');
    });
  }

  /* ==================== 02. ĐÁNH GIÁ & HOÀN THIỆN VĂN BẢN (CHỌN ÁP DỤNG TỪNG ĐỀ XUẤT) ==================== */
  function mountScorerAndImprover(stage) {
    let draftText = sharedDraftForScorer || 'Thực hiện kế hoạch năm học 2026 - 2027 , [Tên đơn vị] đề nghị các tổ chuyên môn rà soát  kết quả ứng dụng CNTT học kỳ I trước ngày 15/12/2026. Các bộ phận nghiêm túc thực hiện.';
    let suggestions = [];

    function analyze(text) {
      const list = [];
      if (/[ \t]{2,}/.test(text)) {
        list.push({ id: 'double-space', cat: 'Chính tả & Trình bày', severity: 'Trung bình', desc: 'Phát hiện nhiều khoảng trắng kép liên tiếp trong văn bản.', autoFix: (t) => t.replace(/[ \t]{2,}/g, ' '), checked: true });
      }
      if (/\s+[.,;:]/.test(text)) {
        list.push({ id: 'punct-space', cat: 'Dấu câu hành chính', severity: 'Trung bình', desc: 'Có khoảng trắng thừa đứng trước dấu phẩy, chấm hoặc dấu hai chấm.', autoFix: (t) => t.replace(/\s+([.,;:])/g, '$1'), checked: true });
      }
      if (!text.includes('./.')) {
        list.push({ id: 'ending-mark', cat: 'Thể thức NĐ 30', severity: 'Quan trọng', desc: 'Phần kết nội dung văn bản chưa có ký hiệu kết thúc chuẩn "./.".', autoFix: (t) => t.trim().replace(/\.+$/, '') + './.', checked: true });
      }
      if (/\[[^\]]+\]|\.\.\./.test(text)) {
        list.push({ id: 'placeholders', cat: 'Dữ liệu bắt buộc', severity: 'Cao', desc: 'Còn tồn tại ký hiệu chờ điền [...] hoặc "...": Cần cán bộ thay bằng thông tin chính thức trước khi ký.', autoFix: null, checked: false });
      }
      if (text.trim().length < 120) {
        list.push({ id: 'short-body', cat: 'Nội dung & Logic', severity: 'Gợi ý', desc: 'Nội dung còn ngắn (<120 ký tự), nên bổ sung rõ đầu mối thực hiện, thời hạn và sản phẩm đầu ra.', autoFix: null, checked: false });
      }
      const score = Math.max(20, 100 - list.reduce((s, it) => s + (it.severity === 'Cao' ? 25 : it.severity === 'Quan trọng' ? 15 : 10), 0));
      return { score, list };
    }

    function draw() {
      const res = analyze(draftText);
      suggestions = res.list;

      stage.innerHTML = `
        <div class="card">
          <div class="flex justify-between items-center flex-wrap gap-2 mb-2">
            <h2 style="margin:0;color:var(--orange-700);">${iconSvg('award', 22)} 02. Đánh giá & Hoàn thiện văn bản (Chấm điểm & Chọn sửa từng mục)</h2>
            <span class="badge ${res.score >= 85 ? 'badge-free' : 'badge-api'}" style="font-size:19px;padding:6px 14px;">Điểm văn bản: ${res.score} / 100</span>
          </div>

          <div class="grid-3 mb-2">
            <div class="form-group"><label class="form-label">Hệ văn bản</label><select class="form-select"><option>Hành chính (NĐ 30)</option><option>Đảng</option><option>Đoàn – Hội</option></select></div>
            <div class="form-group"><label class="form-label">Loại văn bản</label><select class="form-select"><option>Công văn</option><option>Báo cáo</option><option>Kế hoạch</option><option>Tờ trình</option><option>Quyết định</option></select></div>
            <div class="form-group"><label class="form-label">Tải dự thảo lên (.txt, .md, .html)</label><input type="file" id="sc2-file" class="form-control" accept=".txt,.md,.html" /></div>
          </div>

          <div class="grid-2" style="align-items:start;">
            <div>
              <label class="form-label">Nội dung dự thảo hiện có</label>
              <textarea id="sc2-text" class="form-textarea" style="min-height:220px;">${escapeHtml(draftText)}</textarea>
              <div class="form-group mt-2">
                <label class="form-label">Yêu cầu riêng của người dùng (phần giữ nguyên / phần cần rà kỹ)</label>
                <input type="text" id="sc2-req" class="form-control" placeholder="VD: Giữ nguyên số liệu và ngày tháng, rà kỹ thể thức và lỗi dấu câu..." />
              </div>
              <div class="flex flex-wrap gap-2">
                <button type="button" class="btn btn-primary btn-sm" id="sc2-eval">Đánh giá và Tham mưu lại</button>
                <button type="button" class="btn btn-gold btn-sm" id="sc2-word">${iconSvg('download', 15)} Tải tệp Word hoàn thiện (.doc)</button>
              </div>
            </div>

            <div class="card-soft">
              <h4 style="color:var(--orange-700);margin-bottom:10px;">Danh sách Đề xuất sửa đổi (${suggestions.length} mục)</h4>
              ${suggestions.length ? suggestions.map((s, idx) => `
                <label class="card-soft mb-2 flex items-start gap-2" style="padding:10px;background:var(--surface);cursor:pointer;">
                  <input type="checkbox" class="sc2-chk" data-i="${idx}" ${s.checked ? 'checked' : ''} ${!s.autoFix ? 'disabled' : ''} style="width:19px;height:19px;margin-top:3px;" />
                  <div>
                    <div class="flex gap-1 items-center mb-1"><span class="badge badge-featured">${escapeHtml(s.cat)}</span><small class="text-muted">${escapeHtml(s.severity)}</small></div>
                    <div style="font-size:16px;">${escapeHtml(s.desc)}</div>
                  </div>
                </label>
              `).join('') : '<div class="notice notice-success">Tuyệt vời! Văn bản đạt 100/100 điểm kiểm tra kỹ thuật trình bày cơ bản.</div>'}
              <div class="flex flex-wrap gap-2 mt-2">
                <button type="button" class="btn btn-primary btn-sm" id="sc2-apply">Áp dụng các đề xuất đã tích chọn</button>
                <button type="button" class="btn btn-secondary btn-sm" id="sc2-copy-p">${iconSvg('copy', 14)} Tạo Prompt rà soát sâu</button>
              </div>
            </div>
          </div>
        </div>
      `;

      stage.querySelector('#sc2-file')?.addEventListener('change', async (e) => {
        const f = e.target.files?.[0];
        if (!f) return;
        draftText = (await f.text()).slice(0, 10000);
        draw();
        showToast(`Đã nạp dự thảo từ "${f.name}".`, 'success');
      });
      stage.querySelector('#sc2-eval')?.addEventListener('click', () => {
        draftText = stage.querySelector('#sc2-text').value;
        draw();
      });
      stage.querySelector('#sc2-apply')?.addEventListener('click', () => {
        let updated = stage.querySelector('#sc2-text').value;
        let appliedCount = 0;
        stage.querySelectorAll('.sc2-chk').forEach((chk) => {
          const item = suggestions[Number(chk.dataset.i)];
          if (chk.checked && item?.autoFix) {
            updated = item.autoFix(updated);
            appliedCount++;
          }
        });
        draftText = updated;
        showToast(appliedCount ? `Đã áp dụng ${appliedCount} đề xuất hoàn thiện trực tiếp vào văn bản!` : 'Không có đề xuất tự động nào được chọn.', appliedCount ? 'success' : 'info');
        draw();
      });
      stage.querySelector('#sc2-word')?.addEventListener('click', () => {
        const finalTxt = stage.querySelector('#sc2-text').value;
        const html = finalTxt.split('\n').map((l) => `<p>${escapeHtml(l)}</p>`).join('');
        exportWordDoc('Van-ban-da-hoan-thien-EDU-AI-PRO.doc', 'Văn bản hoàn thiện', html);
        store.recordDownload();
        showToast('Đã xuất tệp Word (.doc) hoàn thiện!', 'success');
      });
      stage.querySelector('#sc2-copy-p')?.addEventListener('click', () => {
        const req = stage.querySelector('#sc2-req').value.trim();
        copyToClipboard(`Hãy chấm điểm (/100), chỉ rõ lỗi logic/thể thức NĐ 30 và đề xuất bản hoàn thiện văn phong công vụ cho văn bản sau.\nYêu cầu riêng: ${req || 'Giữ nguyên số liệu và tên riêng.'}\n\n${stage.querySelector('#sc2-text').value}`, 'Đã sao chép Prompt đánh giá sâu!');
      });
    }
    draw();
  }

  /* ==================== 03. XỬ LÝ VĂN BẢN ĐẾN → TRỌN BỘ PHẢN HỒI ==================== */
  function mountIncomingPack(stage) {
    stage.innerHTML = `
      <div class="card">
        <h2 style="color:var(--orange-700);">${iconSvg('mail', 22)} 03. Xử lý Văn bản đến → Dựng trọn bộ Hồ sơ phản hồi</h2>
        <div class="grid-2" style="align-items:start;">
          <div>
            <div class="form-group"><label class="form-label">Tải tệp văn bản đến (.txt, .md)</label><input type="file" id="in3-file" class="form-control" accept=".txt,.md" /></div>
            <div class="form-group">
              <label class="form-label">Toàn văn văn bản đến</label>
              <textarea id="in3-txt" class="form-textarea" style="min-height:185px;">Sở Giáo dục và Đào tạo đề nghị các nhà trường tổ chức rà soát, báo cáo tình hình chuyển đổi số và kết quả tập huấn AI học kỳ I.
1. Thống kê số lượng giáo viên ứng dụng bài giảng số và kho học liệu.
2. Đề xuất giải pháp nâng cao chất lượng chuyển đổi số học kỳ II.
3. Gửi báo cáo về Sở trước ngày 20/12/2026.</textarea>
            </div>
            <button type="button" class="btn btn-primary" id="in3-run">Phân tích & Sinh bộ 2 văn bản phản hồi</button>
          </div>
          <div id="in3-out">
            <div class="notice notice-info">Nhấn <strong>"Phân tích & Sinh bộ 2 văn bản phản hồi"</strong> để bóc tách hạn xử lý, đầu việc và tự động tạo cả <strong>Công văn phản hồi</strong> lẫn <strong>Kế hoạch triển khai</strong> (tải Word từng bản ngay).</div>
          </div>
        </div>
      </div>
    `;

    stage.querySelector('#in3-file')?.addEventListener('change', async (e) => {
      const f = e.target.files?.[0];
      if (f) stage.querySelector('#in3-txt').value = (await f.text()).slice(0, 8000);
    });

    stage.querySelector('#in3-run')?.addEventListener('click', () => {
      const txt = stage.querySelector('#in3-txt').value.trim();
      const dates = txt.match(/\b\d{1,2}[\/.-]\d{1,2}[\/.-]\d{2,4}\b/g) || [];
      const lines = txt.split(/\n+/).map((l) => l.trim()).filter(Boolean);
      const tasks = lines.filter((l) => /^(\d+\.|[-•*])/.test(l));
      const cvHtml = `<h3 style="text-align:center;">DỰ THẢO CÔNG VĂN PHẢN HỒI / BÁO CÁO</h3><p>Thực hiện yêu cầu tại văn bản đến (hạn xử lý: ${escapeHtml(dates[0] || '[Kiểm tra hạn]')}), đơn vị báo cáo các nội dung sau:</p>${(tasks.length ? tasks : lines).map((t) => `<p>${escapeHtml(t)} — [Điền kết quả thực tế đơn vị].</p>`).join('')}<p>Trân trọng báo cáo./.</p>`;
      const khHtml = `<h3 style="text-align:center;">DỰ THẢO KẾ HOẠCH TRIỂN KHAI THỰC HIỆN</h3><p><strong>Căn cứ triển khai:</strong> Văn bản đến ngày [Điền ngày] (Hạn hoàn thành: ${escapeHtml(dates[0] || '[Điền hạn]')}).</p><h4>I. CÁC ĐẦU VIỆC TRIỂN KHAI</h4>${(tasks.length ? tasks : lines).map((t, i) => `<p>${i + 1}. ${escapeHtml(t)} — Phụ trách: [Bộ phận] — Hạn: ${escapeHtml(dates[0] || '[Hạn]')}</p>`).join('')}<p>Đề nghị các bộ phận nghiêm túc thực hiện./.</p>`;

      stage.querySelector('#in3-out').innerHTML = `
        <div class="notice notice-success">
          <strong>Đã bóc tách thành công:</strong> Hạn phát hiện: <strong>${dates.length ? dates.join(', ') : 'Chưa nêu ngày'}</strong> · ${tasks.length || lines.length} đầu việc yêu cầu.
        </div>
        <div class="card-soft mb-2">
          <h4 style="color:var(--orange-700);">1. Dự thảo Công văn phản hồi</h4>
          <p style="font-size:15.5px;">Đã dựng khung phản hồi đầy đủ các ý yêu cầu từ văn bản đến.</p>
          <button type="button" class="btn btn-gold btn-sm" id="in3-dl-cv">${iconSvg('download', 14)} Tải Công văn Word</button>
        </div>
        <div class="card-soft">
          <h4 style="color:var(--orange-700);">2. Dự thảo Kế hoạch triển khai nội bộ</h4>
          <p style="font-size:15.5px;">Đã phân tách sẵn các đầu việc và cột phân công đầu mối – thời hạn.</p>
          <button type="button" class="btn btn-gold btn-sm" id="in3-dl-kh">${iconSvg('download', 14)} Tải Kế hoạch Word</button>
        </div>
      `;
      stage.querySelector('#in3-dl-cv')?.addEventListener('click', () => { exportWordDoc('Cong-van-phan-hoi.doc', 'Công văn phản hồi', cvHtml); store.recordDownload(); });
      stage.querySelector('#in3-dl-kh')?.addEventListener('click', () => { exportWordDoc('Ke-hoach-trien-khai.doc', 'Kế hoạch triển khai', khHtml); store.recordDownload(); });
    });
  }

  /* ==================== 04. TỔNG HỢP BẢNG SỐ LIỆU ĐA TỆP (GỘP + KIỂM TRA THIẾU – TRÙNG) ==================== */
  function mountTableMerger(stage) {
    let headers = ['Đơn vị', 'Số lớp', 'Học liệu số', 'Ghi chú'];
    let mergedRows = [
      { source: 'Mẫu-Tổ1.csv', cells: ['Tổ Toán – Tin', '12', '45', 'Hoàn thành'] },
      { source: 'Mẫu-Tổ2.csv', cells: ['Tổ Ngữ văn', '10', '32', 'Hoàn thành'] },
      { source: 'Mẫu-Tổ2.csv', cells: ['Tổ Ngữ văn', '10', '32', 'Hoàn thành'] },
      { source: 'Mẫu-Tổ3.csv', cells: ['Tổ KHTN', '14', '', 'Đang bổ sung'] }
    ];

    function parseCsvLine(line) {
      return line.split(/[,;\t]/).map((c) => c.replace(/^"|"$/g, '').trim());
    }

    function draw() {
      const seen = new Set();
      let dupCount = 0;
      let missingCount = 0;
      const annotated = mergedRows.map((r) => {
        const key = r.cells.join('|').toLowerCase();
        const isDup = seen.has(key);
        seen.add(key);
        const hasMissing = r.cells.some((c) => c === '');
        if (isDup) dupCount++;
        if (hasMissing) missingCount++;
        return { ...r, isDup, hasMissing };
      });

      // Compute numeric column sums
      const colSums = headers.map((_, ci) => {
        let sum = 0, numericCount = 0;
        annotated.forEach((r) => {
          const val = Number(String(r.cells[ci] || '').replace(/,/g, '.'));
          if (r.cells[ci] !== '' && !Number.isNaN(val)) { sum += val; numericCount++; }
        });
        return numericCount > 0 ? sum : '—';
      });

      stage.innerHTML = `
        <div class="card">
          <div class="flex justify-between items-center flex-wrap gap-2 mb-2">
            <h2 style="margin:0;color:var(--orange-700);">${iconSvg('layers', 22)} 04. Tổng hợp Bảng số liệu đa tệp (Kiểm tra Thiếu – Trùng)</h2>
            <div class="flex flex-wrap gap-2">
              <button type="button" class="btn btn-secondary btn-sm" id="tm-dedup">Loại bỏ dòng trùng (${dupCount})</button>
              <button type="button" class="btn btn-gold btn-sm" id="tm-export">${iconSvg('download', 15)} Tải Excel tổng hợp (.csv)</button>
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">Tải lên nhiều tệp bảng nguồn (.csv / .txt phân cách phẩy hoặc Tab) để gộp tự động</label>
            <input type="file" id="tm-files" class="form-control" accept=".csv,.txt" multiple />
          </div>

          <div class="notice ${dupCount || missingCount ? 'notice-warning' : 'notice-success'}">
            <strong>Kết quả kiểm tra dữ liệu (${annotated.length} dòng):</strong>
            Trùng lặp: <strong>${dupCount} dòng</strong> · Thiếu ô dữ liệu: <strong>${missingCount} dòng</strong>.
          </div>

          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th>Tệp nguồn</th>${headers.map((h) => `<th>${escapeHtml(h)}</th>`).join('')}<th>Cảnh báo</th></tr></thead>
              <tbody>
                ${annotated.map((r) => `
                  <tr style="${r.isDup ? 'background:var(--danger-bg);' : r.hasMissing ? 'background:var(--warning-bg);' : ''}">
                    <td><small class="text-muted">${escapeHtml(r.source)}</small></td>
                    ${headers.map((_, ci) => `<td>${r.cells[ci] === '' ? '<strong style="color:var(--danger);">Thiếu</strong>' : escapeHtml(r.cells[ci] || '')}</td>`).join('')}
                    <td>
                      ${r.isDup ? '<span class="badge" style="background:var(--danger-bg);color:var(--danger);border:1px solid currentColor;">Trùng lặp</span>' : ''}
                      ${r.hasMissing ? '<span class="badge badge-api">Thiếu dữ liệu</span>' : ''}
                      ${!r.isDup && !r.hasMissing ? '<span class="badge badge-free">Hợp lệ</span>' : ''}
                    </td>
                  </tr>
                `).join('')}
                <tr style="background:var(--surface-alt);font-weight:700;">
                  <td>TỔNG CỘT SỐ</td>
                  ${colSums.map((v) => `<td>${v}</td>`).join('')}
                  <td>${annotated.length} dòng</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      `;

      stage.querySelector('#tm-files')?.addEventListener('change', async (e) => {
        const files = Array.from(e.target.files || []);
        if (!files.length) return;
        const nextRows = [];
        let firstHeader = null;
        for (const f of files) {
          const lines = (await f.text()).split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
          if (!lines.length) continue;
          const fileCols = parseCsvLine(lines[0]);
          if (!firstHeader) firstHeader = fileCols;
          lines.slice(1).forEach((ln) => {
            const cells = parseCsvLine(ln);
            while (cells.length < firstHeader.length) cells.push('');
            nextRows.push({ source: f.name, cells: cells.slice(0, firstHeader.length) });
          });
        }
        if (firstHeader && nextRows.length) {
          headers = firstHeader;
          mergedRows = nextRows;
          showToast(`Đã gộp ${files.length} tệp thành ${mergedRows.length} dòng chuẩn hóa!`, 'success');
          draw();
        }
      });

      stage.querySelector('#tm-dedup')?.addEventListener('click', () => {
        const seen = new Set();
        mergedRows = mergedRows.filter((r) => {
          const k = r.cells.join('|').toLowerCase();
          if (seen.has(k)) return false;
          seen.add(k);
          return true;
        });
        showToast('Đã loại bỏ các dòng trùng lặp!', 'success');
        draw();
      });

      stage.querySelector('#tm-export')?.addEventListener('click', () => {
        exportCSV('Bang-so-lieu-tong-hop-EDU-AI-PRO.csv', ['Nguồn', ...headers], mergedRows.map((r) => [r.source, ...r.cells]));
        store.recordDownload();
        showToast('Đã xuất tệp Excel tổng hợp (.csv UTF-8)!', 'success');
      });
    }
    draw();
  }

  /* ==================== 05. CHUYỂN PDF / SCAN / ẢNH SANG WORD (SO SÁNH 2 CỘT) ==================== */
  function mountPdfScanToWord(stage) {
    let pages = [];
    let activeIdx = 0;

    function draw() {
      const cur = pages[activeIdx];
      stage.innerHTML = `
        <div class="card">
          <h2 style="color:var(--orange-700);">${iconSvg('fileText', 22)} 05. Chuyển PDF / Scan / Ảnh sang Word (Đối chiếu 2 cột chuẩn NĐ 30)</h2>
          <div class="notice notice-info">
            Tải lên 1 tệp PDF hoặc nhiều ảnh chụp trang văn bản (<code>.jpg, .png, .webp</code>), sắp xếp thứ tự trang, so sánh trực tiếp tài liệu gốc bên trái với bản dựng Word bên phải. <em>Lưu ý minh bạch:</em> Chế độ mặc định trên trình duyệt hỗ trợ hiển thị đối chiếu và dựng chuẩn thể thức NĐ 30 miễn phí; tính năng OCR tự động nhận diện chữ từ ảnh scan cần cài đặt thêm thư viện <code>Tesseract.js</code> hoặc máy chủ OCR.
          </div>

          <div class="form-group">
            <label class="form-label">Tải lên ảnh trang văn bản (.jpg, .png, .webp) hoặc tệp văn bản</label>
            <input type="file" id="pw-files" class="form-control" accept="image/*,.txt,.md" multiple />
          </div>

          ${pages.length ? `
            <div class="flex flex-wrap gap-2 items-center mb-3">
              <strong>Thứ tự trang (${pages.length}):</strong>
              ${pages.map((p, i) => `<button type="button" class="btn ${i === activeIdx ? 'btn-primary' : 'btn-secondary'} btn-sm pw-pg" data-i="${i}">Trang ${i + 1}: ${escapeHtml(p.name.slice(0, 16))}</button>`).join('')}
              <button type="button" class="btn btn-ghost btn-sm" id="pw-move-left">⬅ Đẩy lên</button>
              <button type="button" class="btn btn-ghost btn-sm" id="pw-move-right">Đẩy xuống ➡</button>
            </div>
          ` : ''}

          <div class="grid-2" style="align-items:start;">
            <div class="card-soft">
              <h4 style="color:var(--orange-700);">Tài liệu gốc tải lên (Đối chiếu)</h4>
              ${cur ? (cur.isImage ? `<img src="${cur.url}" alt="Trang gốc" style="width:100%;border-radius:10px;border:1.5px solid var(--border-orange);" />` : `<pre style="white-space:pre-wrap;font-size:15px;">${escapeHtml(cur.text)}</pre>`) : '<p class="text-muted">Chưa tải ảnh hoặc tệp văn bản lên. Hãy chọn ảnh chụp công văn/biên bản ở ô phía trên để đối chiếu 2 cột.</p>'}
            </div>

            <div class="card-soft">
              <h4 style="color:var(--orange-700);">Bản dựng nội dung chuẩn Word (Times New Roman – NĐ 30)</h4>
              <textarea id="pw-out" class="form-textarea" style="min-height:290px;" placeholder="Nhập hoặc dán nội dung đối chiếu từ ảnh gốc bên trái để xuất tệp Word chuẩn thể thức...">${cur && !cur.isImage ? escapeHtml(cur.text) : ''}</textarea>
              <div class="flex flex-wrap gap-2 mt-2">
                <button type="button" class="btn btn-gold btn-sm" id="pw-dl-word">${iconSvg('download', 15)} Tải tệp Word (.doc)</button>
                <button type="button" class="btn btn-primary btn-sm" id="pw-to-scorer">Đưa sang Hoàn thiện văn bản</button>
                <button type="button" class="btn btn-secondary btn-sm" id="pw-save-tpl">Lưu vào Kho mẫu</button>
              </div>
            </div>
          </div>
        </div>
      `;

      stage.querySelector('#pw-files')?.addEventListener('change', async (e) => {
        const fs = Array.from(e.target.files || []);
        for (const f of fs) {
          if (f.type.startsWith('image/')) {
            pages.push({ name: f.name, isImage: true, url: URL.createObjectURL(f), text: '' });
          } else {
            pages.push({ name: f.name, isImage: false, url: '', text: (await f.text()).slice(0, 8000) });
          }
        }
        activeIdx = 0;
        draw();
      });
      stage.querySelectorAll('.pw-pg').forEach((b) => b.addEventListener('click', () => { activeIdx = Number(b.dataset.i); draw(); }));
      stage.querySelector('#pw-move-left')?.addEventListener('click', () => {
        if (activeIdx > 0) { [pages[activeIdx - 1], pages[activeIdx]] = [pages[activeIdx], pages[activeIdx - 1]]; activeIdx--; draw(); }
      });
      stage.querySelector('#pw-move-right')?.addEventListener('click', () => {
        if (activeIdx < pages.length - 1) { [pages[activeIdx + 1], pages[activeIdx]] = [pages[activeIdx], pages[activeIdx + 1]]; activeIdx++; draw(); }
      });
      stage.querySelector('#pw-dl-word')?.addEventListener('click', () => {
        const txt = stage.querySelector('#pw-out').value.trim();
        if (!txt) { showToast('Hãy nhập nội dung đối chiếu ở khung bên phải trước khi xuất Word.', 'warning'); return; }
        exportWordDoc('Chuyen-doi-van-ban-ND30.doc', 'Văn bản chuyển đổi', txt.split('\n').map((l) => `<p>${escapeHtml(l)}</p>`).join(''));
        store.recordDownload();
        showToast('Đã xuất tệp Word (.doc) chuẩn Times New Roman!', 'success');
      });
      stage.querySelector('#pw-to-scorer')?.addEventListener('click', () => {
        sharedDraftForScorer = stage.querySelector('#pw-out').value;
        activeSec = 'scorer';
        render();
      });
      stage.querySelector('#pw-save-tpl')?.addEventListener('click', () => {
        const txt = stage.querySelector('#pw-out').value.trim();
        if (!txt) { showToast('Chưa có nội dung để lưu vào Kho mẫu.', 'warning'); return; }
        store.update((s) => {
          if (!s.savedDocTemplates) s.savedDocTemplates = [];
          s.savedDocTemplates.unshift({ id: 'tpl-' + Date.now(), name: `Mẫu chuyển đổi (${new Date().toLocaleDateString('vi-VN')})`, system: 'Hành chính', type: 'Công văn', year: '2026', body: txt, savedAt: new Date().toLocaleDateString('vi-VN') });
        });
        showToast('Đã lưu vào Kho mẫu đơn vị!', 'success');
      });
    }
    draw();
  }

  render();
}
