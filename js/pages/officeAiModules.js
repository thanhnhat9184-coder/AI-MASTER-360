/**
 * AI MASTER 360 - Native Office AI Modules (Modules 6 to 10 + 5-Step Guide)
 * 100% self-contained inside AI MASTER 360 — zero external third-party site redirects.
 */
import { store } from '../store.js';
import { escapeHtml, showToast } from '../utils/ui.js';
import { exportWordDoc, exportCSV } from '../utils/export.js';
import { iconSvg } from '../utils/icons.js';

const SYSTEM_TEMPLATES = [
  { id: 'sys-1', name: 'Công văn đề nghị phối hợp công tác (Chuẩn NĐ 30)', system: 'Hành chính', type: 'Công văn', sector: 'Giáo dục / Cơ quan nhà nước', year: '2026', note: 'Dùng để trao đổi, đề nghị phối hợp giữa các đơn vị.', body: 'Thực hiện nhiệm vụ công tác năm [Năm], [Đơn vị] trân trọng đề nghị [Đơn vị phối hợp] quan tâm hỗ trợ các nội dung sau:\n1. [Nội dung phối hợp 1]\n2. [Nội dung phối hợp 2]\nRất mong nhận được sự phối hợp chặt chẽ của Quý cơ quan./.' },
  { id: 'sys-2', name: 'Kế hoạch triển khai nhiệm vụ trọng tâm', system: 'Hành chính', type: 'Kế hoạch', sector: 'Đa ngành', year: '2026', note: 'Gồm 3 phần chuẩn: Mục đích yêu cầu, Nội dung & Tiến độ, Tổ chức thực hiện.', body: 'I. MỤC ĐÍCH, YÊU CẦU\n1. Mục đích: [Nhập mục đích]\n2. Yêu cầu: [Nhập yêu cầu]\nII. NỘI DUNG VÀ TIẾN ĐỘ THỰC HIỆN\n- Giai đoạn 1: [Nội dung – Thời gian]\n- Giai đoạn 2: [Nội dung – Thời gian]\nIII. TỔ CHỨC THỰC HIỆN\nGiao các bộ phận liên quan nghiêm túc triển khai./.' },
  { id: 'sys-3', name: 'Báo cáo sơ kết / tổng kết công tác', system: 'Hành chính', type: 'Báo cáo', sector: 'Nhà trường / Phòng ban', year: '2026', note: 'Cấu trúc chuẩn 3 phần: Kết quả, Hạn chế & Nguyên nhân, Phương hướng & Kiến nghị.', body: 'I. KẾT QUẢ ĐẠT ĐƯỢC\n1. Công tác chỉ đạo: [Nhập thực tế]\n2. Số liệu kết quả: [Nhập số liệu đã đối chiếu]\nII. HẠN CHẾ, TỒN TẠI VÀ NGUYÊN NHÂN\n- [Nêu rõ hạn chế]\nIII. PHƯƠNG HƯỚNG VÀ KIẾN NGHỊ\n- [Nêu nhiệm vụ trọng tâm và kiến nghị]./.' },
  { id: 'sys-4', name: 'Tờ trình đề nghị phê duyệt kế hoạch / kinh phí', system: 'Hành chính', type: 'Tờ trình', sector: 'Hành chính – Tài chính', year: '2026', note: 'Dùng trình Lãnh đạo xem xét, phê duyệt chủ trương hoặc phương án.', body: 'Kính trình [Cấp có thẩm quyền] xem xét, phê duyệt nội dung sau:\n1. Sự cần thiết: [Lý do đề xuất]\n2. Nội dung đề nghị phê duyệt: [Phương án chi tiết]\n3. Nguồn lực & Thời gian thực hiện: [Ghi rõ]\nKính trình Lãnh đạo xem xét, quyết định./.' },
  { id: 'sys-5', name: 'Biên bản họp Hội đồng / Giao ban chuyên môn', system: 'Đảng / Đoàn / Hành chính', type: 'Biên bản', sector: 'Đa ngành', year: '2026', note: 'Ghi nhận thời gian, thành phần, ý kiến thảo luận, kết luận và chữ ký Chủ tọa – Thư ký.', body: '1. Thời gian, địa điểm: [Ghi rõ]\n2. Thành phần tham dự: Chủ tọa [Họ tên], Thư ký [Họ tên], Thành viên [Số lượng]\n3. Nội dung thảo luận: [Tóm tắt ý kiến]\n4. Kết luận & Phân công nhiệm vụ: [Đầu việc – Người phụ trách – Thời hạn]./.' }
];

