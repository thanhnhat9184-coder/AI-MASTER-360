/**
 * AI MASTER 360 - CHUYÊN TRANG ĐỘC LẬP: QUẢN TRỊ NHÀ TRƯỜNG SỐ
 * Dành cho Ban Giám hiệu, Tổ trưởng chuyên môn, Văn thư và Hội đồng tự đánh giá.
 * Dữ liệu lưu cục bộ bảo mật, xuất Excel (.csv UTF-8) và Word (.doc).
 */
import { store } from '../store.js';
import { escapeHtml, showToast } from '../utils/ui.js';
import { exportWordDoc, exportCSV } from '../utils/export.js';
import { exportPlainDocx } from '../utils/docx.js';
import { renderDomainAppSection, bindDomainAppSection } from '../components/domainAppHub.js';

export function renderSchoolAdminPage(container, params = {}) {
  let activeSec = params.sec || 'schedule';

  const navItems = [
    { id: 'schedule', icon: '📅', label: '1. Kế hoạch & Lịch công tác tuần' },
    { id: 'tasks', icon: '📌', label: '2. Quản lý Công việc & Tổ CM' },
    { id: 'dispatch', icon: '📨', label: '3. Sổ Văn thư (Đi – Đến)' },
    { id: 'quality', icon: '📊', label: '4. Kiểm định Chất lượng' },
    { id: 'observation', icon: '👩‍🏫', label: '5. Quản lý Chuyên môn & Dự giờ' },
    { id: 'staff', icon: '👥', label: '6. Quản lý Nhân sự (CBGVNV)' },
    { id: 'awards', icon: '🏅', label: '7. Thi đua, Khen thưởng' },
    { id: 'facilities', icon: '🏗️', label: '8. Quản lý Cơ sở vật chất' }
  ];

  function render() {
    const sa = store.getState().schoolAdmin;
    const doneTasks = (sa.tasks || []).filter((t) => t.status === 'Hoàn thành').length;
    const doneQuality = (sa.qualityItems || []).filter((q) => q.done).length;
    const qualityPct = sa.qualityItems?.length ? Math.round((doneQuality / sa.qualityItems.length) * 100) : 0;

    container.innerHTML = `
      <div class="container">
        <section class="page-banner">
          <div>
            <div class="hero-pill" style="margin-bottom:8px;">🏫 Dành cho Ban Giám hiệu · Tổ trưởng chuyên môn · Văn thư</div>
            <h1>QUẢN TRỊ NHÀ TRƯỜNG SỐ – ĐIỀU HÀNH HIỆU QUẢ</h1>
            <p style="font-size:20px;font-weight:700;color:#FEF3C7;">Khoa học trong điều hành – Minh bạch trong quản lý – Hiệu quả trong chuyển đổi số.</p>
          </div>
          <div class="flex flex-wrap gap-2">
            <a href="#tro-ly-van-phong-ai" class="btn btn-gold btn-sm">💼 Mở Trợ lý Văn phòng AI</a>
            <a href="#hanh-chinh?tab=editor&doc=ke-hoach" class="btn btn-secondary btn-sm">📝 Soạn Kế hoạch A4 NĐ 30</a>
          </div>
        </section>

        ${renderDomainAppSection({
          category: 'Quản trị nhà trường',
          title: 'Kho Link App & Ứng dụng ngoài — Quản trị Nhà trường',
          subtitle: 'Hệ thống phần mềm, bảng tính điều hành Ban Giám hiệu, kiểm định chất lượng và sổ văn thư liên kết.'
        })}

        <div class="grid-4 mb-3">
          <div class="card-soft text-center"><div style="font-size:28px;font-weight:700;color:var(--orange-700);">${(sa.weeklySchedule || []).length}</div><div>Ngày lịch công tác tuần</div></div>
          <div class="card-soft text-center"><div style="font-size:28px;font-weight:700;color:var(--info);">${doneTasks}/${(sa.tasks || []).length}</div><div>Nhiệm vụ hoàn thành</div></div>
          <div class="card-soft text-center"><div style="font-size:28px;font-weight:700;color:var(--warning);">${(sa.dispatchLog || []).length}</div><div>Văn bản trong sổ đi – đến</div></div>
          <div class="card-soft text-center"><div style="font-size:28px;font-weight:700;color:var(--success);">${qualityPct}%</div><div>Tiến độ minh chứng kiểm định</div></div>
        </div>

        <div class="hub-layout">
          <aside class="hub-sidebar" aria-label="Điều hướng Quản trị Nhà trường">
            <div class="hub-sidebar-title">🏫 Quản trị Nhà trường</div>
            <div class="hub-nav-list">
              ${navItems.map((n) => `
                <button type="button" class="hub-nav-btn ${activeSec === n.id ? 'active' : ''}" data-ssec="${n.id}">
                  <span>${n.icon}</span> <span>${escapeHtml(n.label)}</span>
                </button>
              `).join('')}
            </div>
            <hr style="border:none;border-top:1.5px dashed var(--border-subtle);margin:14px 0;" />
            <div style="display:flex;flex-direction:column;gap:8px;">
              <a href="#giao-duc-so?tab=homeroom" class="btn btn-secondary btn-sm">📋 Sổ Giáo viên chủ nhiệm</a>
              <a href="#hanh-chinh?tab=meeting" class="btn btn-secondary btn-sm">🎙️ Thư ký Cuộc họp BGH</a>
            </div>
          </aside>

          <section id="school-admin-stage"></section>
        </div>
      </div>
    `;

    bindDomainAppSection(container, { category: 'Quản trị nhà trường', onChanged: render });

    container.querySelectorAll('[data-ssec]').forEach((b) => {
      b.addEventListener('click', () => { activeSec = b.dataset.ssec; render(); });
    });

    const stage = container.querySelector('#school-admin-stage');
    if (activeSec === 'schedule') mountScheduleSec(stage);
    else if (activeSec === 'tasks') mountTasksSec(stage);
    else if (activeSec === 'dispatch') mountDispatchSec(stage);
    else if (activeSec === 'quality') mountQualitySec(stage);
    else if (activeSec === 'observation') mountObservationSec(stage);
    else if (activeSec === 'staff') mountStaffSec(stage);
    else if (activeSec === 'awards') mountAwardsSec(stage);
    else mountFacilitiesSec(stage);
  }

  /* ---- 1. LỊCH CÔNG TÁC TUẦN BGH ---- */
  function mountScheduleSec(stage) {
    const sa = store.getState().schoolAdmin;
    stage.innerHTML = `
      <div class="card">
        <div class="flex justify-between items-center flex-wrap gap-2 mb-2">
          <h2 style="margin:0;color:var(--orange-700);">📅 1. Lịch Công tác tuần của Nhà trường</h2>
          <div class="flex flex-wrap gap-2">
            <button type="button" class="btn btn-gold btn-sm" id="sa-sch-word">📥 Xuất Lịch tuần Word (.doc)</button>
            <button type="button" class="btn btn-secondary btn-sm" onclick="window.print()">🖨️ In Lịch tuần</button>
          </div>
        </div>

        <div class="grid-2 mb-2">
          <div class="form-group"><label class="form-label">Tên trường học / Đơn vị</label><input type="text" id="sa-school-name" class="form-control" value="${escapeHtml(sa.schoolName)}" /></div>
          <div class="form-group"><label class="form-label">Tuần công tác</label><input type="text" id="sa-week-lbl" class="form-control" value="${escapeHtml(sa.weekLabel)}" /></div>
        </div>

        <div class="table-wrap mb-3">
          <table class="data-table">
            <thead><tr><th>Thứ</th><th>Nội dung Buổi Sáng</th><th>Nội dung Buổi Chiều</th><th>Chủ trì / Phụ trách</th></tr></thead>
            <tbody>
              ${(sa.weeklySchedule || []).map((row) => `
                <tr>
                  <td><strong>${escapeHtml(row.day)}</strong></td>
                  <td contenteditable="true" class="sch-edit" data-id="${row.id}" data-field="morning">${escapeHtml(row.morning)}</td>
                  <td contenteditable="true" class="sch-edit" data-id="${row.id}" data-field="afternoon">${escapeHtml(row.afternoon)}</td>
                  <td contenteditable="true" class="sch-edit" data-id="${row.id}" data-field="lead">${escapeHtml(row.lead)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
        <button type="button" class="btn btn-primary btn-sm" id="sa-sch-save">💾 Lưu Lịch công tác tuần</button>
      </div>
    `;

    stage.querySelector('#sa-sch-save')?.addEventListener('click', () => {
      store.update((s) => {
        s.schoolAdmin.schoolName = stage.querySelector('#sa-school-name').value.trim();
        s.schoolAdmin.weekLabel = stage.querySelector('#sa-week-lbl').value.trim();
        stage.querySelectorAll('.sch-edit').forEach((cell) => {
          const r = s.schoolAdmin.weeklySchedule.find((x) => x.id === cell.dataset.id);
          if (r) r[cell.dataset.field] = cell.textContent.trim();
        });
      });
      showToast('Đã lưu Lịch công tác tuần vào dữ liệu cục bộ!', 'success');
    });

    stage.querySelector('#sa-sch-word')?.addEventListener('click', () => {
      const cur = store.getState().schoolAdmin;
      const html = `
        <h3 style="text-align:center;">${escapeHtml(cur.schoolName)}</h3>
        <h3 style="text-align:center;">LỊCH CÔNG TÁC TUẦN – ${escapeHtml(cur.weekLabel)}</h3>
        <table border="1" cellpadding="8" style="width:100%;border-collapse:collapse;">
          <tr><th>Thứ</th><th>Buổi Sáng</th><th>Buổi Chiều</th><th>Chủ trì</th></tr>
          ${cur.weeklySchedule.map((r) => `<tr><td><strong>${escapeHtml(r.day)}</strong></td><td>${escapeHtml(r.morning)}</td><td>${escapeHtml(r.afternoon)}</td><td>${escapeHtml(r.lead)}</td></tr>`).join('')}
        </table>
      `;
      exportWordDoc('Lich-cong-tac-tuan-nha-truong.doc', 'Lịch công tác tuần', html);
      store.recordDownload();
      showToast('Đã xuất Lịch công tác tuần ra Word!', 'success');
    });
  }

  /* ---- 2. PHÂN CÔNG NHIỆM VỤ TỔ CHUYÊN MÔN ---- */
  function mountTasksSec(stage) {
    const tasks = store.getState().schoolAdmin.tasks || [];
    stage.innerHTML = `
      <div class="card">
        <div class="flex justify-between items-center flex-wrap gap-2 mb-2">
          <h2 style="margin:0;color:var(--orange-700);">📌 2. Điều hành & Phân công Nhiệm vụ Tổ Chuyên môn</h2>
          <button type="button" class="btn btn-gold btn-sm" id="sa-tk-csv">📥 Xuất Excel (.csv)</button>
        </div>

        <form id="sa-tk-form" class="card-soft mb-3">
          <div class="grid-2">
            <div class="form-group"><label class="form-label">Tên nhiệm vụ</label><input type="text" id="st-title" class="form-control" required /></div>
            <div class="form-group"><label class="form-label">Tổ / Bộ phận phụ trách</label><input type="text" id="st-dept" class="form-control" placeholder="VD: Tổ Mẫu giáo / Tổ Khối 1–5 / Tổ KHTN / Văn phòng" required /></div>
            <div class="form-group"><label class="form-label">Thời hạn</label><input type="date" id="st-due" class="form-control" required /></div>
            <div class="form-group"><label class="form-label">Mức độ ưu tiên</label><select id="st-pri" class="form-select"><option>Cao</option><option selected>Trung bình</option><option>Thường xuyên</option></select></div>
          </div>
          <button type="submit" class="btn btn-primary btn-sm">➕ Giao nhiệm vụ mới</button>
        </form>

        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>Nhiệm vụ</th><th>Đơn vị phụ trách</th><th>Thời hạn</th><th>Ưu tiên</th><th>Trạng thái</th><th>Xóa</th></tr></thead>
            <tbody>
              ${tasks.map((t) => `
                <tr>
                  <td><strong>${escapeHtml(t.title)}</strong></td>
                  <td>${escapeHtml(t.dept)}</td>
                  <td>${escapeHtml(t.deadline)}</td>
                  <td><span class="badge ${t.priority === 'Cao' ? 'badge-pro' : 'badge-featured'}">${escapeHtml(t.priority)}</span></td>
                  <td>
                    <select class="form-select sa-tk-st" data-id="${t.id}" style="padding:4px 8px;font-size:15px;">
                      <option ${t.status === 'Chưa bắt đầu' ? 'selected' : ''}>Chưa bắt đầu</option>
                      <option ${t.status === 'Đang thực hiện' ? 'selected' : ''}>Đang thực hiện</option>
                      <option ${t.status === 'Hoàn thành' ? 'selected' : ''}>Hoàn thành</option>
                    </select>
                  </td>
                  <td><button type="button" class="btn btn-danger btn-sm sa-tk-del" data-id="${t.id}">✕</button></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    stage.querySelector('#sa-tk-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      store.update((s) => {
        s.schoolAdmin.tasks.unshift({
          id: 'st-' + Date.now(),
          title: stage.querySelector('#st-title').value.trim(),
          dept: stage.querySelector('#st-dept').value.trim(),
          deadline: stage.querySelector('#st-due').value,
          priority: stage.querySelector('#st-pri').value,
          status: 'Đang thực hiện'
        });
      });
      showToast('Đã giao nhiệm vụ mới!', 'success');
      render();
    });

    stage.querySelectorAll('.sa-tk-st').forEach((sel) => sel.addEventListener('change', () => {
      store.update((s) => {
        const t = s.schoolAdmin.tasks.find((x) => x.id === sel.dataset.id);
        if (t) t.status = sel.value;
      });
      render();
    }));

    stage.querySelectorAll('.sa-tk-del').forEach((b) => b.addEventListener('click', () => {
      store.update((s) => { s.schoolAdmin.tasks = s.schoolAdmin.tasks.filter((x) => x.id !== b.dataset.id); });
      render();
    }));

    stage.querySelector('#sa-tk-csv')?.addEventListener('click', () => {
      exportCSV('Phan-cong-nhiem-vu-nha-truong.csv', ['Nhiệm vụ', 'Bộ phận', 'Hạn', 'Ưu tiên', 'Trạng thái'], tasks.map((t) => [t.title, t.dept, t.deadline, t.priority, t.status]));
      store.recordDownload();
      showToast('Đã xuất danh sách nhiệm vụ ra Excel!', 'success');
    });
  }

  /* ---- 3. SỔ VĂN THƯ ĐI – ĐẾN ---- */
  function mountDispatchSec(stage) {
    const logs = store.getState().schoolAdmin.dispatchLog || [];
    stage.innerHTML = `
      <div class="card">
        <div class="flex justify-between items-center flex-wrap gap-2 mb-2">
          <h2 style="margin:0;color:var(--orange-700);">📨 3. Sổ Văn thư số (Quản lý Công văn đi – đến)</h2>
          <button type="button" class="btn btn-gold btn-sm" id="sa-dp-csv">📥 Xuất Sổ văn thư Excel</button>
        </div>

        <form id="sa-dp-form" class="card-soft mb-3">
          <div class="grid-3">
            <div class="form-group"><label class="form-label">Loại sổ</label><select id="dp-dir" class="form-select"><option>Văn bản đến</option><option>Văn bản đi</option></select></div>
            <div class="form-group"><label class="form-label">Số, ký hiệu</label><input type="text" id="dp-code" class="form-control" placeholder="VD: 12/CV-MN, 15/KH-TH, 24/QĐ-THCS, 08/BC-THPT" required /></div>
            <div class="form-group"><label class="form-label">Cơ quan gửi / nhận</label><input type="text" id="dp-part" class="form-control" required /></div>
          </div>
          <div class="grid-2">
            <div class="form-group"><label class="form-label">Trích yếu nội dung</label><input type="text" id="dp-sum" class="form-control" required /></div>
            <div class="form-group"><label class="form-label">Người / Bộ phận xử lý</label><input type="text" id="dp-hdl" class="form-control" value="Ban Giám hiệu" /></div>
          </div>
          <button type="submit" class="btn btn-primary btn-sm">➕ Ghi vào Sổ văn thư</button>
        </form>

        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>Loại</th><th>Số, ký hiệu</th><th>Ngày</th><th>Cơ quan</th><th>Trích yếu</th><th>Người xử lý</th><th>Trạng thái</th></tr></thead>
            <tbody>
              ${logs.map((d) => `
                <tr>
                  <td><span class="badge ${d.direction === 'Văn bản đến' ? 'badge-new' : 'badge-featured'}">${escapeHtml(d.direction)}</span></td>
                  <td><strong>${escapeHtml(d.code)}</strong></td>
                  <td>${escapeHtml(d.date)}</td>
                  <td>${escapeHtml(d.partner)}</td>
                  <td>${escapeHtml(d.summary)}</td>
                  <td>${escapeHtml(d.handler)}</td>
                  <td><span class="badge badge-free">${escapeHtml(d.status)}</span></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    stage.querySelector('#sa-dp-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      store.update((s) => {
        s.schoolAdmin.dispatchLog.unshift({
          id: 'dp-' + Date.now(),
          direction: stage.querySelector('#dp-dir').value,
          code: stage.querySelector('#dp-code').value.trim(),
          date: new Date().toLocaleDateString('vi-VN'),
          partner: stage.querySelector('#dp-part').value.trim(),
          summary: stage.querySelector('#dp-sum').value.trim(),
          handler: stage.querySelector('#dp-hdl').value.trim(),
          status: 'Đang xử lý'
        });
      });
      showToast('Đã ghi nhận văn bản vào Sổ văn thư số!', 'success');
      render();
    });

    stage.querySelector('#sa-dp-csv')?.addEventListener('click', () => {
      exportCSV('So-van-thu-nha-truong.csv', ['Loại', 'Số ký hiệu', 'Ngày', 'Cơ quan', 'Trích yếu', 'Người xử lý', 'Trạng thái'], logs.map((d) => [d.direction, d.code, d.date, d.partner, d.summary, d.handler, d.status]));
      store.recordDownload();
      showToast('Đã xuất Sổ văn thư ra tệp Excel (.csv)!', 'success');
    });
  }

  /* ---- 4. KIỂM ĐỊNH CHẤT LƯỢNG & MINH CHỨNG ---- */
  function mountQualitySec(stage) {
    const items = store.getState().schoolAdmin.qualityItems || [];
    const done = items.filter((q) => q.done).length;
    const pct = items.length ? Math.round((done / items.length) * 100) : 0;

    stage.innerHTML = `
      <div class="card">
        <div class="flex justify-between items-center flex-wrap gap-2 mb-2">
          <h2 style="margin:0;color:var(--orange-700);">📊 4. Theo dõi Kiểm định Chất lượng & Hồ sơ Minh chứng</h2>
          <strong style="font-size:20px;color:var(--orange-700);">Đạt ${done}/${items.length} tiêu chuẩn (${pct}%)</strong>
        </div>
        <div style="height:14px;background:var(--surface-alt);border-radius:99px;overflow:hidden;border:1.5px solid var(--border-soft);margin-bottom:16px;">
          <div style="height:100%;width:${pct}%;background:var(--gradient-brand);"></div>
        </div>
        <div style="display:flex;flex-direction:column;gap:10px;">
          ${items.map((q) => `
            <label class="card-soft flex items-start gap-2" style="padding:12px;cursor:pointer;">
              <input type="checkbox" class="sa-q-chk" data-id="${q.id}" ${q.done ? 'checked' : ''} style="width:22px;height:22px;margin-top:3px;" />
              <div>
                <strong style="font-size:19px;">${escapeHtml(q.standard)}</strong>
                <div class="text-muted" style="font-size:16px;">Minh chứng cần có: ${escapeHtml(q.note)}</div>
              </div>
            </label>
          `).join('')}
        </div>
      </div>
    `;

    stage.querySelectorAll('.sa-q-chk').forEach((chk) => chk.addEventListener('change', () => {
      store.update((s) => {
        const it = s.schoolAdmin.qualityItems.find((x) => x.id === chk.dataset.id);
        if (it) it.done = chk.checked;
      });
      render();
    }));
  }

  /* ---- 5. DỰ GIỜ & SINH HOẠT CHUYÊN MÔN ---- */
  function mountObservationSec(stage) {
    const obs = store.getState().schoolAdmin.observations || [];
    stage.innerHTML = `
      <div class="card">
        <h2 style="color:var(--orange-700);">👩‍🏫 5. Sổ theo dõi Dự giờ, Thao giảng & Sinh hoạt chuyên môn</h2>
        <form id="sa-ob-form" class="card-soft mb-3">
          <div class="grid-3">
            <div class="form-group"><label class="form-label">Giáo viên dạy</label><input type="text" id="ob-gv" class="form-control" required /></div>
            <div class="form-group"><label class="form-label">Môn / Tên tiết dạy</label><input type="text" id="ob-sub" class="form-control" required /></div>
            <div class="form-group"><label class="form-label">Xếp loại</label><select id="ob-rate" class="form-select"><option>Tốt</option><option>Khá</option><option>Đạt yêu cầu</option></select></div>
          </div>
          <div class="form-group"><label class="form-label">Nhận xét & Rút kinh nghiệm</label><input type="text" id="ob-note" class="form-control" /></div>
          <button type="submit" class="btn btn-primary btn-sm">➕ Lưu phiếu dự giờ</button>
        </form>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>Ngày</th><th>Giáo viên</th><th>Tiết dạy</th><th>Người dự</th><th>Xếp loại</th><th>Nhận xét</th></tr></thead>
            <tbody>
              ${obs.map((o) => `<tr><td>${escapeHtml(o.date)}</td><td><strong>${escapeHtml(o.teacher)}</strong></td><td>${escapeHtml(o.subject)}</td><td>${escapeHtml(o.observer)}</td><td><span class="badge badge-free">${escapeHtml(o.rating)}</span></td><td>${escapeHtml(o.note)}</td></tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    stage.querySelector('#sa-ob-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      store.update((s) => {
        s.schoolAdmin.observations.unshift({
          id: 'ob-' + Date.now(),
          date: new Date().toLocaleDateString('vi-VN'),
          teacher: stage.querySelector('#ob-gv').value.trim(),
          subject: stage.querySelector('#ob-sub').value.trim(),
          observer: 'Ban Giám hiệu / Tổ CM',
          rating: stage.querySelector('#ob-rate').value,
          note: stage.querySelector('#ob-note').value.trim()
        });
      });
      showToast('Đã lưu phiếu dự giờ!', 'success');
      render();
    });
  }

  /* ---- 6. QUẢN LÝ NHÂN SỰ (CBGVNV) ---- */
  function mountStaffSec(stage) {
    const staff = store.getState().schoolAdmin.staff || [];
    stage.innerHTML = `
      <div class="card">
        <div class="flex justify-between items-center flex-wrap gap-2 mb-2">
          <h2 style="margin:0;color:var(--orange-700);">👥 6. Quản lý Nhân sự (Cán bộ, Giáo viên, Nhân viên – ${staff.length} người)</h2>
          <button type="button" class="btn btn-gold btn-sm" id="sa-st-csv">📥 Xuất danh sách Excel</button>
        </div>
        <div class="notice notice-warning">Dữ liệu nhân sự chỉ lưu cục bộ trên trình duyệt này, không chia sẻ công khai và không gửi tới dịch vụ AI bên ngoài.</div>
        <form id="sa-st-form" class="card-soft mb-3">
          <div class="grid-4">
            <input type="text" id="nv-name" class="form-control" placeholder="Họ và tên..." required />
            <input type="text" id="nv-role" class="form-control" placeholder="Chức vụ (VD: Giáo viên)" required />
            <input type="text" id="nv-dept" class="form-control" placeholder="Tổ chuyên môn / Bộ phận" required />
            <input type="text" id="nv-deg" class="form-control" placeholder="Trình độ (ĐH / ThS)" value="Đại học" />
          </div>
          <button type="submit" class="btn btn-primary btn-sm mt-2">➕ Thêm nhân sự</button>
        </form>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>STT</th><th>Họ và tên</th><th>Chức vụ</th><th>Tổ / Bộ phận</th><th>Trình độ</th><th>Trạng thái</th><th>Xóa</th></tr></thead>
            <tbody>
              ${staff.map((nv, i) => `
                <tr>
                  <td>${i + 1}</td>
                  <td><strong>${escapeHtml(nv.name)}</strong></td>
                  <td>${escapeHtml(nv.role)}</td>
                  <td>${escapeHtml(nv.dept)}</td>
                  <td>${escapeHtml(nv.degree)}</td>
                  <td><span class="badge badge-free">${escapeHtml(nv.status)}</span></td>
                  <td><button type="button" class="btn btn-danger btn-sm sa-nv-del" data-id="${nv.id}">✕</button></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    stage.querySelector('#sa-st-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      store.update((s) => {
        s.schoolAdmin.staff.push({
          id: 'nv-' + Date.now(),
          name: stage.querySelector('#nv-name').value.trim(),
          role: stage.querySelector('#nv-role').value.trim(),
          dept: stage.querySelector('#nv-dept').value.trim(),
          degree: stage.querySelector('#nv-deg').value.trim(),
          status: 'Đang công tác'
        });
      });
      showToast('Đã thêm hồ sơ nhân sự!', 'success');
      render();
    });
    stage.querySelectorAll('.sa-nv-del').forEach((b) => b.addEventListener('click', () => {
      store.update((s) => { s.schoolAdmin.staff = s.schoolAdmin.staff.filter((x) => x.id !== b.dataset.id); });
      render();
    }));
    stage.querySelector('#sa-st-csv')?.addEventListener('click', () => {
      exportCSV('Danh-sach-nhan-su-nha-truong.csv', ['STT', 'Họ tên', 'Chức vụ', 'Bộ phận', 'Trình độ', 'Trạng thái'], staff.map((nv, i) => [i + 1, nv.name, nv.role, nv.dept, nv.degree, nv.status]));
      store.recordDownload();
      showToast('Đã xuất danh sách nhân sự Excel!', 'success');
    });
  }

  /* ---- 7. THI ĐUA, KHEN THƯỞNG ---- */
  function mountAwardsSec(stage) {
    const awards = store.getState().schoolAdmin.awards || [];
    stage.innerHTML = `
      <div class="card">
        <div class="flex justify-between items-center flex-wrap gap-2 mb-2">
          <h2 style="margin:0;color:var(--orange-700);">🏅 7. Quản lý Thi đua, Khen thưởng (${awards.length} đề nghị)</h2>
          <div class="flex gap-2 flex-wrap">
            <button type="button" class="btn btn-gold btn-sm" id="sa-aw-docx">📥 Xuất Tờ trình DOCX (.docx)</button>
            <button type="button" class="btn btn-secondary btn-sm" id="sa-aw-csv">📥 Xuất Excel</button>
          </div>
        </div>
        <form id="sa-aw-form" class="card-soft mb-3">
          <div class="grid-3">
            <input type="text" id="aw-tgt" class="form-control" placeholder="Cá nhân / Tập thể được đề nghị..." required />
            <select id="aw-kind" class="form-select"><option>Cá nhân</option><option>Tập thể</option></select>
            <input type="text" id="aw-title" class="form-control" placeholder="Danh hiệu (LĐTT, CSTĐCS, Giấy khen...)" required />
          </div>
          <div class="form-group mt-2"><input type="text" id="aw-merit" class="form-control" placeholder="Tóm tắt thành tích thực tế kèm minh chứng..." required /></div>
          <button type="submit" class="btn btn-primary btn-sm">➕ Thêm đề nghị thi đua</button>
        </form>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>Đối tượng</th><th>Loại</th><th>Danh hiệu đề nghị</th><th>Thành tích nổi bật</th><th>Trạng thái</th><th>Xóa</th></tr></thead>
            <tbody>
              ${awards.map((a) => `
                <tr>
                  <td><strong>${escapeHtml(a.target)}</strong></td>
                  <td><span class="badge badge-new">${escapeHtml(a.kind)}</span></td>
                  <td><strong>${escapeHtml(a.title)}</strong></td>
                  <td>${escapeHtml(a.merit)}</td>
                  <td><span class="badge badge-featured">${escapeHtml(a.status)}</span></td>
                  <td><button type="button" class="btn btn-danger btn-sm sa-aw-del" data-id="${a.id}">✕</button></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    stage.querySelector('#sa-aw-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      store.update((s) => {
        s.schoolAdmin.awards.unshift({
          id: 'aw-' + Date.now(),
          target: stage.querySelector('#aw-tgt').value.trim(),
          kind: stage.querySelector('#aw-kind').value,
          title: stage.querySelector('#aw-title').value.trim(),
          merit: stage.querySelector('#aw-merit').value.trim(),
          status: 'Đề nghị bình xét'
        });
      });
      showToast('Đã lưu đề nghị thi đua khen thưởng!', 'success');
      render();
    });
    stage.querySelectorAll('.sa-aw-del').forEach((b) => b.addEventListener('click', () => {
      store.update((s) => { s.schoolAdmin.awards = s.schoolAdmin.awards.filter((x) => x.id !== b.dataset.id); });
      render();
    }));
    stage.querySelector('#sa-aw-docx')?.addEventListener('click', () => {
      const body = `Kính trình Hội đồng Thi đua - Khen thưởng xem xét danh sách đề nghị khen thưởng sau:\n\n` +
        awards.map((a, i) => `${i + 1}. ${a.target} (${a.kind}) - Đề nghị: ${a.title}. Thành tích: ${a.merit} [${a.status}].`).join('\n\n') +
        `\n\nKính trình Hội đồng xem xét, quyết định./.`;
      exportPlainDocx('To-trinh-thi-dua-khen-thuong.docx', 'TỜ TRÌNH ĐỀ NGHỊ THI ĐUA, KHEN THƯỞNG', body);
      store.recordDownload();
      showToast('Đã xuất Tờ trình Thi đua Khen thưởng (.docx)!', 'success');
    });
    stage.querySelector('#sa-aw-csv')?.addEventListener('click', () => {
      exportCSV('Danh-sach-thi-dua-khen-thuong.csv', ['Đối tượng', 'Loại', 'Danh hiệu', 'Thành tích', 'Trạng thái'], awards.map((a) => [a.target, a.kind, a.title, a.merit, a.status]));
      store.recordDownload();
    });
  }

  /* ---- 8. QUẢN LÝ CƠ SỞ VẬT CHẤT ---- */
  function mountFacilitiesSec(stage) {
    const facs = store.getState().schoolAdmin.facilities || [];
    const needFix = facs.filter((f) => f.condition !== 'Tốt').length;
    stage.innerHTML = `
      <div class="card">
        <div class="flex justify-between items-center flex-wrap gap-2 mb-2">
          <h2 style="margin:0;color:var(--orange-700);">🏗️ 8. Quản lý Cơ sở vật chất & Thiết bị dạy học (${facs.length} hạng mục)</h2>
          <button type="button" class="btn btn-gold btn-sm" id="sa-fc-csv">📥 Xuất Sổ tài sản Excel</button>
        </div>
        <div class="notice ${needFix ? 'notice-warning' : 'notice-success'}">
          ${needFix ? `Có <strong>${needFix} hạng mục cần bảo trì / sửa chữa</strong> để đảm bảo hoạt động dạy học.` : 'Toàn bộ hạng mục cơ sở vật chất đang ở tình trạng Tốt.'}
        </div>
        <form id="sa-fc-form" class="card-soft mb-3">
          <div class="grid-4">
            <input type="text" id="fc-name" class="form-control" placeholder="Tên phòng / Thiết bị..." required />
            <input type="number" id="fc-qty" class="form-control" placeholder="Số lượng" value="1" min="1" required />
            <select id="fc-cond" class="form-select"><option>Tốt</option><option>Cần bảo trì</option><option>Hỏng / Đề xuất thanh lý</option></select>
            <input type="text" id="fc-mgr" class="form-control" placeholder="Đơn vị quản lý" value="Tổ Văn phòng" />
          </div>
          <div class="form-group mt-2"><input type="text" id="fc-note" class="form-control" placeholder="Ghi chú kiểm kê / đề xuất sửa chữa..." /></div>
          <button type="submit" class="btn btn-primary btn-sm">➕ Thêm hạng mục CSVC</button>
        </form>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>Tên hạng mục / Thiết bị</th><th>Số lượng</th><th>Tình trạng</th><th>Đơn vị quản lý</th><th>Ghi chú</th><th>Xóa</th></tr></thead>
            <tbody>
              ${facs.map((f) => `
                <tr>
                  <td><strong>${escapeHtml(f.name)}</strong></td>
                  <td>${f.qty}</td>
                  <td><span class="badge ${f.condition === 'Tốt' ? 'badge-free' : 'badge-api'}">${escapeHtml(f.condition)}</span></td>
                  <td>${escapeHtml(f.manager)}</td>
                  <td>${escapeHtml(f.note)}</td>
                  <td><button type="button" class="btn btn-danger btn-sm sa-fc-del" data-id="${f.id}">✕</button></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    stage.querySelector('#sa-fc-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      store.update((s) => {
        s.schoolAdmin.facilities.unshift({
          id: 'fc-' + Date.now(),
          name: stage.querySelector('#fc-name').value.trim(),
          qty: Number(stage.querySelector('#fc-qty').value) || 1,
          condition: stage.querySelector('#fc-cond').value,
          manager: stage.querySelector('#fc-mgr').value.trim(),
          note: stage.querySelector('#fc-note').value.trim()
        });
      });
      showToast('Đã lưu hạng mục cơ sở vật chất!', 'success');
      render();
    });
    stage.querySelectorAll('.sa-fc-del').forEach((b) => b.addEventListener('click', () => {
      store.update((s) => { s.schoolAdmin.facilities = s.schoolAdmin.facilities.filter((x) => x.id !== b.dataset.id); });
      render();
    }));
    stage.querySelector('#sa-fc-csv')?.addEventListener('click', () => {
      exportCSV('So-co-so-vat-chat-nha-truong.csv', ['Hạng mục', 'Số lượng', 'Tình trạng', 'Đơn vị quản lý', 'Ghi chú'], facs.map((f) => [f.name, f.qty, f.condition, f.manager, f.note]));
      store.recordDownload();
      showToast('Đã xuất sổ Cơ sở vật chất ra Excel!', 'success');
    });
  }

  render();
}
