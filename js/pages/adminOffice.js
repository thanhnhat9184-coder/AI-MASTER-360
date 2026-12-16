/**
 * AI MASTER 360 - Mảng 4: HÀNH CHÍNH – VĂN PHÒNG
 * A, B, C. Trình soạn thảo văn bản hai cột (55% A4 / 45% Form) chuẩn Nghị định 30/2020/NĐ-CP cho 22 loại văn bản
 * D. 17 Trợ lý hành chính chuyên sâu
 * E. Thư ký cuộc họp (Nhiệm vụ, phân công, thời hạn, Web Speech có xin phép, xuất Biên bản)
 * F. Kho văn bản pháp luật (Liên kết nguồn chính thức – không tạo dữ liệu giả)
 */
import { store } from '../store.js';
import { DOC_TYPES, getDefaultDocFields, renderDecree30Html } from '../data/docTemplates.js';
import { ADMIN_ASSISTANTS, LEGAL_PORTALS } from '../data/catalog.js';
import { escapeHtml, showToast, copyToClipboard } from '../utils/ui.js';
import { exportWordDoc, exportCSV } from '../utils/export.js';
import { exportDecree30Docx } from '../utils/docx.js';
import { renderDomainAppSection, bindDomainAppSection } from '../components/domainAppHub.js';