/* ==================== 6. KHO MẪU VĂN BẢN (ĐƠN VỊ & HỆ THỐNG) ==================== */
export function mountTemplatesLibraryModule(stage, onUseTemplate) {
  let subTab = 'account';
  let q = '';
  let sysFilter = 'Tất cả';

  function draw() {
    const accountTpls = store.getState().savedDocTemplates || [];
    const list = (subTab === 'account' ? accountTpls : SYSTEM_TEMPLATES).filter((t) => {
      const okSys = sysFilter === 'Tất cả' || (t.system || 'Hành chính') === sysFilter;
      const okQ = !q || `${t.name} ${t.type || ''} ${t.sector || ''} ${t.note || ''}`.toLowerCase().includes(q.toLowerCase());
      return okSys && okQ;
    });

    stage.innerHTML = `
      <div class="card mb-3">
        <div class="flex justify-between items-center flex-wrap gap-2 mb-2">
          <h2 style="margin:0;color:var(--orange-700);">${iconSvg('folder', 22)} 6. Kho Mẫu văn bản (Mẫu đơn vị & Mẫu chuẩn hệ thống)</h2>
          <div class="flex gap-2">
            <button type="button" class="btn ${subTab === 'account' ? 'btn-primary' : 'btn-secondary'} btn-sm tpl-tab" data-t="account">Mẫu đơn vị của bạn (${accountTpls.length})</button>
            <button type="button" class="btn ${subTab === 'system' ? 'btn-primary' : 'btn-secondary'} btn-sm tpl-tab" data-t="system">Mẫu chuẩn hệ thống (${SYSTEM_TEMPLATES.length})</button>
          </div>
        </div>

        <form id="tpl-upload-form" class="card-soft mb-3">
          <h4 style="color:var(--orange-700);margin-bottom:8px;">Thêm mẫu văn bản riêng của cơ quan (Lưu cục bộ, gắn thẻ phân loại)</h4>
          <div class="grid-3">
            <div class="form-group"><label class="form-label">Tên mẫu văn bản</label><input type="text" id="tp-name" class="form-control" placeholder="VD: Mẫu Kế hoạch năm học 2026–2027" required /></div>
            <div class="form-group"><label class="form-label">Hệ văn bản</label><select id="tp-sys" class="form-select"><option>Hành chính</option><option>Đảng</option><option>Đoàn – Hội</option><option>Giáo dục</option></select></div>
            <div class="form-group"><label class="form-label">Loại văn bản</label><input type="text" id="tp-type" class="form-control" value="Công văn" /></div>
          </div>
          <div class="grid-3">
            <div class="form-group"><label class="form-label">Ngành / Cơ quan</label><input type="text" id="tp-sector" class="form-control" placeholder="VD: Trường Mầm non / Tiểu học / THCS / THPT / UBND xã, phường" /></div>
            <div class="form-group"><label class="form-label">Năm mẫu</label><input type="text" id="tp-year" class="form-control" value="2026" /></div>
            <div class="form-group"><label class="form-label">Tải tệp mẫu (.txt, .md, .html)</label><input type="file" id="tp-file" class="form-control" accept=".txt,.md,.html" /></div>
          </div>
          <div class="form-group"><label class="form-label">Nội dung mẫu / Cấu trúc chuẩn</label><textarea id="tp-body" class="form-textarea" style="min-height:85px;" placeholder="Dán cấu trúc hoặc nội dung mẫu văn bản của đơn vị..." required></textarea></div>
          <button type="submit" class="btn btn-primary btn-sm">Lưu vào Kho mẫu đơn vị</button>
        </form>

        <div class="filter-bar">
          <div class="search-input-wrap"><input type="search" id="tp-search" class="form-control" value="${escapeHtml(q)}" placeholder="Tìm kiếm mẫu theo tên, loại văn bản, ngành..." /></div>
          <select id="tp-sys-flt" class="form-select" style="width:180px;">
            ${['Tất cả', 'Hành chính', 'Đảng', 'Đoàn – Hội', 'Giáo dục'].map((s) => `<option ${sysFilter === s ? 'selected' : ''}>${s}</option>`).join('')}
          </select>
        </div>

        ${list.length ? `
          <div class="grid-2">
            ${list.map((t) => `
              <article class="card-soft" style="display:flex;flex-direction:column;justify-content:space-between;">
                <div>
                  <div class="flex justify-between items-center flex-wrap gap-1 mb-1">
                    <span class="badge badge-featured">${escapeHtml(t.system || 'Hành chính')} · ${escapeHtml(t.type || 'Mẫu')}</span>
                    <small class="text-muted">Năm ${escapeHtml(t.year || '2026')}</small>
                  </div>
                  <h4 style="color:var(--orange-700);margin:4px 0;">${escapeHtml(t.name)}</h4>
                  <p class="text-muted" style="font-size:15.5px;">${escapeHtml(t.note || t.sector || 'Mẫu lưu từ Trình soạn thảo')}</p>
                </div>
                <div class="flex flex-wrap gap-2 mt-2">
                  <button type="button" class="btn btn-primary btn-sm use-tpl-btn" data-id="${escapeHtml(t.id)}" data-mode="style">Áp dụng sang Tham mưu</button>
                  ${subTab === 'account' ? `<button type="button" class="btn btn-danger btn-sm rm-tpl-btn" data-id="${escapeHtml(t.id)}">Xóa</button>` : ''}
                </div>
              </article>
            `).join('')}
          </div>
        ` : `<div class="notice notice-info">Chưa có mẫu nào trong nhóm này. Hãy tải lên hoặc lưu mẫu từ công cụ Tham mưu / Trình A4.</div>`}
      </div>
    `;

    stage.querySelectorAll('.tpl-tab').forEach((b) => b.addEventListener('click', () => { subTab = b.dataset.t; draw(); }));
    stage.querySelector('#tp-search')?.addEventListener('input', (e) => { q = e.target.value; draw(); });
    stage.querySelector('#tp-sys-flt')?.addEventListener('change', (e) => { sysFilter = e.target.value; draw(); });
    stage.querySelector('#tp-file')?.addEventListener('change', (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      const r = new FileReader();
      r.onload = () => { stage.querySelector('#tp-body').value = String(r.result || '').slice(0, 6000); };
      r.readAsText(f);
    });

    stage.querySelector('#tpl-upload-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      store.update((s) => {
        if (!s.savedDocTemplates) s.savedDocTemplates = [];
        s.savedDocTemplates.unshift({
          id: 'tpl-' + Date.now(),
          name: stage.querySelector('#tp-name').value.trim(),
          system: stage.querySelector('#tp-sys').value,
          type: stage.querySelector('#tp-type').value.trim(),
          sector: stage.querySelector('#tp-sector').value.trim(),
          year: stage.querySelector('#tp-year').value.trim(),
          body: stage.querySelector('#tp-body').value.trim(),
          savedAt: new Date().toLocaleDateString('vi-VN')
        });
      });
      subTab = 'account';
      showToast('Đã lưu mẫu mới vào Kho mẫu đơn vị!', 'success');
      draw();
    });

    stage.querySelectorAll('.use-tpl-btn').forEach((b) => {
      b.addEventListener('click', () => {
        const all = [...(store.getState().savedDocTemplates || []), ...SYSTEM_TEMPLATES];
        const found = all.find((x) => x.id === b.dataset.id);
        if (found && onUseTemplate) onUseTemplate(found);
      });
    });

    stage.querySelectorAll('.rm-tpl-btn').forEach((b) => {
      b.addEventListener('click', () => {
        store.update((s) => { s.savedDocTemplates = (s.savedDocTemplates || []).filter((x) => x.id !== b.dataset.id); });
        draw();
      });
    });
  }
  draw();
}

/* ==================== 7. TỔNG HỢP BÁO CÁO ĐA ĐƠN VỊ ==================== */
export function mountMultiReportModule(stage) {
  let units = [
    { id: 1, name: 'Tổ Toán – Tin', result: 'Hoàn thành 100% chương trình tuần; tổ chức 02 chuyên đề AI soạn đề CV 7991.', metrics: '12/12 GV (100%), 45 học liệu số.', issue: 'Đường truyền mạng phòng máy có lúc chậm.', proposal: 'Nâng cấp thiết bị phát Wi-Fi khu bộ môn.' },
    { id: 2, name: 'Tổ Ngữ văn – KHXH', result: 'Triển khai trò chơi tương tác và kho bài giảng 16:9 dùng chung.', metrics: '10/10 GV (100%), 32 trò chơi HTML.', issue: 'Thiếu hướng dẫn dựng video bài giảng ngắn.', proposal: 'Tổ chức 01 buổi tập huấn chuyên đề video AI.' }
  ];

  function draw() {
    const text = `BÁO CÁO TỔNG HỢP KẾT QUẢ THỰC HIỆN NHIỆM VỤ (${units.length} ĐƠN VỊ)\n\nI. KẾT QUẢ ĐẠT ĐƯỢC\n` +
      units.map((u, i) => `${i + 1}. ${u.result} [Nguồn: ${u.name}].`).join('\n') +
      `\n\nII. TỔNG HỢP SỐ LIỆU ĐỐI CHIẾU\n` +
      units.map((u) => `- ${u.name}: ${u.metrics || '[Chưa cung cấp số liệu]'} [Nguồn: ${u.name}].`).join('\n') +
      `\n\nIII. KHÓ KHĂN, TỒN TẠI\n` +
      units.map((u) => `- ${u.issue || 'Không phát sinh'} [Nguồn: ${u.name}].`).join('\n') +
      `\n\nIV. ĐỀ XUẤT, KIẾN NGHỊ\n` +
      units.map((u) => `- ${u.proposal || 'Không có'} [Nguồn: ${u.name}].`).join('\n') +
      `\n\nTrên đây là Báo cáo tổng hợp từ ${units.length} đơn vị, kính trình Lãnh đạo xem xét./.`;

    stage.innerHTML = `
      <div class="card">
        <h2 style="color:var(--orange-700);">${iconSvg('layers', 22)} 7. Tổng hợp Báo cáo đa đơn vị (Cấp Tổ / Phòng / Tỉnh có nguồn đối chiếu)</h2>
        <div class="grid-2" style="align-items:start;">
          <div>
            <form id="mr-form" class="card-soft mb-2">
              <div class="form-group"><label class="form-label">Tên đơn vị gửi báo cáo</label><input type="text" id="mr-u" class="form-control" required /></div>
              <div class="form-group"><label class="form-label">Kết quả nổi bật</label><textarea id="mr-r" class="form-textarea" style="min-height:60px;" required></textarea></div>
              <div class="form-group"><label class="form-label">Số liệu nguồn</label><input type="text" id="mr-m" class="form-control" placeholder="VD: 15/15 CBGV; 20 sản phẩm" /></div>
              <div class="grid-2">
                <div class="form-group"><label class="form-label">Khó khăn</label><input type="text" id="mr-i" class="form-control" /></div>
                <div class="form-group"><label class="form-label">Kiến nghị</label><input type="text" id="mr-p" class="form-control" /></div>
              </div>
              <button type="submit" class="btn btn-primary btn-sm">Thêm đơn vị báo cáo</button>
            </form>
            ${units.map((u) => `
              <div class="card-soft mb-1 flex justify-between items-center gap-2" style="padding:10px;">
                <div><strong>${escapeHtml(u.name)}</strong><div class="text-muted" style="font-size:15px;">${escapeHtml(u.metrics)}</div></div>
                <button type="button" class="btn btn-danger btn-sm mr-del" data-id="${u.id}">Xóa</button>
              </div>
            `).join('')}
          </div>
          <div>
            <label class="form-label">Bản Tổng hợp tự động gắn nhãn [Nguồn: Tên đơn vị]</label>
            <textarea id="mr-out" class="form-textarea mb-2" style="min-height:310px;">${escapeHtml(text)}</textarea>
            <button type="button" class="btn btn-gold btn-sm" id="mr-word">${iconSvg('download', 15)} Xuất Báo cáo tổng hợp Word (.doc)</button>
          </div>
        </div>
      </div>
    `;

    stage.querySelector('#mr-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      units.push({ id: Date.now(), name: stage.querySelector('#mr-u').value.trim(), result: stage.querySelector('#mr-r').value.trim(), metrics: stage.querySelector('#mr-m').value.trim(), issue: stage.querySelector('#mr-i').value.trim(), proposal: stage.querySelector('#mr-p').value.trim() });
      draw();
    });
    stage.querySelectorAll('.mr-del').forEach((b) => b.addEventListener('click', () => { units = units.filter((x) => String(x.id) !== b.dataset.id); draw(); }));
    stage.querySelector('#mr-word')?.addEventListener('click', () => {
      const html = `<h3 style="text-align:center;">BÁO CÁO TỔNG HỢP ĐA ĐƠN VỊ</h3>` + stage.querySelector('#mr-out').value.split('\n').map((l) => `<p>${escapeHtml(l)}</p>`).join('');
      exportWordDoc('Bao-cao-tong-hop-da-don-vi.doc', 'Báo cáo tổng hợp', html);
      store.recordDownload();
      showToast('Đã xuất Báo cáo tổng hợp Word (.doc)!', 'success');
    });
  }
  draw();
}