export function renderAdminOfficePage(container, params = {}) {
  let activeTab = params.tab || 'editor';
  let activeSubWorkflow = params.sub || 'incoming';
  let docState = getDefaultDocFields(params.doc || 'cong-van');
  let zoomPct = 76;
  let currentStep = 1;

  function render() {
    container.innerHTML = `
      <div class="container">
        <section class="page-banner">
          <div>
            <h1>🏛️ CHUYÊN TRANG HÀNH CHÍNH – VĂN PHÒNG</h1>
            <p>Soạn thảo 22 loại văn bản A4 chuẩn Nghị định 30/2020/NĐ-CP · Xử lý Văn bản đến · Chấm điểm văn bản · Tổng hợp Báo cáo đa nguồn · Trợ lý Excel · Thư ký cuộc họp.</p>
          </div>
          <div class="flex flex-wrap gap-2">
            <span class="badge badge-browser" style="font-size:16px;padding:8px 14px;">📜 Times New Roman · A4 NĐ 30</span>
            <a href="#tro-ly-van-phong-ai" class="btn btn-gold btn-sm">💼 Mở 10 Công cụ Trợ lý Văn phòng AI</a>
          </div>
        </section>

        ${renderDomainAppSection({
          category: 'Hành chính',
          title: 'Kho Link App & Ứng dụng ngoài — Hành chính NĐ 30',
          subtitle: 'Đường dẫn trực tiếp tới các app soạn thảo văn bản, tra cứu pháp quy, biểu mẫu và công cụ hành chính do Admin cập nhật.'
        })}

        <div class="tabs-bar">
          <button type="button" class="tab-btn ${activeTab === 'editor' ? 'active' : ''}" data-atab="editor">📝 Trình soạn thảo A4 (22 loại)</button>
          <button type="button" class="tab-btn ${activeTab === 'workflow' ? 'active' : ''}" data-atab="workflow">⚡ Văn bản đến · Chấm điểm · Tổng hợp BC & Excel</button>
          <button type="button" class="tab-btn ${activeTab === 'assistants' ? 'active' : ''}" data-atab="assistants">💼 22 Trợ lý Hành chính</button>
          <button type="button" class="tab-btn ${activeTab === 'meeting' ? 'active' : ''}" data-atab="meeting">🎙️ Thư ký Cuộc họp</button>
          <button type="button" class="tab-btn ${activeTab === 'legal' ? 'active' : ''}" data-atab="legal">⚖️ Kho Pháp luật</button>
        </div>

        <div id="admin-tab-content"></div>
      </div>
    `;

    bindDomainAppSection(container, { category: 'Hành chính', onChanged: render });

    container.querySelectorAll('[data-atab]').forEach((b) => {
      b.addEventListener('click', () => { activeTab = b.dataset.atab; render(); });
    });

    const content = container.querySelector('#admin-tab-content');
    if (activeTab === 'editor') mountEditorTab(content);
    else if (activeTab === 'workflow') mountOfficeWorkflowTab(content);
    else if (activeTab === 'assistants') mountAssistantsTab(content);
    else if (activeTab === 'meeting') mountMeetingTab(content);
    else if (activeTab === 'legal') mountLegalTab(content);
  }

  /* ==================== A, B, C: TRÌNH SOẠN THẢO 2 CỘT A4 NĐ 30 ==================== */
  function mountEditorTab(el) {
    const stages = [
      { id: 1, title: 'Bước 1: Thiết lập thể thức', sub: 'Chọn mẫu NĐ 30, cơ quan ban hành & số ký hiệu' },
      { id: 2, title: 'Bước 2: Mục đích & Nội dung', sub: 'Trích yếu, căn cứ pháp lý, nội dung chính' },
      { id: 3, title: 'Bước 3: Xem trước A4 & Xuất Word', sub: 'Kiểm tra NĐ 30, nơi nhận, người ký & tải DOCX' }
    ];
    const quickPresets = [
      { id: 'cong-van', label: 'Công văn NĐ 30' },
      { id: 'quyet-dinh', label: 'Quyết định' },
      { id: 'ke-hoach', label: 'Kế hoạch' },
      { id: 'to-trinh', label: 'Tờ trình' },
      { id: 'bao-cao', label: 'Báo cáo' },
      { id: 'bien-ban', label: 'Biên bản họp' }
    ];

    el.innerHTML = `
      <!-- QUY TRÌNH DẪN HƯỚNG 3 BƯỚC RÕ RÀNG -->
      <div class="doc-stage-wizard no-print">
        ${stages.map((st) => `
          <button type="button" class="doc-stage-btn ${currentStep === st.id ? 'active' : ''}" data-st="${st.id}">
            <span class="doc-stage-badge">${st.id}</span>
            <span>
              <div style="font-size:15.5px;font-weight:700;color:var(--orange-800);">${st.title}</div>
              <div style="font-size:13px;color:var(--text-muted);">${st.sub}</div>
            </span>
          </button>
        `).join('')}
      </div>

      <!-- CHỌN NHANH MẪU THỂ THỨC PHỔ BIẾN -->
      <div class="card-soft mb-2 flex flex-wrap items-center gap-1 no-print" style="padding:10px 14px;">
        <strong style="color:var(--orange-700);font-size:14.5px;margin-right:4px;">⚡ Mẫu chuẩn NĐ 30 dùng nhiều:</strong>
        ${quickPresets.map((p) => `
          <button type="button" class="btn ${docState.typeId === p.id ? 'btn-primary' : 'btn-secondary'} btn-sm doc-preset-btn" data-preset="${p.id}">${p.label}</button>
        `).join('')}
      </div>

      <div class="notice notice-warning no-print">
        ⚠️ <strong>Nguyên tắc chuẩn mực hành chính:</strong> Hệ thống áp dụng bố cục riêng theo từng loại văn bản (ví dụ: <em>Công văn</em> trình bày trích yếu dưới Số/Ký hiệu; <em>Quyết định</em> có Căn cứ và Điều khoản; <em>Biên bản</em> có Chủ tọa & Thư ký). Hệ thống <strong>không tự bịa</strong> số hiệu, căn cứ pháp lý hay chữ ký — vui lòng kiểm tra và điền thông tin chính thức trước khi ban hành.
      </div>

      <div class="doc-editor-layout">
        <!-- LEFT 55%: LIVE A4 PREVIEW -->
        <div class="a4-viewport">
          <div class="a4-toolbar no-print">
            <div class="flex items-center gap-1">
              <strong>🔍 Thu phóng A4:</strong>
              <button type="button" class="btn btn-secondary btn-sm" id="a4-zoom-out">−</button>
              <span id="a4-zoom-lbl" style="font-weight:700;min-width:48px;text-align:center;">${zoomPct}%</span>
              <button type="button" class="btn btn-secondary btn-sm" id="a4-zoom-in">+</button>
            </div>
            <div class="flex flex-wrap gap-1">
              <button type="button" class="btn btn-gold btn-sm" id="a4-export-docx">📥 Xuất DOCX (.docx)</button>
              <button type="button" class="btn btn-secondary btn-sm" id="a4-copy-text">📋 Sao chép</button>
              <button type="button" class="btn btn-primary btn-sm" id="a4-print">🖨️ In / Lưu PDF</button>
            </div>
          </div>
          <div style="overflow:auto;">
            <div id="a4-paper-live" class="a4-paper" contenteditable="true" style="transform:scale(${zoomPct / 100});">
              ${renderDecree30Html(docState)}
            </div>
          </div>
        </div>

        <!-- RIGHT 45%: INSTANT FORM GROUPED INTO 3 STAGES -->
        <div class="card doc-form-column no-print">
          <h3 style="color:var(--orange-700);margin-bottom:12px;">Thiết lập & Soạn thảo văn bản A4</h3>

          <div class="doc-form-stage-box ${currentStep === 1 ? 'highlighted' : ''}" id="doc-stage-box-1">
            <div class="doc-form-stage-head">① Bước 1: Thiết lập thể thức &amp; Cơ quan ban hành</div>
            <div class="form-group">
              <label class="form-label">Chọn loại văn bản (22 loại chuẩn NĐ 30)</label>
              <select id="df-type" class="form-select">
                ${DOC_TYPES.map((t) => `<option value="${t.id}" ${docState.typeId === t.id ? 'selected' : ''}>${escapeHtml(t.name)} (${t.code})</option>`).join('')}
              </select>
            </div>

            <div class="grid-2">
              <div class="form-group">
                <label class="form-label">Cơ quan chủ quản</label>
                <input type="text" id="df-chuquan" class="form-control" value="${escapeHtml(docState.coQuanChuQuan)}" />
              </div>
              <div class="form-group">
                <label class="form-label">Cơ quan ban hành</label>
                <input type="text" id="df-banhanh" class="form-control" value="${escapeHtml(docState.coQuanBanHanh)}" />
              </div>
            </div>

            <div class="grid-2">
              <div class="form-group">
                <label class="form-label">Số và ký hiệu văn bản</label>
                <input type="text" id="df-so" class="form-control" value="${escapeHtml(docState.soKyHieu)}" />
              </div>
              <div class="form-group">
                <label class="form-label">Địa danh</label>
                <input type="text" id="df-diadanh" class="form-control" value="${escapeHtml(docState.diaDanh)}" />
              </div>
            </div>

            <div class="grid-2">
              <div class="form-group" style="margin-bottom:0;">
                <label class="form-label">Ngày tháng năm</label>
                <input type="text" id="df-ngay" class="form-control" value="${escapeHtml(docState.ngayThangNam)}" />
              </div>
              <div class="form-group" style="margin-bottom:0;">
                <label class="form-label">Phong cách diễn đạt</label>
                <select id="df-style" class="form-select">
                  <option ${docState.phongCach.includes('Trang trọng') ? 'selected' : ''}>Trang trọng, chuẩn hành chính công vụ</option>
                  <option ${docState.phongCach.includes('Ngắn gọn') ? 'selected' : ''}>Ngắn gọn, trực diện, rõ đầu việc</option>
                  <option ${docState.phongCach.includes('Phối hợp') ? 'selected' : ''}>Lịch thiệp, đề nghị phối hợp công tác</option>
                </select>
              </div>
            </div>
          </div>

          <div class="doc-form-stage-box ${currentStep === 2 ? 'highlighted' : ''}" id="doc-stage-box-2">
            <div class="doc-form-stage-head">② Bước 2: Mục đích, Căn cứ &amp; Nội dung chính</div>
            <div class="form-group">
              <label class="form-label">Trích yếu nội dung</label>
              <input type="text" id="df-trichyeu" class="form-control" value="${escapeHtml(docState.trichYeu)}" />
            </div>

            <div class="form-group">
              <label class="form-label">Kính gửi (nếu có)</label>
              <input type="text" id="df-kinhgui" class="form-control" value="${escapeHtml(docState.kinhGui)}" placeholder="Để trống nếu loại văn bản không dùng Kính gửi" />
            </div>

            <div class="form-group">
              <label class="form-label">Căn cứ pháp lý (Mỗi căn cứ một dòng – cần tự xác minh hiệu lực)</label>
              <textarea id="df-cancu" class="form-textarea" style="min-height:70px;">${escapeHtml(docState.canCu)}</textarea>
            </div>

            <div class="form-group">
              <label class="form-label">Nội dung văn bản (tự động cập nhật tức thời sang khổ giấy A4)</label>
              <textarea id="df-noidung" class="form-textarea" style="min-height:175px;">${escapeHtml(docState.noiDung)}</textarea>
            </div>

            <div class="form-group" style="margin-bottom:0;">
              <label class="form-label">Tải tệp văn bản tham chiếu (.txt, .md)</label>
              <input type="file" id="df-ref-file" class="form-control" accept=".txt,.md" />
            </div>
          </div>

          <div class="doc-form-stage-box ${currentStep === 3 ? 'highlighted' : ''}" id="doc-stage-box-3">
            <div class="doc-form-stage-head">③ Bước 3: Nơi nhận, Người ký &amp; Kiểm tra NĐ 30</div>
            <div class="grid-2">
              <div class="form-group">
                <label class="form-label">Nơi nhận</label>
                <textarea id="df-noinhan" class="form-textarea" style="min-height:74px;">${escapeHtml(docState.noiNhan)}</textarea>
              </div>
              <div>
                <div class="form-group">
                  <label class="form-label">Chức vụ người ký</label>
                  <input type="text" id="df-chucvu" class="form-control" value="${escapeHtml(docState.chucVuKy)}" />
                </div>
                <div class="form-group">
                  <label class="form-label">Họ và tên người ký</label>
                  <input type="text" id="df-hoten" class="form-control" value="${escapeHtml(docState.hoTenKy)}" />
                </div>
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">Phụ lục (tùy chọn)</label>
              <textarea id="df-phuluc" class="form-textarea" style="min-height:60px;" placeholder="Nhập bảng hoặc danh mục phụ lục nếu có...">${escapeHtml(docState.phuLuc)}</textarea>
            </div>

            <div id="df-check-box" class="mb-2"></div>

            <div class="flex flex-wrap gap-2">
              <button type="button" class="btn btn-primary btn-sm" id="df-validate">✅ Kiểm tra thể thức NĐ 30</button>
              <button type="button" class="btn btn-gold btn-sm" id="df-save-draft">💾 Lưu bản nháp</button>
              <button type="button" class="btn btn-secondary btn-sm" id="df-save-tpl">🗂️ Lưu mẫu cơ quan</button>
              <button type="button" class="btn btn-ghost btn-sm" id="df-reset">🔄 Nạp lại mẫu gốc</button>
            </div>
          </div>

          <!-- Saved Drafts Drawer (Persists across page reload) -->
          <div class="card-soft mb-3" style="padding:12px;">
            <strong style="color:var(--orange-700);">📑 Bản nháp đã lưu cục bộ (${(store.getState().savedDrafts || []).length})</strong>
            <div id="df-drafts-list" class="mt-1">
              ${(store.getState().savedDrafts || []).length ? (store.getState().savedDrafts || []).slice(0, 5).map((dr) => `
                <div class="flex justify-between items-center gap-1" style="padding:5px 0;border-bottom:1px solid var(--border-subtle);font-size:15px;">
                  <span><strong>${escapeHtml(dr.title)}</strong> <small class="text-muted">(${escapeHtml(dr.savedAt)})</small></span>
                  <div class="flex gap-1">
                    <button type="button" class="btn btn-secondary btn-sm load-dr-btn" data-id="${escapeHtml(dr.id)}" style="padding:2px 8px;font-size:14px;">Mở</button>
                    <button type="button" class="btn btn-danger btn-sm del-dr-btn" data-id="${escapeHtml(dr.id)}" style="padding:2px 8px;font-size:14px;">✕</button>
                  </div>
                </div>
              `).join('') : '<small class="text-muted">Chưa có bản nháp. Nhấn "💾 Lưu bản nháp" để lưu lại và tiếp tục sau khi tải lại trang.</small>'}
            </div>
          </div>

          <!-- Isolated AI Assistant Module (Manual & Prompt Mode by Default) -->
          <div class="card-soft" style="padding:12px;border-left:4px solid var(--orange-600);">
            <div class="flex justify-between items-center flex-wrap gap-1 mb-1">
              <strong style="color:var(--orange-700);">🤖 Mô-đun Trợ lý AI tách riêng</strong>
              <span class="badge badge-api">Thủ công / Tạo Prompt (Chưa nối API)</span>
            </div>
            <p style="font-size:15px;margin-bottom:8px;" class="text-muted">Hệ thống <strong>tuyệt đối không tự động gửi tài liệu nội bộ</strong> ra máy chủ ngoài. Bạn có thể tạo câu lệnh chuẩn (Prompt) để rà soát thủ công hoặc mở Trợ lý Văn phòng AI nội bộ.</p>
            <div class="flex flex-wrap gap-2">
              <button type="button" class="btn btn-secondary btn-sm" id="df-copy-ai-prompt">📋 Tạo & Sao chép Prompt rà soát AI</button>
              <a href="#tro-ly-van-phong-ai?sec=scorer" class="btn btn-ghost btn-sm">🏆 Chấm điểm văn bản (/100)</a>
            </div>
          </div>
        </div>
      </div>
    `;

    const paper = el.querySelector('#a4-paper-live');
    const syncPreview = () => {
      paper.innerHTML = renderDecree30Html(docState);
    };

    el.querySelectorAll('.doc-stage-btn').forEach((b) => {
      b.addEventListener('click', () => {
        currentStep = Number(b.dataset.st);
        el.querySelectorAll('.doc-stage-btn').forEach((x) => x.classList.toggle('active', Number(x.dataset.st) === currentStep));
        [1, 2, 3].forEach((n) => {
          el.querySelector(`#doc-stage-box-${n}`)?.classList.toggle('highlighted', n === currentStep);
        });
        el.querySelector(`#doc-stage-box-${currentStep}`)?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        if (currentStep === 3) el.querySelector('#df-validate')?.click();
      });
    });

    el.querySelectorAll('.doc-preset-btn').forEach((b) => {
      b.addEventListener('click', () => {
        docState = getDefaultDocFields(b.dataset.preset);
        currentStep = 1;
        mountEditorTab(el);
        showToast(`Đã nạp nhanh mẫu "${b.textContent.trim()}" chuẩn Nghị định 30!`, 'success');
      });
    });

    el.querySelector('#df-type')?.addEventListener('change', (e) => {
      docState = getDefaultDocFields(e.target.value);
      mountEditorTab(el);
    });

    const bindInput = (sel, key) => {
      el.querySelector(sel)?.addEventListener('input', (e) => {
        docState[key] = e.target.value;
        syncPreview();
      });
    };

    bindInput('#df-chuquan', 'coQuanChuQuan');
    bindInput('#df-banhanh', 'coQuanBanHanh');
    bindInput('#df-so', 'soKyHieu');
    bindInput('#df-diadanh', 'diaDanh');
    bindInput('#df-ngay', 'ngayThangNam');
    bindInput('#df-style', 'phongCach');
    bindInput('#df-trichyeu', 'trichYeu');
    bindInput('#df-kinhgui', 'kinhGui');
    bindInput('#df-cancu', 'canCu');
    bindInput('#df-noidung', 'noiDung');
    bindInput('#df-noinhan', 'noiNhan');
    bindInput('#df-chucvu', 'chucVuKy');
    bindInput('#df-hoten', 'hoTenKy');
    bindInput('#df-phuluc', 'phuLuc');

    el.querySelector('#df-ref-file')?.addEventListener('change', (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      const r = new FileReader();
      r.onload = () => {
        docState.noiDung = (docState.noiDung ? docState.noiDung + '\n\n' : '') + String(r.result || '').slice(0, 6000);
        el.querySelector('#df-noidung').value = docState.noiDung;
        syncPreview();
        showToast(`Đã chèn nội dung tham chiếu từ "${f.name}".`, 'success');
      };
      r.readAsText(f);
    });

    const applyZoom = () => {
      paper.style.transform = `scale(${zoomPct / 100})`;
      el.querySelector('#a4-zoom-lbl').textContent = `${zoomPct}%`;
    };
    el.querySelector('#a4-zoom-in')?.addEventListener('click', () => { zoomPct = Math.min(115, zoomPct + 8); applyZoom(); });
    el.querySelector('#a4-zoom-out')?.addEventListener('click', () => { zoomPct = Math.max(48, zoomPct - 8); applyZoom(); });

    el.querySelector('#a4-print')?.addEventListener('click', () => window.print());
    el.querySelector('#a4-copy-text')?.addEventListener('click', () => {
      copyToClipboard(paper.innerText, 'Đã sao chép toàn bộ nội dung văn bản A4!');
    });
    el.querySelector('#a4-export-docx')?.addEventListener('click', () => {
      const typeObj = DOC_TYPES.find((t) => t.id === docState.typeId) || DOC_TYPES[0];
      exportDecree30Docx(docState, `Van-ban-${typeObj.code}-ND30.docx`);
      store.recordDownload();
      showToast('Đã xuất tệp DOCX thực sự (.docx) chuẩn lề Nghị định 30/2020/NĐ-CP!', 'success');
    });

    el.querySelector('#df-save-draft')?.addEventListener('click', () => {
      const typeObj = DOC_TYPES.find((t) => t.id === docState.typeId) || DOC_TYPES[0];
      const title = `${typeObj.name}: ${(docState.trichYeu || 'Chưa đặt trích yếu').slice(0, 48)}`;
      store.update((s) => {
        if (!s.savedDrafts) s.savedDrafts = [];
        s.savedDrafts.unshift({
          id: 'dr-' + Date.now(),
          title,
          savedAt: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) + ' ' + new Date().toLocaleDateString('vi-VN'),
          fields: { ...docState }
        });
        if (s.savedDrafts.length > 20) s.savedDrafts.length = 20;
      });
      showToast(`Đã lưu bản nháp "${title}" vào trình duyệt!`, 'success');
      mountEditorTab(el);
    });

    el.querySelectorAll('.load-dr-btn').forEach((b) => {
      b.addEventListener('click', () => {
        const dr = (store.getState().savedDrafts || []).find((x) => x.id === b.dataset.id);
        if (!dr) return;
        docState = { ...dr.fields };
        showToast(`Đã mở lại bản nháp "${dr.title}"!`, 'info');
        mountEditorTab(el);
      });
    });

    el.querySelectorAll('.del-dr-btn').forEach((b) => {
      b.addEventListener('click', () => {
        store.update((s) => { s.savedDrafts = (s.savedDrafts || []).filter((x) => x.id !== b.dataset.id); });
        mountEditorTab(el);
      });
    });

    el.querySelector('#df-validate')?.addEventListener('click', () => {
      const issues = [];
      const fullText = JSON.stringify(docState);
      if (fullText.includes('[') || fullText.includes('...')) {
        issues.push('Còn chứa ký hiệu chờ điền [...] hoặc "...": Hãy thay bằng thông tin chính thức của cơ quan.');
      }
      if (!docState.trichYeu.trim()) issues.push('Thiếu Trích yếu nội dung văn bản.');
      if (!docState.noiDung.trim()) issues.push('Chưa có nội dung chính của văn bản.');
      if (/\s{2,}/.test(docState.noiDung)) issues.push('Phát hiện nhiều khoảng trắng liên tiếp trong nội dung.');

      const box = el.querySelector('#df-check-box');
      if (issues.length) {
        box.innerHTML = `<div class="notice notice-warning"><strong>Kết quả kiểm tra thể thức NĐ 30 (${issues.length} điểm cần lưu ý):</strong><ul style="margin:6px 0 0;padding-left:20px;">${issues.map((x) => `<li>${escapeHtml(x)}</li>`).join('')}</ul></div>`;
      } else {
        box.innerHTML = `<div class="notice notice-success">✅ Văn bản đã điền đầy đủ các trường thể thức cơ bản! Vui lòng kiểm tra lại hiệu lực căn cứ pháp lý trước khi trình ký.</div>`;
      }
    });

    el.querySelector('#df-copy-ai-prompt')?.addEventListener('click', () => {
      const typeObj = DOC_TYPES.find((t) => t.id === docState.typeId) || DOC_TYPES[0];
      const prompt = `Hãy rà soát lỗi chính tả và nâng chuẩn văn phong hành chính công vụ Việt Nam (${docState.phongCach}) cho dự thảo ${typeObj.name} sau theo Nghị định 30/2020/NĐ-CP. Không tự bịa số hiệu, ngày tháng, căn cứ pháp lý hay số liệu:\n\nTrích yếu: ${docState.trichYeu}\nNội dung:\n${docState.noiDung}`;
      copyToClipboard(prompt, 'Đã sao chép Prompt rà soát văn bản để dán sang AI!');
    });

    el.querySelector('#df-save-tpl')?.addEventListener('click', () => {
      const name = prompt('Đặt tên cho mẫu văn bản cơ quan này:', docState.trichYeu || 'Mẫu văn bản đơn vị');
      if (!name || !name.trim()) return;
      store.update((s) => {
        if (!s.savedDocTemplates) s.savedDocTemplates = [];
        s.savedDocTemplates.unshift({
          id: 'tpl-' + Date.now(),
          name: name.trim(),
          savedAt: new Date().toLocaleDateString('vi-VN'),
          fields: { ...docState }
        });
      });
      showToast(`Đã lưu "${name.trim()}" vào Kho mẫu văn bản cơ quan!`, 'success');
    });

    el.querySelector('#df-reset')?.addEventListener('click', () => {
      docState = getDefaultDocFields(docState.typeId);
      mountEditorTab(el);
    });
  }

  /* ==================== NGHIỆP VỤ VĂN PHÒNG CHUYÊN SÂU (NỘI BỘ AI MASTER 360) ==================== */
  function mountOfficeWorkflowTab(el) {
    const subs = [
      { id: 'incoming', label: '📥 Xử lý Văn bản đến & Tham mưu' },
      { id: 'scorer', label: '🏆 Đánh giá & Chấm điểm văn bản' },
      { id: 'aggregator', label: '📚 Tổng hợp Báo cáo đa nguồn' },
      { id: 'excel', label: '📗 Trợ lý Excel & Rà soát chỉ tiêu' },
      { id: 'templates', label: '🗂️ Kho mẫu cơ quan & Hồ sơ chuyên ngành' }
    ];

    el.innerHTML = `
      <div class="card-soft mb-3 flex justify-between items-center flex-wrap gap-2">
        <div>
          <strong style="color:var(--orange-700);font-size:20px;">⚡ Bộ Nghiệp vụ Văn phòng Thông minh nội bộ AI MASTER 360</strong>
          <div class="text-muted" style="font-size:16px;">Tích hợp đầy đủ quy trình hành chính thực chiến trên trình duyệt (miễn phí, bảo mật cục bộ).</div>
        </div>
        <a href="#tro-ly-van-phong-ai" class="btn btn-primary btn-sm">💼 Mở toàn bộ 10 Công cụ Trợ lý Văn phòng AI</a>
      </div>

      <div class="flex flex-wrap gap-2 mb-3">
        ${subs.map((s) => `<button type="button" class="btn ${activeSubWorkflow === s.id ? 'btn-primary' : 'btn-secondary'} btn-sm wf-sub-btn" data-sub="${s.id}">${s.label}</button>`).join('')}
      </div>

      <div id="wf-sub-stage"></div>
    `;

    el.querySelectorAll('.wf-sub-btn').forEach((b) => {
      b.addEventListener('click', () => { activeSubWorkflow = b.dataset.sub; mountOfficeWorkflowTab(el); });
    });

    const stage = el.querySelector('#wf-sub-stage');
    if (activeSubWorkflow === 'incoming') mountIncomingDocModule(stage);
    else if (activeSubWorkflow === 'scorer') mountDocScorerModule(stage);
    else if (activeSubWorkflow === 'aggregator') mountReportAggregatorModule(stage);
    else if (activeSubWorkflow === 'excel') mountExcelAssistantModule(stage);
    else mountTemplatesAndLegalModule(stage);
  }

  function mountIncomingDocModule(stage) {
    stage.innerHTML = `
      <div class="grid-2" style="align-items:start;">
        <div class="card">
          <h3 style="color:var(--orange-700);">1. Nhập hoặc Tải Văn bản đến / Ý chỉ đạo</h3>
          <div class="form-group">
            <label class="form-label">Tải tệp văn bản nguồn (.txt, .md)</label>
            <input type="file" id="inc-file" class="form-control" accept=".txt,.md" />
          </div>
          <div class="form-group">
            <label class="form-label">Nội dung văn bản đến hoặc ý chỉ đạo của lãnh đạo</label>
            <textarea id="inc-text" class="form-textarea" style="min-height:190px;">Sở Giáo dục và Đào tạo đề nghị các đơn vị trường học tổ chức rà soát, tổng hợp báo cáo kết quả ứng dụng CNTT và chuyển đổi số học kỳ I năm học 2026-2027.
Yêu cầu:
1. Đánh giá thực trạng hạ tầng, kho học liệu số và tập huấn AI cho giáo viên.
2. Nêu rõ khó khăn, đề xuất kiến nghị cụ thể.
3. Gửi báo cáo bằng văn bản trước ngày 15/12/2026.</textarea>
          </div>
          <div class="grid-2">
            <div class="form-group">
              <label class="form-label">Loại văn bản phản hồi cần tham mưu</label>
              <select id="inc-out-type" class="form-select">
                <option value="cong-van">Công văn phản hồi / báo cáo</option>
                <option value="ke-hoach">Kế hoạch triển khai thực hiện</option>
                <option value="bao-cao">Báo cáo kết quả thực hiện</option>
                <option value="thong-bao">Thông báo triển khai nội bộ</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Tên cơ quan / đơn vị thực hiện</label>
              <input type="text" id="inc-unit" class="form-control" value="[TÊN ĐƠN VỊ THỰC HIỆN]" />
            </div>
          </div>
          <div class="flex flex-wrap gap-2">
            <button type="button" class="btn btn-primary" id="inc-analyze">🔍 Phân tích & Dựng phương án tham mưu</button>
            <button type="button" class="btn btn-secondary" id="inc-copy-prompt">📋 Sao chép Prompt tham mưu AI</button>
          </div>
        </div>

        <div class="card">
          <h3 style="color:var(--orange-700);">2. Kết quả Bóc tách & Bộ Dự thảo Phản hồi</h3>
          <div id="inc-result">
            <p class="text-muted">Nhấn <strong>"Phân tích & Dựng phương án tham mưu"</strong> để bóc tách thời hạn, đầu việc yêu cầu và tạo dự thảo đưa thẳng sang Trình soạn thảo A4 chuẩn Nghị định 30.</p>
          </div>
        </div>
      </div>
    `;

    stage.querySelector('#inc-file')?.addEventListener('change', (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      const r = new FileReader();
      r.onload = () => { stage.querySelector('#inc-text').value = String(r.result || '').slice(0, 8000); showToast(`Đã đọc tệp "${f.name}".`, 'success'); };
      r.readAsText(f);
    });

    const runAnalyze = () => {
      const text = stage.querySelector('#inc-text').value.trim();
      const outType = stage.querySelector('#inc-out-type').value;
      const unit = stage.querySelector('#inc-unit').value.trim() || '[TÊN ĐƠN VỊ]';
      if (!text) { showToast('Vui lòng nhập nội dung văn bản đến.', 'warning'); return; }

      const dates = text.match(/\b\d{1,2}[\/.-]\d{1,2}[\/.-]\d{2,4}\b/g) || [];
      const lines = text.split(/\n+/).map((l) => l.trim()).filter(Boolean);
      const actionLines = lines.filter((l) => /^(\d+\.|[-•*]|Yêu cầu|Đề nghị|Giao|Thực hiện)/i.test(l));
      const summaryTopic = lines[0]?.slice(0, 120) || 'Triển khai nội dung văn bản đến';

      stage.querySelector('#inc-result').innerHTML = `
        <div class="notice notice-success">
          <strong>✅ Đã bóc tách văn bản đến:</strong>
          <ul style="margin:6px 0 0;padding-left:20px;">
            <li><strong>Nội dung cốt lõi:</strong> ${escapeHtml(summaryTopic)}</li>
            <li><strong>Mốc thời gian / Hạn xử lý phát hiện:</strong> ${dates.length ? dates.map(escapeHtml).join(', ') : 'Chưa ghi rõ ngày cụ thể (cần kiểm tra lại văn bản gốc)'}</li>
            <li><strong>Số đầu việc / yêu cầu bóc tách:</strong> ${actionLines.length || lines.length} mục</li>
          </ul>
        </div>
        <h4 style="color:var(--orange-700);">Các đầu việc cần tham mưu xử lý:</h4>
        <ol style="padding-left:20px;line-height:1.65;">
          ${(actionLines.length ? actionLines : lines.slice(0, 5)).map((a) => `<li>${escapeHtml(a)}</li>`).join('')}
        </ol>
        <div class="flex flex-wrap gap-2 mt-2">
          <button type="button" class="btn btn-primary" id="inc-push-a4">📝 Đưa trọn bộ dự thảo sang Trình A4</button>
        </div>
      `;

      stage.querySelector('#inc-push-a4')?.addEventListener('click', () => {
        docState = getDefaultDocFields(outType);
        docState.coQuanBanHanh = unit.toUpperCase();
        docState.trichYeu = outType === 'cong-van' ? `V/v triển khai thực hiện: ${summaryTopic.slice(0, 80)}` : `Triển khai thực hiện: ${summaryTopic.slice(0, 80)}`;
        const itemsText = (actionLines.length ? actionLines : lines).map((l, i) => `${i + 1}. ${l.replace(/^\d+\.\s*/, '')} — [Phân công đầu mối & kết quả thực tế].`).join('\n\n');
        docState.noiDung = `Thực hiện yêu cầu tại văn bản đến (số hiệu: [Nhập số hiệu văn bản đến], ngày [Nhập ngày]), ${unit} triển khai/báo cáo các nội dung sau:\n\n${itemsText}\n\n${dates.length ? `Thời hạn hoàn thành dự kiến: Trước ${dates[0]}.\n\n` : ''}${unit} trân trọng báo cáo / đề nghị các bộ phận nghiêm túc phối hợp thực hiện./.`;
        activeTab = 'editor';
        showToast('Đã tạo dự thảo phản hồi từ văn bản đến và mở Trình soạn thảo A4!', 'success');
        render();
      });
    };

    stage.querySelector('#inc-analyze')?.addEventListener('click', runAnalyze);
    stage.querySelector('#inc-copy-prompt')?.addEventListener('click', () => {
      const text = stage.querySelector('#inc-text').value.trim();
      const outType = DOC_TYPES.find((t) => t.id === stage.querySelector('#inc-out-type').value)?.name || 'Công văn';
      copyToClipboard(`Hãy đóng vai chuyên viên tham mưu tổng hợp. Bóc tách yêu cầu, thời hạn, đầu mối từ văn bản đến sau và soạn dự thảo ${outType} chuẩn Nghị định 30/2020/NĐ-CP (không bịa số hiệu hay số liệu):\n\n${text}`, 'Đã sao chép Prompt tham mưu văn bản đến!');
    });
  }

  function mountDocScorerModule(stage) {
    const evaluate = (doc) => {
      const checks = [
        { name: 'Thông tin Cơ quan ban hành & Số/Ký hiệu đã điền đầy đủ (không chứa [...] hoặc "...")', pass: !/\[|\.\.\./.test(`${doc.coQuanBanHanh} ${doc.soKyHieu} ${doc.diaDanh}`), weight: 20, fix: 'Thay toàn bộ ký hiệu [...] và dấu "..." ở phần tiêu đề bằng thông tin chính thức.' },
        { name: 'Trích yếu rõ ràng, cô đọng (10 – 160 ký tự)', pass: doc.trichYeu.trim().length >= 10 && doc.trichYeu.trim().length <= 160 && !doc.trichYeu.includes('['), weight: 15, fix: 'Viết trích yếu ngắn gọn, nêu trúng vấn đề cốt lõi, bỏ dấu ngoặc chờ điền.' },
        { name: 'Nội dung có bố cục rõ mục/đoạn (>= 80 ký tự)', pass: doc.noiDung.trim().length >= 80 && !doc.noiDung.includes('['), weight: 25, fix: 'Bổ sung đầy đủ nội dung thực tế và thay các chỗ trống [...].' },
        { name: 'Không có lỗi lặp khoảng trắng kép hoặc khoảng trắng trước dấu chấm/phẩy', pass: !/[ ]{2,}/.test(doc.noiDung) && !/\s+[.,;:]/.test(doc.noiDung), weight: 15, fix: 'Dùng nút "Tự động làm sạch khoảng trắng" bên dưới để chuẩn hóa tức thì.' },
        { name: 'Kết thúc văn bản đúng quy ước hành chính ("./.")', pass: doc.noiDung.trim().endsWith('./.'), weight: 10, fix: 'Thêm ký hiệu "./." ở cuối đoạn cuối cùng của phần nội dung.' },
        { name: 'Đầy đủ Nơi nhận và Chức vụ/Họ tên người ký', pass: doc.noiNhan.trim().length > 5 && !doc.hoTenKy.includes('['), weight: 15, fix: 'Điền chính xác nơi nhận, chức vụ và họ tên người ký.' }
      ];
      const score = checks.reduce((s, c) => s + (c.pass ? c.weight : 0), 0);
      return { score, checks };
    };

    const drawScorer = () => {
      const { score, checks } = evaluate(docState);
      const badgeClass = score >= 85 ? 'notice-success' : score >= 60 ? 'notice-warning' : 'notice-danger';
      stage.innerHTML = `
        <div class="card">
          <div class="flex justify-between items-center flex-wrap gap-2 mb-2">
            <h3 style="margin:0;color:var(--orange-700);">🏆 Đánh giá & Chấm điểm Văn bản đang soạn trong Trình A4</h3>
            <span class="badge ${score >= 85 ? 'badge-free' : 'badge-api'}" style="font-size:20px;padding:6px 16px;">Điểm thể thức & hoàn thiện: ${score} / 100</span>
          </div>
          <div class="${badgeClass} notice">
            <strong>Kết luận nhanh:</strong> ${score >= 85 ? 'Văn bản đạt chất lượng thể thức tốt, sẵn sàng rà soát cuối trước khi trình ký.' : 'Văn bản còn một số hạng mục chưa hoàn thiện (xem chi tiết từng tiêu chí bên dưới).'}
          </div>
          <div class="table-wrap mb-3">
            <table class="data-table">
              <thead><tr><th>Trạng thái</th><th>Tiêu chí kiểm tra chuẩn NĐ 30</th><th>Điểm</th><th>Gợi ý nâng cấp</th></tr></thead>
              <tbody>
                ${checks.map((c) => `
                  <tr>
                    <td>${c.pass ? '<span class="badge badge-free">✅ Đạt</span>' : '<span class="badge badge-api">⚠️ Cần sửa</span>'}</td>
                    <td><strong>${escapeHtml(c.name)}</strong></td>
                    <td>${c.pass ? c.weight : 0}/${c.weight}</td>
                    <td>${c.pass ? 'Đạt chuẩn' : escapeHtml(c.fix)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
          <div class="flex flex-wrap gap-2">
            <button type="button" class="btn btn-primary" id="sc-autofix">✨ Tự động làm sạch khoảng trắng & Chuẩn kết thúc "./."</button>
            <button type="button" class="btn btn-secondary" id="sc-goto-a4">📝 Quay lại Trình A4 để sửa tay</button>
            <button type="button" class="btn btn-gold" id="sc-prompt">📋 Sao chép Prompt nâng cấp văn phong AI</button>
          </div>
        </div>
      `;

      stage.querySelector('#sc-autofix')?.addEventListener('click', () => {
        let txt = docState.noiDung.replace(/[ \t]{2,}/g, ' ').replace(/\s+([.,;:])/g, '$1').trim();
        if (txt && !txt.endsWith('./.')) txt = txt.replace(/\.+$/, '') + './.';
        docState.noiDung = txt;
        showToast('Đã tự động chuẩn hóa khoảng trắng, dấu câu và kết thúc "./."!', 'success');
        drawScorer();
      });
      stage.querySelector('#sc-goto-a4')?.addEventListener('click', () => { activeTab = 'editor'; render(); });
      stage.querySelector('#sc-prompt')?.addEventListener('click', () => {
        copyToClipboard(`Hãy đánh giá, chỉ rõ điểm yếu diễn đạt và viết lại nâng cao văn phong hành chính công vụ cho văn bản sau (giữ nguyên số liệu, không bịa căn cứ):\n\nTrích yếu: ${docState.trichYeu}\nNội dung:\n${docState.noiDung}`, 'Đã sao chép Prompt đánh giá & hoàn thiện văn bản!');
      });
    };
    drawScorer();
  }

  function mountReportAggregatorModule(stage) {
    let sources = [
      { id: 1, unit: 'Tổ Toán – Tin', results: 'Hoàn thành 100% kế hoạch dạy học; tổ chức 02 chuyên đề ứng dụng AI soạn đề 7991.', metrics: '12/12 giáo viên tham gia (100%); 45 học liệu số mới.', issues: 'Đường truyền mạng phòng thực hành có lúc chưa ổn định.', proposals: 'Đề nghị nâng cấp băng thông Wi-Fi khu phòng bộ môn.' },
      { id: 2, unit: 'Tổ Ngữ văn – KHXH', results: 'Triển khai kho bài giảng điện tử và trò chơi ôn tập tương tác trên lớp.', metrics: '10/10 giáo viên tham gia (100%); 32 trò chơi HTML.', issues: 'Cần thêm tập huấn thiết kế video bài giảng ngắn.', proposals: 'Đề nghị nhà trường tổ chức 01 buổi chuyên đề thực hành video AI.' }
    ];

    const renderAgg = () => {
      stage.innerHTML = `
        <div class="grid-2" style="align-items:start;">
          <div class="card">
            <h3 style="color:var(--orange-700);">1. Thêm Báo cáo nguồn từ các Đơn vị / Tổ / Phòng (${sources.length})</h3>
            <form id="agg-add-form" class="card-soft mb-2">
              <div class="form-group"><label class="form-label">Tên đơn vị gửi báo cáo</label><input type="text" id="ag-unit" class="form-control" placeholder="VD: Trường Mầm non / Tiểu học / THCS / THPT / Phòng Hành chính" required /></div>
              <div class="form-group"><label class="form-label">Kết quả nổi bật</label><textarea id="ag-res" class="form-textarea" style="min-height:60px;" placeholder="Nêu tóm tắt kết quả thực hiện trọng tâm của đơn vị..." required></textarea></div>
              <div class="form-group"><label class="form-label">Số liệu báo cáo (giữ nguyên trích nguồn)</label><input type="text" id="ag-met" class="form-control" placeholder="VD: 15/15 CBGV (100%); 20 sản phẩm" /></div>
              <div class="grid-2">
                <div class="form-group"><label class="form-label">Khó khăn, tồn tại</label><input type="text" id="ag-iss" class="form-control" placeholder="Nêu ngắn gọn khó khăn thực tế (nếu có)..." /></div>
                <div class="form-group"><label class="form-label">Đề xuất, kiến nghị</label><input type="text" id="ag-pro" class="form-control" placeholder="Nêu kiến nghị cụ thể với cấp trên..." /></div>
              </div>
              <button type="submit" class="btn btn-primary btn-sm">➕ Thêm báo cáo nguồn</button>
            </form>

            ${sources.map((s) => `
              <div class="card-soft mb-1 flex justify-between items-start gap-2" style="padding:10px;">
                <div>
                  <strong style="color:var(--orange-700);">${escapeHtml(s.unit)}</strong>
                  <div style="font-size:15px;">• KQ: ${escapeHtml(s.results)}</div>
                  <div style="font-size:15px;" class="text-muted">• Số liệu: ${escapeHtml(s.metrics || 'Chưa nêu')}</div>
                </div>
                <button type="button" class="btn btn-danger btn-sm ag-del" data-id="${s.id}">✕</button>
              </div>
            `).join('')}
          </div>

          <div class="card">
            <h3 style="color:var(--orange-700);">2. Bản Tổng hợp Báo cáo có Nguồn Đối chiếu</h3>
            <div class="notice notice-info">Mọi kết quả, số liệu, khó khăn và kiến nghị đều tự động gắn nhãn <code>[Nguồn: Tên đơn vị]</code> để lãnh đạo kiểm tra đối chiếu tức thời, tuyệt đối không bịa số liệu.</div>
            <textarea id="ag-preview" class="form-textarea" style="min-height:320px;font-size:16px;"></textarea>
            <div class="flex flex-wrap gap-2 mt-2">
              <button type="button" class="btn btn-primary" id="ag-push-a4">📝 Đưa Báo cáo tổng hợp sang Trình A4</button>
              <button type="button" class="btn btn-gold" id="ag-export-word">📥 Xuất nhanh Word (.doc)</button>
            </div>
          </div>
        </div>
      `;

      const compiled = `I. TỔNG QUAN TÌNH HÌNH VÀ KẾT QUẢ ĐẠT ĐƯỢC (Tổng hợp từ ${sources.length} đơn vị)\n` +
        sources.map((s, i) => `${i + 1}. ${s.results} [Nguồn: ${s.unit}].`).join('\n') +
        `\n\nII. TỔNG HỢP SỐ LIỆU CHÍNH (ĐỐI CHIẾU THEO NGUỒN)\n` +
        sources.map((s) => `- ${s.unit}: ${s.metrics || '[Chưa cung cấp số liệu cụ thể]'} [Nguồn: ${s.unit}].`).join('\n') +
        `\n\nIII. KHÓ KHĂN, HẠN CHẾ\n` +
        sources.filter((s) => s.issues).map((s) => `- ${s.issues} [Nguồn: ${s.unit}].`).join('\n') +
        `\n\nIV. ĐỀ XUẤT, KIẾN NGHỊ\n` +
        sources.filter((s) => s.proposals).map((s) => `- ${s.proposals} [Nguồn: ${s.unit}].`).join('\n') +
        `\n\nTrên đây là Báo cáo tổng hợp từ ${sources.length} đơn vị, kính trình Lãnh đạo xem xét, chỉ đạo./.`;

      stage.querySelector('#ag-preview').value = compiled;

      stage.querySelector('#agg-add-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        sources.push({
          id: Date.now(),
          unit: stage.querySelector('#ag-unit').value.trim(),
          results: stage.querySelector('#ag-res').value.trim(),
          metrics: stage.querySelector('#ag-met').value.trim(),
          issues: stage.querySelector('#ag-iss').value.trim(),
          proposals: stage.querySelector('#ag-pro').value.trim()
        });
        renderAgg();
      });

      stage.querySelectorAll('.ag-del').forEach((b) => b.addEventListener('click', () => {
        sources = sources.filter((x) => String(x.id) !== b.dataset.id);
        renderAgg();
      }));

      stage.querySelector('#ag-push-a4')?.addEventListener('click', () => {
        docState = getDefaultDocFields('bao-cao');
        docState.trichYeu = `Tổng hợp kết quả thực hiện nhiệm vụ từ ${sources.length} đơn vị`;
        docState.noiDung = stage.querySelector('#ag-preview').value;
        activeTab = 'editor';
        showToast('Đã chuyển Báo cáo tổng hợp đa nguồn sang Trình soạn thảo A4!', 'success');
        render();
      });

      stage.querySelector('#ag-export-word')?.addEventListener('click', () => {
        const text = stage.querySelector('#ag-preview').value;
        const html = `<h3 style="text-align:center;">BÁO CÁO TỔNG HỢP ĐA ĐƠN VỊ</h3>` + text.split('\n').map((l) => `<p>${escapeHtml(l)}</p>`).join('');
        exportWordDoc('Bao-cao-tong-hop-da-nguon.doc', 'Báo cáo tổng hợp', html);
        store.recordDownload();
        showToast('Đã xuất Báo cáo tổng hợp ra tệp Word (.doc)!', 'success');
      });
    };
    renderAgg();
  }

  function mountExcelAssistantModule(stage) {
    let rows = [
      { id: 1, name: 'Tập huấn kỹ năng số & AI cho CBGV', unit: 'Lượt người', plan: 60, actual: 58, note: 'Đã hoàn thành đợt 1' },
      { id: 2, name: 'Xây dựng kho học liệu số dùng chung', unit: 'Học liệu', plan: 100, actual: 86, note: 'Đang cập nhật tiếp' },
      { id: 3, name: 'Số hóa hồ sơ chuyên môn & sổ chủ nhiệm', unit: 'Lớp học', plan: 24, actual: '', note: 'Chưa cập nhật số thực hiện' }
    ];

    const renderExcel = () => {
      const totalPlan = rows.reduce((s, r) => s + (Number(r.plan) || 0), 0);
      const totalActual = rows.reduce((s, r) => s + (Number(r.actual) || 0), 0);
      const missingCount = rows.filter((r) => r.actual === '' || r.plan === '').length;

      stage.innerHTML = `
        <div class="card">
          <div class="flex justify-between items-center flex-wrap gap-2 mb-2">
            <h3 style="margin:0;color:var(--orange-700);">📗 Trợ lý Lập bảng Excel & Rà soát Chỉ tiêu Số liệu</h3>
            <div class="flex flex-wrap gap-2">
              <button type="button" class="btn btn-gold btn-sm" id="ex-dl-csv">📥 Xuất Excel (.csv UTF-8)</button>
              <button type="button" class="btn btn-primary btn-sm" id="ex-to-a4">📝 Chèn bảng số liệu vào Phụ lục A4</button>
            </div>
          </div>

          <div class="notice ${missingCount ? 'notice-warning' : 'notice-success'}">
            ${missingCount ? `⚠️ Phát hiện <strong>${missingCount} dòng đang thiếu số liệu</strong> (đánh dấu đỏ bên dưới). Hệ thống không tự suy đoán số liệu thiếu.` : '✅ Toàn bộ chỉ tiêu đã có đủ số liệu Kế hoạch và Thực hiện.'}
          </div>

          <form id="ex-add-row" class="flex flex-wrap gap-2 mb-3">
            <input type="text" id="ex-name" class="form-control" style="flex:2;min-width:200px;" placeholder="Tên chỉ tiêu / Đơn vị..." required />
            <input type="text" id="ex-unit" class="form-control" style="width:120px;" placeholder="Đơn vị tính" value="Đơn vị" />
            <input type="number" id="ex-plan" class="form-control" style="width:120px;" placeholder="Kế hoạch" required />
            <input type="number" id="ex-act" class="form-control" style="width:120px;" placeholder="Thực hiện" />
            <button type="submit" class="btn btn-primary btn-sm">➕ Thêm dòng</button>
          </form>

          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th>STT</th><th>Chỉ tiêu / Đơn vị</th><th>ĐVT</th><th>Kế hoạch</th><th>Thực hiện</th><th>Tỷ lệ (%)</th><th>Ghi chú</th><th>Xóa</th></tr></thead>
              <tbody>
                ${rows.map((r, i) => {
                  const missing = r.actual === '' || r.plan === '';
                  const pct = !missing && Number(r.plan) > 0 ? ((Number(r.actual) / Number(r.plan)) * 100).toFixed(1) + '%' : '⚠️ Thiếu số liệu';
                  return `
                    <tr>
                      <td>${i + 1}</td>
                      <td><strong>${escapeHtml(r.name)}</strong></td>
                      <td>${escapeHtml(r.unit)}</td>
                      <td>${escapeHtml(r.plan)}</td>
                      <td><input type="number" class="form-control ex-edit-act" data-id="${r.id}" value="${escapeHtml(r.actual)}" style="width:100px;padding:4px 8px;" placeholder="Trống" /></td>
                      <td style="font-weight:700;color:${missing ? 'var(--danger)' : 'var(--success)'};">${pct}</td>
                      <td>${escapeHtml(r.note)}</td>
                      <td><button type="button" class="btn btn-danger btn-sm ex-del" data-id="${r.id}">✕</button></td>
                    </tr>
                  `;
                }).join('')}
                <tr style="background:var(--surface-alt);font-weight:700;">
                  <td colspan="3">TỔNG CỘNG CÁC CHỈ TIÊU ĐÃ NHẬP</td>
                  <td>${totalPlan}</td>
                  <td>${totalActual}</td>
                  <td>${totalPlan > 0 ? ((totalActual / totalPlan) * 100).toFixed(1) + '%' : '—'}</td>
                  <td colspan="2">${missingCount ? `Còn ${missingCount} ô thiếu` : 'Đủ dữ liệu'}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      `;

      stage.querySelector('#ex-add-row')?.addEventListener('submit', (e) => {
        e.preventDefault();
        rows.push({
          id: Date.now(),
          name: stage.querySelector('#ex-name').value.trim(),
          unit: stage.querySelector('#ex-unit').value.trim(),
          plan: Number(stage.querySelector('#ex-plan').value),
          actual: stage.querySelector('#ex-act').value === '' ? '' : Number(stage.querySelector('#ex-act').value),
          note: ''
        });
        renderExcel();
      });

      stage.querySelectorAll('.ex-edit-act').forEach((inp) => {
        inp.addEventListener('change', () => {
          const r = rows.find((x) => String(x.id) === inp.dataset.id);
          if (r) r.actual = inp.value === '' ? '' : Number(inp.value);
          renderExcel();
        });
      });

      stage.querySelectorAll('.ex-del').forEach((b) => b.addEventListener('click', () => {
        rows = rows.filter((x) => String(x.id) !== b.dataset.id);
        renderExcel();
      }));

      stage.querySelector('#ex-dl-csv')?.addEventListener('click', () => {
        exportCSV(
          'Bang-tong-hop-chi-tieu-EDU-AI-PRO.csv',
          ['STT', 'Chỉ tiêu / Đơn vị', 'ĐVT', 'Kế hoạch', 'Thực hiện', 'Tỷ lệ (%)', 'Ghi chú'],
          rows.map((r, i) => [i + 1, r.name, r.unit, r.plan, r.actual === '' ? 'Thiếu số liệu' : r.actual, r.actual !== '' && r.plan > 0 ? ((r.actual / r.plan) * 100).toFixed(1) + '%' : 'Thiếu', r.note])
        );
        store.recordDownload();
        showToast('Đã xuất bảng chỉ tiêu ra Excel (.csv UTF-8)!', 'success');
      });

      stage.querySelector('#ex-to-a4')?.addEventListener('click', () => {
        const lines = rows.map((r, i) => `${i + 1}. ${r.name} (${r.unit}): Kế hoạch ${r.plan} | Thực hiện: ${r.actual === '' ? '[Thiếu số liệu]' : r.actual}`).join('\n');
        docState.phuLuc = `BẢNG TỔNG HỢP CHỈ TIÊU SỐ LIỆU\n${lines}\nTổng kế hoạch: ${totalPlan} | Tổng thực hiện đã nhập: ${totalActual}.`;
        activeTab = 'editor';
        showToast('Đã chèn bảng chỉ tiêu vào phần Phụ lục của Trình soạn thảo A4!', 'success');
        render();
      });
    };
    renderExcel();
  }

  function mountTemplatesAndLegalModule(stage) {
    const saved = store.getState().savedDocTemplates || [];
    stage.innerHTML = `
      <div class="grid-2" style="align-items:start;">
        <div class="card">
          <h3 style="color:var(--orange-700);">🗂️ Kho Mẫu văn bản Cơ quan đã lưu (${saved.length})</h3>
          <p class="text-muted">Trong Trình soạn thảo A4, nhấn nút <strong>"💾 Lưu vào Kho mẫu cơ quan"</strong> để tái sử dụng nhanh biểu mẫu chuẩn của đơn vị bạn.</p>
          ${saved.length ? saved.map((t) => `
            <div class="card-soft mb-2 flex justify-between items-center gap-2">
              <div>
                <strong>${escapeHtml(t.name)}</strong>
                <div class="text-muted" style="font-size:14.5px;">Lưu ngày: ${escapeHtml(t.savedAt)}</div>
              </div>
              <div class="flex gap-1">
                <button type="button" class="btn btn-primary btn-sm load-tpl" data-id="${escapeHtml(t.id)}">Mở vào A4</button>
                <button type="button" class="btn btn-danger btn-sm del-tpl" data-id="${escapeHtml(t.id)}">✕</button>
              </div>
            </div>
          `).join('') : '<div class="notice notice-info">Chưa có mẫu riêng nào được lưu. Hãy thiết lập tên cơ quan & mẫu chuẩn trong Trình A4 rồi nhấn Lưu.</div>'}
        </div>

        <div class="card">
          <h3 style="color:var(--orange-700);">⚖️ Khung Rà soát Hồ sơ Chuyên ngành & Kết nối Trợ lý Văn phòng AI</h3>
          <div class="notice notice-warning">
            Đối với hồ sơ pháp lý chuyên sâu (Dân sự, Tố tụng hình sự, chuyển đổi PDF/Scan chuyên dụng), cần kiểm tra dữ liệu bắt buộc theo đúng quy định pháp luật hiện hành và xác minh bởi cán bộ có thẩm quyền.
          </div>
          <ul style="padding-left:20px;line-height:1.7;">
            <li>Kiểm tra thông tin chủ thể / vai trò các bên tham gia.</li>
            <li>Kiểm tra thẩm quyền giải quyết, thời hiệu và tài liệu chứng cứ kèm theo.</li>
            <li>Đối chiếu căn cứ điều luật còn hiệu lực trên <code>vbpl.vn</code>.</li>
          </ul>
          <div class="flex flex-wrap gap-2 mt-2">
            <a href="#tro-ly-van-phong-ai?sec=legal-case" class="btn btn-primary">⚖️ Mở Công cụ Hồ sơ Pháp lý nội bộ</a>
            <a href="https://vbpl.vn/" target="_blank" rel="noopener noreferrer" class="btn btn-secondary">⚖️ Tra cứu CSDL Quốc gia VBPL</a>
          </div>
        </div>
      </div>
    `;

    stage.querySelectorAll('.load-tpl').forEach((b) => {
      b.addEventListener('click', () => {
        const found = saved.find((x) => x.id === b.dataset.id);
        if (!found) return;
        docState = { ...found.fields };
        activeTab = 'editor';
        showToast(`Đã nạp mẫu "${found.name}" vào Trình soạn thảo A4!`, 'success');
        render();
      });
    });

    stage.querySelectorAll('.del-tpl').forEach((b) => {
      b.addEventListener('click', () => {
        store.update((s) => { s.savedDocTemplates = (s.savedDocTemplates || []).filter((x) => x.id !== b.dataset.id); });
        mountTemplatesAndLegalModule(stage);
      });
    });
  }

  /* ==================== D. 22 TRỢ LÝ HÀNH CHÍNH ==================== */
  function mountAssistantsTab(el) {
    el.innerHTML = `
      <div class="grid-3">
        ${ADMIN_ASSISTANTS.map((a) => `
          <article class="card card-hover">
            <div class="flex justify-between items-center mb-1">
              <span style="font-size:32px;">${a.icon}</span>
              <span class="badge badge-browser">⚡ Mở vào Trình A4</span>
            </div>
            <h3 style="margin:6px 0;">${escapeHtml(a.name)}</h3>
            <p style="font-size:16.5px;color:var(--text-secondary);">${escapeHtml(a.desc)}</p>
            <button type="button" class="btn btn-primary btn-sm mt-2 open-adm-asst" data-doc="${a.docType}" data-name="${escapeHtml(a.name)}">📝 Mở khung soạn thảo</button>
          </article>
        `).join('')}
      </div>
    `;

    el.querySelectorAll('.open-adm-asst').forEach((b) => {
      b.addEventListener('click', () => {
        const found = ADMIN_ASSISTANTS.find((a) => a.name === b.dataset.name);
        if (found?.tabTarget === 'workflow') {
          activeTab = 'workflow';
          if (found.id === 'adm-chamdiem') activeSubWorkflow = 'scorer';
          else if (found.id === 'adm-tonghopbc') activeSubWorkflow = 'aggregator';
          else if (found.id === 'adm-excel') activeSubWorkflow = 'excel';
          else if (found.id === 'adm-phaply') activeSubWorkflow = 'templates';
          else activeSubWorkflow = 'incoming';
          showToast(`Đã mở công cụ "${b.dataset.name}"!`, 'success');
          render();
          return;
        }
        docState = getDefaultDocFields(b.dataset.doc);
        activeTab = 'editor';
        showToast(`Đã nạp mẫu cho "${b.dataset.name}" vào Trình soạn thảo A4!`, 'success');
        render();
      });
    });
  }

  /* ==================== E. THƯ KÝ CUỘC HỌP ==================== */
  function mountMeetingTab(el) {
    let tasks = [
      { id: 1, task: 'Hoàn thiện báo cáo tổng kết tháng', owner: 'Tổ Văn phòng', deadline: '2026-12-10', done: false },
      { id: 2, task: 'Cập nhật lịch công tác tuần lên website', owner: 'Bộ phận CNTT', deadline: '2026-12-05', done: true }
    ];
    let recognition = null;

    function renderMeeting() {
      el.innerHTML = `
        <div class="notice notice-warning">
          🔒 <strong>Thông báo quyền riêng tư cuộc họp:</strong> Trước khi ghi âm hoặc chuyển giọng nói thành văn bản, cần thông báo và được sự đồng ý của các thành viên tham dự. Dữ liệu chỉ xử lý trực tiếp trên trình duyệt của bạn.
        </div>

        <div class="grid-2" style="align-items:start;">
          <div class="card">
            <h3 style="color:var(--orange-700);">1. Thông tin & Ghi chép cuộc họp</h3>
            <div class="form-group">
              <label class="form-label">Tên cuộc họp</label>
              <input type="text" id="mt-title" class="form-control" value="Họp giao ban chuyên môn và kế hoạch chuyển đổi số" />
            </div>
            <div class="grid-2">
              <div class="form-group"><label class="form-label">Thời gian & Địa điểm</label><input type="text" id="mt-when" class="form-control" value="08h00 ngày 02/12/2026 – Phòng họp Hội đồng" /></div>
              <div class="form-group"><label class="form-label">Thành phần tham dự</label><input type="text" id="mt-who" class="form-control" value="Ban Giám hiệu, Tổ trưởng chuyên môn, Thư ký" /></div>
            </div>
            <div class="form-group">
              <label class="form-label">Chương trình & Ghi chú nội dung</label>
              <textarea id="mt-notes" class="form-textarea" style="min-height:150px;">1. Đánh giá kết quả thực hiện nhiệm vụ tuần qua.
2. Thống nhất triển khai kho học liệu số dùng chung.
3. Phân công nhiệm vụ chuẩn bị kiểm tra định kỳ theo Công văn 7991.</textarea>
            </div>
            <div class="flex flex-wrap gap-2">
              <button type="button" class="btn btn-secondary btn-sm" id="mt-speech">🎙️ Chuyển giọng nói tiếng Việt (Trình duyệt)</button>
              <button type="button" class="btn btn-primary btn-sm" id="mt-to-a4">📄 Tạo Biên bản đưa sang Trình A4</button>
            </div>
          </div>

          <div class="card">
            <h3 style="color:var(--orange-700);">2. Phân công nhiệm vụ & Theo dõi thời hạn</h3>
            <form id="mt-add-task" class="card-soft mb-2">
              <div class="form-group"><label class="form-label">Nhiệm vụ được giao</label><input type="text" id="tk-name" class="form-control" placeholder="Nhập đầu việc cụ thể..." required /></div>
              <div class="grid-2">
                <div class="form-group"><label class="form-label">Người / Bộ phận phụ trách</label><input type="text" id="tk-owner" class="form-control" required /></div>
                <div class="form-group"><label class="form-label">Thời hạn hoàn thành</label><input type="date" id="tk-due" class="form-control" required /></div>
              </div>
              <button type="submit" class="btn btn-primary btn-sm">➕ Giao nhiệm vụ</button>
            </form>

            <div class="table-wrap">
              <table class="data-table">
                <thead><tr><th>Xong</th><th>Nhiệm vụ</th><th>Phụ trách</th><th>Hạn</th><th>Xóa</th></tr></thead>
                <tbody>
                  ${tasks.map((t) => `
                    <tr>
                      <td><input type="checkbox" class="tk-chk" data-id="${t.id}" ${t.done ? 'checked' : ''} /></td>
                      <td style="${t.done ? 'text-decoration:line-through;opacity:0.65;' : ''}">${escapeHtml(t.task)}</td>
                      <td>${escapeHtml(t.owner)}</td>
                      <td>${escapeHtml(t.deadline)}</td>
                      <td><button type="button" class="btn btn-danger btn-sm tk-del" data-id="${t.id}">✕</button></td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      `;

      el.querySelector('#mt-add-task')?.addEventListener('submit', (e) => {
        e.preventDefault();
        tasks.push({
          id: Date.now(),
          task: el.querySelector('#tk-name').value.trim(),
          owner: el.querySelector('#tk-owner').value.trim(),
          deadline: el.querySelector('#tk-due').value,
          done: false
        });
        renderMeeting();
      });

      el.querySelectorAll('.tk-chk').forEach((c) => c.addEventListener('change', () => {
        const t = tasks.find((x) => String(x.id) === c.dataset.id);
        if (t) t.done = c.checked;
        renderMeeting();
      }));

      el.querySelectorAll('.tk-del').forEach((b) => b.addEventListener('click', () => {
        tasks = tasks.filter((x) => String(x.id) !== b.dataset.id);
        renderMeeting();
      }));

      el.querySelector('#mt-speech')?.addEventListener('click', () => {
        const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SR) {
          showToast('Trình duyệt hiện tại chưa hỗ trợ Web Speech API. Hãy dùng Chrome/Edge hoặc nhập ghi chú trực tiếp.', 'warning');
          return;
        }
        if (recognition) {
          recognition.stop();
          recognition = null;
          showToast('Đã dừng nhận diện giọng nói.', 'info');
          return;
        }
        recognition = new SR();
        recognition.lang = 'vi-VN';
        recognition.continuous = true;
        recognition.onresult = (ev) => {
          const text = ev.results[ev.results.length - 1][0].transcript;
          const notesEl = el.querySelector('#mt-notes');
          if (notesEl) notesEl.value += (notesEl.value ? '\n' : '') + '- ' + text;
        };
        recognition.onerror = () => showToast('Không thể khởi động micro (vui lòng kiểm tra quyền truy cập).', 'warning');
        recognition.start();
        showToast('🎙️ Đang lắng nghe tiếng Việt... Nhấn lại nút để dừng.', 'info');
      });

      el.querySelector('#mt-to-a4')?.addEventListener('click', () => {
        const title = el.querySelector('#mt-title').value.trim();
        const when = el.querySelector('#mt-when').value.trim();
        const who = el.querySelector('#mt-who').value.trim();
        const notes = el.querySelector('#mt-notes').value.trim();
        const taskLines = tasks.map((t, i) => `${i + 1}. ${t.task} — Phụ trách: ${t.owner} — Thời hạn: ${t.deadline} (${t.done ? 'Đã xong' : 'Đang thực hiện'})`).join('\n');

        docState = getDefaultDocFields('bien-ban');
        docState.trichYeu = title;
        docState.noiDung = `1. Thời gian, địa điểm: ${when}\n2. Thành phần tham dự: ${who}\n3. Nội dung thảo luận:\n${notes}\n\n4. Kết luận & Phân công nhiệm vụ:\n${taskLines || '[Chưa có nhiệm vụ được giao]'}\n\nBiên bản kết thúc và được thông qua trước toàn thể cuộc họp./.`;
        activeTab = 'editor';
        showToast('Đã tổng hợp Biên bản cuộc họp sang Trình soạn thảo A4!', 'success');
        render();
      });
    }
    renderMeeting();
  }

  /* ==================== F. KHO VĂN BẢN PHÁP LUẬT CHÍNH THỨC ==================== */
  function mountLegalTab(el) {
    let field = 'Tất cả';
    let q = '';
    const fields = ['Tất cả', 'Giáo dục', 'Hành chính', 'Tài chính', 'Thi đua, khen thưởng', 'Viên chức', 'Chế độ chính sách'];

    el.innerHTML = `
      <div class="notice notice-info">
        ⚖️ <strong>Nguyên tắc xác minh pháp lý:</strong> AI MASTER 360 liên kết trực tiếp đến các Cổng thông tin văn bản pháp luật chính thức của Nhà nước (Chính phủ, Bộ Tư pháp, Bộ GD&ĐT, Bộ Nội vụ, Bộ Tài chính). Hệ thống <strong>không tạo dữ liệu pháp luật giả</strong> và không thay thế ý kiến tư vấn pháp lý chuyên môn.
      </div>

      <div class="filter-bar">
        <div class="search-input-wrap">
          <input type="search" id="lg-q" class="form-control" value="" placeholder="Tìm theo số hiệu, từ khóa, cơ quan ban hành hoặc tên miền (VD: NĐ 30, moet, vbpl)..." />
        </div>
        <select id="lg-field" class="form-select" style="width:230px;">
          ${fields.map((f) => `<option>${f}</option>`).join('')}
        </select>
      </div>

      <div id="lg-list" class="grid-2"></div>
    `;

    function renderLegalList() {
      const list = LEGAL_PORTALS.filter((it) => {
        const okField = field === 'Tất cả' || it.field === field;
        const okQ = !q || `${it.code} ${it.title} ${it.issuer} ${it.field} ${it.sourceUrl}`.toLowerCase().includes(q.toLowerCase());
        return okField && okQ;
      });

      const listEl = el.querySelector('#lg-list');
      listEl.innerHTML = list.length ? list.map((it) => `
        <article class="card card-hover">
          <div class="flex justify-between items-center mb-1">
            <span class="badge badge-featured">${escapeHtml(it.field)}</span>
            <small class="text-muted">${escapeHtml(it.issuer)} · ${escapeHtml(it.date)}</small>
          </div>
          <h3 style="color:var(--orange-700);margin:6px 0;">${escapeHtml(it.code)}</h3>
          <p style="font-weight:700;margin-bottom:6px;">${escapeHtml(it.title)}</p>
          <p class="text-muted" style="font-size:16px;">${escapeHtml(it.note)}</p>
          <div class="flex gap-2 mt-2">
            <a href="${escapeHtml(it.sourceUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">🔗 Mở cổng tra cứu chính thức</a>
            <button type="button" class="btn btn-secondary btn-sm lg-fav" data-id="${it.id}">❤️ Lưu yêu thích</button>
          </div>
        </article>
      `).join('') : `<div class="notice notice-warning" style="grid-column:1/-1;">Không tìm thấy cổng văn bản khớp với "${escapeHtml(q)}".</div>`;

      listEl.querySelectorAll('.lg-fav').forEach((b) => {
        b.addEventListener('click', () => {
          const it = LEGAL_PORTALS.find((x) => x.id === b.dataset.id);
          if (it) {
            store.toggleFavorite({ id: it.id, name: it.code, category: 'Văn bản pháp luật', route: '#hanh-chinh?tab=legal', icon: '⚖️' });
            showToast(`Đã cập nhật "${it.code}" trong mục Yêu thích.`, 'success');
          }
        });
      });
    }

    el.querySelector('#lg-q')?.addEventListener('input', (e) => { q = e.target.value; renderLegalList(); });
    el.querySelector('#lg-field')?.addEventListener('change', (e) => { field = e.target.value; renderLegalList(); });
    renderLegalList();
  }

  render();
}