/* ==================== 8. TRỢ LÝ EXCEL CHỈ TIÊU THEO CÔNG VĂN ==================== */
export function mountExcelIndicatorModule(stage) {
  let rows = [
    { id: 1, item: 'Tập huấn kỹ năng số & AI cho CBGV', unit: 'Lượt', plan: 60, actual: 58, note: 'Đạt tiến độ đợt 1' },
    { id: 2, item: 'Xây dựng kho học liệu số chuẩn GDPT 2018', unit: 'Học liệu', plan: 100, actual: 92, note: 'Đang hoàn thiện' },
    { id: 3, item: 'Số hóa hồ sơ văn thư & sổ chủ nhiệm', unit: 'Lớp', plan: 24, actual: '', note: 'Thiếu số liệu cập nhật' }
  ];

  function draw() {
    const tPlan = rows.reduce((s, r) => s + (Number(r.plan) || 0), 0);
    const tAct = rows.reduce((s, r) => s + (Number(r.actual) || 0), 0);
    const missing = rows.filter((r) => r.actual === '' || r.plan === '').length;

    stage.innerHTML = `
      <div class="card">
        <div class="flex justify-between items-center flex-wrap gap-2 mb-2">
          <h2 style="margin:0;color:var(--orange-700);">${iconSvg('fileText', 22)} 8. Trợ lý Excel chỉ tiêu (Lập biểu theo công văn & Kiểm tra ô thiếu)</h2>
          <button type="button" class="btn btn-gold btn-sm" id="exi-csv">${iconSvg('download', 15)} Xuất Excel (.csv UTF-8)</button>
        </div>
        <div class="notice ${missing ? 'notice-warning' : 'notice-success'}">
          ${missing ? `Phát hiện <strong>${missing} dòng đang thiếu số liệu</strong>. Hệ thống giữ nguyên ô trống để cán bộ điền thực tế, không tự đoán số.` : 'Tất cả chỉ tiêu đã có đủ số liệu Kế hoạch và Thực hiện.'}
        </div>
        <form id="exi-add" class="flex flex-wrap gap-2 mb-3">
          <input type="text" id="exi-item" class="form-control" style="flex:2;min-width:180px;" placeholder="Tên chỉ tiêu theo công văn..." required />
          <input type="text" id="exi-unit" class="form-control" style="width:110px;" value="Đơn vị" />
          <input type="number" id="exi-plan" class="form-control" style="width:110px;" placeholder="Kế hoạch" required />
          <input type="number" id="exi-act" class="form-control" style="width:110px;" placeholder="Thực hiện" />
          <button type="submit" class="btn btn-primary btn-sm">Thêm dòng</button>
        </form>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>STT</th><th>Chỉ tiêu</th><th>ĐVT</th><th>Kế hoạch</th><th>Thực hiện</th><th>Tỷ lệ (%)</th><th>Xóa</th></tr></thead>
            <tbody>
              ${rows.map((r, i) => `
                <tr>
                  <td>${i + 1}</td>
                  <td><strong>${escapeHtml(r.item)}</strong></td>
                  <td>${escapeHtml(r.unit)}</td>
                  <td>${r.plan}</td>
                  <td><input type="number" class="form-control exi-edit" data-id="${r.id}" value="${escapeHtml(r.actual)}" style="width:95px;padding:4px 8px;" placeholder="Trống" /></td>
                  <td style="font-weight:700;color:${r.actual === '' ? 'var(--danger)' : 'var(--success)'};">${r.actual === '' ? 'Thiếu số liệu' : ((r.actual / r.plan) * 100).toFixed(1) + '%'}</td>
                  <td><button type="button" class="btn btn-danger btn-sm exi-del" data-id="${r.id}">Xóa</button></td>
                </tr>
              `).join('')}
              <tr style="background:var(--surface-alt);font-weight:700;"><td colspan="3">TỔNG CỘNG</td><td>${tPlan}</td><td>${tAct}</td><td colspan="2">${tPlan ? ((tAct / tPlan) * 100).toFixed(1) + '%' : '—'}</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    `;

    stage.querySelector('#exi-add')?.addEventListener('submit', (e) => {
      e.preventDefault();
      rows.push({ id: Date.now(), item: stage.querySelector('#exi-item').value.trim(), unit: stage.querySelector('#exi-unit').value.trim(), plan: Number(stage.querySelector('#exi-plan').value), actual: stage.querySelector('#exi-act').value === '' ? '' : Number(stage.querySelector('#exi-act').value), note: '' });
      draw();
    });
    stage.querySelectorAll('.exi-edit').forEach((inp) => inp.addEventListener('change', () => { const r = rows.find((x) => String(x.id) === inp.dataset.id); if (r) r.actual = inp.value === '' ? '' : Number(inp.value); draw(); }));
    stage.querySelectorAll('.exi-del').forEach((b) => b.addEventListener('click', () => { rows = rows.filter((x) => String(x.id) !== b.dataset.id); draw(); }));
    stage.querySelector('#exi-csv')?.addEventListener('click', () => {
      exportCSV('Bieu-chi-tieu-theo-cong-van.csv', ['STT', 'Chỉ tiêu', 'ĐVT', 'Kế hoạch', 'Thực hiện', 'Tỷ lệ'], rows.map((r, i) => [i + 1, r.item, r.unit, r.plan, r.actual === '' ? 'Thiếu số liệu' : r.actual, r.actual === '' ? 'Thiếu' : ((r.actual / r.plan) * 100).toFixed(1) + '%']));
      store.recordDownload();
      showToast('Đã xuất biểu Excel (.csv UTF-8)!', 'success');
    });
  }
  draw();
}

/* ==================== 9. HỒ SƠ PHÁP LÝ DÂN SỰ & TỐ TỤNG (ĐỎ / VÀNG / XANH) ==================== */
export function mountLegalCaseModule(stage) {
  let mode = 'civil';
  let checkResult = null;

  function draw() {
    stage.innerHTML = `
      <div class="card">
        <div class="flex justify-between items-center flex-wrap gap-2 mb-2">
          <h2 style="margin:0;color:var(--orange-700);">${iconSvg('shield', 22)} 9. Kiểm tra Hồ sơ Pháp lý Dân sự & Hồ sơ Tố tụng</h2>
          <div class="flex gap-2">
            <button type="button" class="btn ${mode === 'civil' ? 'btn-primary' : 'btn-secondary'} btn-sm lc-mode" data-m="civil">Hồ sơ Dân sự</button>
            <button type="button" class="btn ${mode === 'criminal' ? 'btn-primary' : 'btn-secondary'} btn-sm lc-mode" data-m="criminal">Hồ sơ Tố tụng theo lô</button>
          </div>
        </div>
        <div class="notice notice-warning">
          <strong>Nguyên tắc pháp lý an toàn:</strong> Công cụ chỉ kiểm tra tính đầy đủ của các trường dữ liệu bắt buộc theo trạng thái <strong>Đỏ (Thiếu bắt buộc) / Vàng (Cần đối chiếu) / Xanh (Đạt)</strong> và dựng khung dự thảo Word. Hệ thống không tự suy đoán tình tiết, không thay thế tư vấn pháp lý hay thẩm quyền xác minh của cán bộ chuyên môn.
        </div>

        <form id="lc-form">
          <div class="grid-2">
            <div class="form-group">
              <label class="form-label">${mode === 'civil' ? 'Loại vụ việc dân sự' : 'Nhóm thủ tục tố tụng'}</label>
              <select id="lc-type" class="form-select">
                ${mode === 'civil'
                  ? '<option>Hợp đồng tặng cho / chuyển nhượng tài sản</option><option>Đơn đề nghị xác nhận / giải quyết dân sự</option><option>Biên bản thỏa thuận dân sự</option><option>Hợp đồng thuê / mượn tài sản</option>'
                  : '<option>Bộ dự thảo tiếp nhận & xác minh nguồn tin</option><option>Danh mục thủ tục, vai trò & thời hạn theo dõi</option><option>Biên bản ghi lời khai / làm việc chuẩn khung</option>'}
              </select>
            </div>
            <div class="form-group"><label class="form-label">Mã / Tên hồ sơ nội bộ</label><input type="text" id="lc-code" class="form-control" placeholder="VD: HS-2026-01 (Để trống nếu chưa cấp số)" /></div>
          </div>

          <div class="grid-2">
            <div class="form-group"><label class="form-label">Chủ thể / Bên A / Các bên tham gia (Bắt buộc)</label><textarea id="lc-parties" class="form-textarea" style="min-height:80px;" placeholder="Ghi rõ họ tên, số CCCD, địa chỉ, vai trò của từng bên..."></textarea></div>
            <div class="form-group"><label class="form-label">${mode === 'civil' ? 'Thông tin tài sản / Nội dung giao dịch (Bắt buộc)' : 'Tóm tắt vụ việc, thủ tục & thời hạn (Bắt buộc)'}</label><textarea id="lc-subject" class="form-textarea" style="min-height:80px;" placeholder="Chỉ điền thông tin đã có giấy tờ đối chiếu, để trống phần chưa rõ..."></textarea></div>
          </div>

          <div class="form-group"><label class="form-label">Giấy tờ chứng minh / Căn cứ pháp lý đã kiểm tra</label><input type="text" id="lc-docs" class="form-control" placeholder="VD: CCCD bản chính, Giấy chứng nhận quyền sử dụng đất số..." /></div>

          <div class="flex flex-wrap gap-2">
            <button type="submit" class="btn btn-primary">Kiểm tra hồ sơ (Đỏ / Vàng / Xanh)</button>
            <button type="button" class="btn btn-gold" id="lc-export-word">${iconSvg('download', 15)} Tải Bộ dự thảo & Bảng kiểm Word</button>
          </div>
        </form>

        <div id="lc-check-out" class="mt-3">${checkResult || ''}</div>
      </div>
    `;

    stage.querySelectorAll('.lc-mode').forEach((b) => b.addEventListener('click', () => { mode = b.dataset.m; checkResult = null; draw(); }));

    const runCheck = () => {
      const parties = stage.querySelector('#lc-parties').value.trim();
      const subject = stage.querySelector('#lc-subject').value.trim();
      const docs = stage.querySelector('#lc-docs').value.trim();
      const code = stage.querySelector('#lc-code').value.trim();
      const rows = [
        { level: parties.length >= 10 ? 'green' : 'red', label: 'Thông tin chủ thể / vai trò các bên tham gia', msg: parties.length >= 10 ? 'Đủ thông tin cơ bản (cần đối chiếu CCCD bản gốc).' : 'THIẾU BẮT BUỘC: Chưa nhập đầy đủ họ tên, vai trò, giấy tờ định danh.' },
        { level: subject.length >= 15 ? 'green' : 'red', label: mode === 'civil' ? 'Thông tin đối tượng / nội dung giao dịch' : 'Nội dung vụ việc, thủ tục & mốc thời hạn', msg: subject.length >= 15 ? 'Đã ghi nhận nội dung chính.' : 'THIẾU BẮT BUỘC: Chưa mô tả rõ nội dung hoặc đối tượng hồ sơ.' },
        { level: docs ? 'green' : 'yellow', label: 'Danh mục giấy tờ chứng minh & căn cứ pháp lý', msg: docs ? 'Đã kê khai giấy tờ kèm theo (cần kiểm tra hiệu lực pháp luật trên vbpl.vn).' : 'CẢNH BÁO VÀNG: Chưa liệt kê giấy tờ chứng minh / căn cứ kèm theo.' },
        { level: code ? 'green' : 'yellow', label: 'Số hồ sơ lưu trữ nội bộ', msg: code ? `Mã hồ sơ: ${code}` : 'CẢNH BÁO VÀNG: Chưa ghi mã/số hồ sơ quản lý.' }
      ];
      const hasRed = rows.some((r) => r.level === 'red');
      const badge = (lv) => lv === 'red' ? '<span class="badge" style="background:var(--danger-bg);color:var(--danger);border:1px solid currentColor;">ĐỎ · Thiếu bắt buộc</span>' : lv === 'yellow' ? '<span class="badge badge-api">VÀNG · Cần rà soát</span>' : '<span class="badge badge-free">XANH · Đạt</span>';

      checkResult = `
        <div class="notice ${hasRed ? 'notice-danger' : 'notice-success'}">
          <strong>${hasRed ? 'Chưa đủ dữ liệu bắt buộc (còn mục ĐỎ cần bổ sung trước khi hoàn thiện hồ sơ).' : 'Các trường dữ liệu bắt buộc cơ bản đạt trạng thái XANH — sẵn sàng xuất khung dự thảo để cán bộ thẩm định.'}</strong>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>Mức kiểm tra</th><th>Hạng mục hồ sơ</th><th>Nhận xét chi tiết</th></tr></thead>
            <tbody>${rows.map((r) => `<tr><td>${badge(r.level)}</td><td><strong>${escapeHtml(r.label)}</strong></td><td>${escapeHtml(r.msg)}</td></tr>`).join('')}</tbody>
          </table>
        </div>
      `;
      stage.querySelector('#lc-check-out').innerHTML = checkResult;
      return !hasRed;
    };

    stage.querySelector('#lc-form')?.addEventListener('submit', (e) => { e.preventDefault(); runCheck(); });
    stage.querySelector('#lc-export-word')?.addEventListener('click', () => {
      const ok = runCheck();
      if (!ok) { showToast('Còn mục ĐỎ thiếu dữ liệu bắt buộc. Hãy điền đầy đủ trước khi xuất bộ dự thảo.', 'warning'); return; }
      const title = stage.querySelector('#lc-type').value;
      const html = `
        <h3 style="text-align:center;">BỘ KHUNG DỰ THẢO HỒ SƠ – ${escapeHtml(title.toUpperCase())}</h3>
        <p><strong>Mã hồ sơ:</strong> ${escapeHtml(stage.querySelector('#lc-code').value || '[Chờ cấp số]')}</p>
        <h4>I. THÔNG TIN CÁC BÊN / VAI TRÒ THAM GIA</h4><p>${escapeHtml(stage.querySelector('#lc-parties').value)}</p>
        <h4>II. NỘI DUNG CHÍNH / THỦ TỤC</h4><p>${escapeHtml(stage.querySelector('#lc-subject').value)}</p>
        <h4>III. GIẤY TỜ CHỨNG MINH & CĂN CỨ KÈM THEO</h4><p>${escapeHtml(stage.querySelector('#lc-docs').value || '[Bổ sung danh mục giấy tờ đối chiếu]')}</p>
        <p><em>Lưu ý: Đây là khung dự thảo chuẩn hóa dữ liệu từ AI MASTER 360, cần cán bộ có thẩm quyền rà soát, đối chiếu quy định pháp luật hiện hành trước khi sử dụng.</em></p>
      `;
      exportWordDoc('Bo-du-thao-ho-so-phap-ly.doc', title, html);
      store.recordDownload();
      showToast('Đã xuất Bộ dự thảo & Bảng kiểm hồ sơ Word (.doc)!', 'success');
    });
  }
  draw();
}

/* ==================== 10. TRỢ LÝ CUỘC HỌP (MỐC THỜI GIAN & BIÊN BẢN) ==================== */
export function mountMeetingAiModule(stage) {
  let startTime = Date.now();
  let meetingTitle = 'Họp giao ban chuyên môn tuần – BGH & Tổ trưởng CM';
  let logText = '[00:00] Chủ tọa tuyên bố lý do và thông qua chương trình làm việc.\n[00:15] Báo cáo tiến độ hoàn thiện đề kiểm tra theo Công văn 7991.';
  let decisions = ['Thống nhất áp dụng hệ sinh thái AI MASTER 360 cho toàn đơn vị từ học kỳ II.'];
  let tasks = [{ id: 1, task: 'Ban hành kế hoạch triển khai chi tiết', owner: 'Tổ Văn phòng', deadline: '2026-12-12' }];
  let rec = null;

  function elapsedTag() {
    const sec = Math.floor((Date.now() - startTime) / 1000);
    return `[${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}]`;
  }

  function draw() {
    stage.innerHTML = `
      <div class="card">
        <h2 style="color:var(--orange-700);">${iconSvg('mic', 22)} 10. Trợ lý Cuộc họp (Mốc thời gian, Quyết định, Giao việc & Biên bản)</h2>
        <div class="notice notice-warning">Cần thông báo và xin phép thành viên cuộc họp trước khi bật micro chuyển giọng nói tiếng Việt. Mọi nội dung chỉ xử lý trực tiếp trên trình duyệt.</div>
        <div class="grid-2" style="align-items:start;">
          <div>
            <div class="form-group"><label class="form-label">Tên cuộc họp & Thành phần</label><input type="text" id="ma-title" class="form-control" value="${escapeHtml(meetingTitle)}" /></div>
            <div class="form-group">
              <label class="form-label">Bản chép nội dung có mốc thời gian</label>
              <textarea id="ma-log" class="form-textarea" style="min-height:170px;">${escapeHtml(logText)}</textarea>
            </div>
            <div class="flex flex-wrap gap-2">
              <button type="button" class="btn btn-secondary btn-sm" id="ma-stamp">Chèn mốc thời gian</button>
              <button type="button" class="btn btn-secondary btn-sm" id="ma-speech">${iconSvg('mic', 15)} Ghi giọng nói tiếng Việt</button>
              <button type="button" class="btn btn-gold btn-sm" id="ma-word">${iconSvg('download', 15)} Xuất Biên bản Word (.doc)</button>
            </div>
          </div>

          <div>
            <div class="card-soft mb-2">
              <h4 style="color:var(--orange-700);">Quyết định đã chốt (${decisions.length})</h4>
              <ul style="padding-left:18px;margin:6px 0;">${decisions.map((d) => `<li>${escapeHtml(d)}</li>`).join('')}</ul>
              <div class="flex gap-1"><input type="text" id="ma-dec-in" class="form-control" placeholder="Thêm quyết định kết luận..." /><button type="button" class="btn btn-primary btn-sm" id="ma-dec-add">Thêm</button></div>
            </div>
            <div class="card-soft">
              <h4 style="color:var(--orange-700);">Nhiệm vụ phân công (${tasks.length})</h4>
              <ul style="padding-left:18px;margin:6px 0;">${tasks.map((t) => `<li><strong>${escapeHtml(t.task)}</strong> — ${escapeHtml(t.owner)} (Hạn: ${escapeHtml(t.deadline)})</li>`).join('')}</ul>
              <div class="grid-3 gap-1">
                <input type="text" id="ma-tk" class="form-control" placeholder="Đầu việc" />
                <input type="text" id="ma-ow" class="form-control" placeholder="Phụ trách" />
                <input type="date" id="ma-dl" class="form-control" />
              </div>
              <button type="button" class="btn btn-primary btn-sm mt-1" id="ma-tk-add">Giao nhiệm vụ</button>
            </div>
          </div>
        </div>
      </div>
    `;

    stage.querySelector('#ma-title')?.addEventListener('input', (e) => { meetingTitle = e.target.value; });
    stage.querySelector('#ma-log')?.addEventListener('input', (e) => { logText = e.target.value; });
    stage.querySelector('#ma-stamp')?.addEventListener('click', () => {
      const ta = stage.querySelector('#ma-log');
      logText = `${ta.value}\n${elapsedTag()} `;
      ta.value = logText;
      ta.focus();
    });
    stage.querySelector('#ma-dec-add')?.addEventListener('click', () => {
      const v = stage.querySelector('#ma-dec-in').value.trim();
      if (v) { decisions.push(`${elapsedTag()} ${v}`); draw(); }
    });
    stage.querySelector('#ma-tk-add')?.addEventListener('click', () => {
      const t = stage.querySelector('#ma-tk').value.trim();
      if (t) { tasks.push({ id: Date.now(), task: t, owner: stage.querySelector('#ma-ow').value.trim() || 'Chưa phân công', deadline: stage.querySelector('#ma-dl').value || 'Theo kế hoạch' }); draw(); }
    });
    stage.querySelector('#ma-speech')?.addEventListener('click', () => {
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SR) { showToast('Trình duyệt chưa hỗ trợ Web Speech API (dùng Chrome/Edge).', 'warning'); return; }
      if (rec) { rec.stop(); rec = null; showToast('Đã dừng ghi giọng nói.', 'info'); return; }
      rec = new SR(); rec.lang = 'vi-VN'; rec.continuous = true;
      rec.onresult = (ev) => {
        const txt = ev.results[ev.results.length - 1][0].transcript;
        logText += `\n${elapsedTag()} ${txt}`;
        const ta = stage.querySelector('#ma-log');
        if (ta) ta.value = logText;
      };
      rec.start();
      showToast('Đang lắng nghe tiếng Việt... Nhấn lại nút để dừng.', 'info');
    });
    stage.querySelector('#ma-word')?.addEventListener('click', () => {
      const title = stage.querySelector('#ma-title').value;
      const log = stage.querySelector('#ma-log').value;
      const html = `
        <h3 style="text-align:center;">BIÊN BẢN CUỘC HỌP (CÓ MỐC THỜI GIAN ĐỐI CHIẾU)</h3>
        <p><strong>Cuộc họp:</strong> ${escapeHtml(title)}</p>
        <h4>I. DIỄN BIẾN & Ý KIẾN THẢO LUẬN</h4>${log.split('\n').map((l) => `<p>${escapeHtml(l)}</p>`).join('')}
        <h4>II. CÁC QUYẾT ĐỊNH ĐÃ THỐNG NHẤT</h4><ul>${decisions.map((d) => `<li>${escapeHtml(d)}</li>`).join('')}</ul>
        <h4>III. PHÂN CÔNG NHIỆM VỤ & THỜI HẠN</h4><ul>${tasks.map((t) => `<li><strong>${escapeHtml(t.task)}</strong> – Phụ trách: ${escapeHtml(t.owner)} – Hạn: ${escapeHtml(t.deadline)}</li>`).join('')}</ul>
      `;
      exportWordDoc('Bien-ban-cuoc-hop-moc-gio.doc', title, html);
      store.recordDownload();
      showToast('Đã xuất Biên bản cuộc họp Word (.doc)!', 'success');
    });
  }
  draw();
}

/* ==================== 11. HƯỚNG DẪN SỬ DỤNG 5 BƯỚC ==================== */
export function mountOffice5StepGuide(stage) {
  const steps = [
    { num: '01', title: 'Xác định đúng việc cần làm', desc: 'Tạo dự thảo mới từ ý chỉ đạo, chấm điểm rà soát văn bản cũ, gộp nhiều bảng số liệu Excel/CSV, dựng văn bản từ ảnh chụp hay kiểm tra hồ sơ pháp lý.' },
    { num: '02', title: 'Chọn đúng công cụ trong 10 phân hệ', desc: 'Sử dụng thanh điều hướng bên trái hoặc bảng điều khiển Tổng quan để mở đúng nghiệp vụ.' },
    { num: '03', title: 'Cung cấp dữ liệu nguồn chính xác', desc: 'Nhập rõ mục đích, đơn vị, mốc thời gian, số liệu thực tế và tải lên tài liệu tham chiếu (hoặc chọn mẫu từ Kho mẫu đơn vị).' },
    { num: '04', title: 'Kiểm tra kết quả trước khi dùng', desc: 'Luôn đối chiếu tên riêng, số liệu, căn cứ pháp lý (trên vbpl.vn), thời hạn, phân công, thẩm quyền ký và nơi nhận.' },
    { num: '05', title: 'Tải xuống Word / Excel & Lưu Kho mẫu', desc: 'Xuất tệp Word (.doc) chuẩn font Times New Roman hoặc Excel (.csv UTF-8), lưu lại mẫu hay dùng vào Kho mẫu cơ quan để tái sử dụng.' }
  ];
  stage.innerHTML = `
    <div class="card">
      <h2 style="color:var(--orange-700);">${iconSvg('info', 22)} Quy trình 5 bước sử dụng Trợ lý Văn phòng AI hiệu quả</h2>
      <div class="grid-2 mt-2">
        ${steps.map((s) => `
          <div class="card-soft">
            <span class="badge badge-featured mb-1">Bước ${s.num}</span>
            <h3 style="color:var(--orange-700);margin:6px 0;">${escapeHtml(s.title)}</h3>
            <p style="margin:0;color:var(--text-secondary);">${escapeHtml(s.desc)}</p>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}
