/**
 * AI MASTER 360 - CHUYÊN TRANG ĐỘC LẬP: KHO HỌC LIỆU SỐ
 * Slogan: Hội tụ tri thức – Chia sẻ sáng tạo – Đồng hành cùng nhà giáo.
 * - 4 Kho học liệu riêng biệt có ảnh minh họa 3D: Mầm non · Tiểu học (Lớp 1–5) · THCS (Lớp 6–9) · THPT (Lớp 10–12)
 * - Đầy đủ 28 nhóm học liệu, tìm kiếm lớn, 12 bộ lọc liên kết, 5 kiểu sắp xếp, chế độ Lưới / Danh sách
 * - Nút nổi bật "+ TẢI HỌC LIỆU LÊN", xem trước thực tế, tải xuống thực tế, thống kê lượt xem/tải & cảnh báo dung lượng
 * - Bộ nút Quản trị viên riêng biệt (Sửa · Thay tệp · Di chuyển thư mục · Nhân bản · Ẩn · Xóa) bảo vệ theo phân quyền
 */
import { store } from '../store.js';
import {
  DEFAULT_RESOURCE_TAXONOMY,
  RESOURCE_TYPES,
  BOOK_SERIES_OPTIONS,
  SEMESTER_OPTIONS,
  WEEK_OPTIONS,
  getLevelMeta,
  normalizeLevelName
} from '../data/resourceTaxonomy.js';
import {
  isResourceAdmin,
  canSubmitResource,
  openResourceUploadModal,
  openResourcePreviewModal,
  openMoveResourceModal,
  downloadResourceFileOrLink
} from '../components/resourceModals.js';
import { resourceStorage } from '../services/resourceStorage.js';
import { supabaseService } from '../services/supabaseClient.js';
import { escapeHtml, showToast, copyToClipboard, formatCurrency } from '../utils/ui.js';
import { iconSvg } from '../utils/icons.js';
import { openQrModal } from '../utils/portalMedia.js';
import { renderDomainAppSection, bindDomainAppSection } from '../components/domainAppHub.js';
import { undoManager } from '../utils/undoManager.js';

export function renderResourcesPage(container, params = {}) {
  let activeLevel = params.level ? normalizeLevelName(params.level) : 'Tất cả';
  let activeGrade = params.grade || 'Tất cả';
  let activeSubject = params.subject || 'Tất cả';
  let filterBook = 'Tất cả';
  let filterSemester = 'Tất cả';
  let filterWeek = 'Tất cả';
  let filterTopic = 'Tất cả';
  let filterType = 'Tất cả';
  let filterFormat = 'Tất cả';
  let filterAuthor = 'Tất cả';
  let filterPrice = 'Tất cả';
  let searchQ = params.q || '';
  let sortBy = 'newest';
  let viewMode = 'grid'; // 'grid' | 'list'
  let showAdvancedFilters = false;
  let mobileSidebarOpen = false;
  let showAllFacetSubjects = false;
  let quotaInfo = null;
  let openedAutoAction = false;

  resourceStorage.getQuotaStatus().then((q) => {
    quotaInfo = q;
    const badgeEl = container.querySelector('#res-quota-banner');
    if (badgeEl) badgeEl.innerHTML = renderQuotaBannerHtml(q);
  }).catch(() => {});

  function renderQuotaBannerHtml(q) {
    const isCloud = supabaseService.isConfigured();
    if (!q) return '';
    return `
      <div class="card-soft mb-3 flex justify-between items-center flex-wrap gap-2" style="padding:10px 14px;border:1.5px solid ${q.nearLimit ? '#DC2626' : 'var(--border-orange)'};background:${q.nearLimit ? '#FEF2F2' : '#FFF7ED'};">
        <div style="font-size:14.5px;">
          ${q.nearLimit
            ? `<strong style="color:#DC2626;">⚠️ CẢNH BÁO DUNG LƯỢNG LƯU TRỮ (${q.percent}%):</strong> Kho tệp cục bộ đang sử dụng ${escapeHtml(q.idbLabel)}. Hãy dùng đường dẫn <strong>Google Drive</strong> hoặc xóa tệp cũ để tránh gián đoạn tải lên.`
            : `<strong>${isCloud ? '☁ Đã kết nối CSDL Supabase trực tuyến' : '💾 Chế độ lưu trữ cục bộ (IndexedDB)'}:</strong> Thông tin học liệu ${isCloud ? 'đồng bộ máy tính ↔ điện thoại' : 'đang lưu cục bộ'}. Tệp cục bộ: <strong>${q.idbCount} tệp (${escapeHtml(q.idbLabel)})</strong> · Gợi ý dùng thêm link Google Drive cho tệp nặng > 50 MB.`}
        </div>
        <div class="flex gap-2 items-center">
          <span class="badge ${q.nearLimit ? 'badge-pro' : 'badge-free'}">${q.percent}% dung lượng trình duyệt</span>
          ${isCloud ? `<button type="button" class="btn btn-secondary btn-sm" id="res-sync-cloud-btn">${iconSvg('download', 14)} Đồng bộ mới nhất</button>` : ''}
        </div>
      </div>
    `;
  }

  function render() {
    const state = store.getState();
    const taxonomy = state.resourceTaxonomy || DEFAULT_RESOURCE_TAXONOMY;
    const levels = taxonomy.levels || DEFAULT_RESOURCE_TAXONOMY.levels;
    const admin = isResourceAdmin();
    const submitPerm = canSubmitResource();
    const allRaw = state.resources || [];

    // Guests / regular users see only published resources (plus own pending submissions)
    const visiblePool = allRaw.filter((r) => {
      const st = r.status || 'published';
      if (admin) return true;
      if (st === 'published') return true;
      if (st === 'pending' && state.user?.id && r.submittedBy === state.user.id) return true;
      return false;
    });

    const selectedLevelObj = activeLevel !== 'Tất cả' ? getLevelMeta(taxonomy, activeLevel) : null;
    const gradeOptions = selectedLevelObj ? selectedLevelObj.grades : [...new Set(levels.flatMap((l) => l.grades))];
    const subjectOptions = selectedLevelObj ? selectedLevelObj.subjects : [...new Set(levels.flatMap((l) => l.subjects))];
    const formatOptions = [...new Set(visiblePool.map((r) => r.format).filter(Boolean))];
    const authorOptions = [...new Set(visiblePool.map((r) => r.author || 'AI MASTER 360').filter(Boolean))];
    const topicOptions = [...new Set([...(taxonomy.topics || []), ...visiblePool.map((r) => r.topic).filter(Boolean)])];

    // Apply all 12 filters + search
    const normQ = searchQ.trim().toLowerCase();
    let filtered = visiblePool.filter((r) => {
      const rLevel = normalizeLevelName(r.level);
      if (activeLevel !== 'Tất cả' && rLevel !== activeLevel) return false;
      if (activeGrade !== 'Tất cả' && (r.grade || '') !== activeGrade) return false;
      if (activeSubject !== 'Tất cả' && (r.subject || '') !== activeSubject) return false;
      if (filterBook !== 'Tất cả' && (r.bookSeries || '') !== filterBook) return false;
      if (filterSemester !== 'Tất cả' && (r.semester || 'Cả năm') !== filterSemester) return false;
      if (filterWeek !== 'Tất cả' && (r.weekNo || 'Tất cả tuần') !== filterWeek) return false;
      if (filterTopic !== 'Tất cả' && (r.topic || '') !== filterTopic) return false;
      if (filterType !== 'Tất cả' && (r.resourceType || r.format || '') !== filterType) return false;
      if (filterFormat !== 'Tất cả' && !(r.format || '').toLowerCase().includes(filterFormat.toLowerCase())) return false;
      if (filterAuthor !== 'Tất cả' && (r.author || 'AI MASTER 360') !== filterAuthor) return false;
      if (filterPrice === 'Miễn phí' && r.isPaid) return false;
      if (filterPrice === 'Trả phí' && !r.isPaid) return false;
      if (normQ) {
        const hay = `${r.title} ${r.desc} ${r.detailIntro || ''} ${r.level} ${r.grade} ${r.subject} ${r.bookSeries} ${r.topic || ''} ${r.lessonName || ''} ${r.resourceType || ''} ${r.format} ${r.author || ''} ${r.keywords || ''}`.toLowerCase();
        if (!hay.includes(normQ)) return false;
      }
      return true;
    });

    // Apply 5 sorting modes
    filtered = [...filtered].sort((a, b) => {
      if (sortBy === 'oldest') return String(a.createdAt || a.id).localeCompare(String(b.createdAt || b.id));
      if (sortBy === 'az') return (a.title || '').localeCompare(b.title || '', 'vi');
      if (sortBy === 'views') return Number(b.views || 0) - Number(a.views || 0);
      if (sortBy === 'downloads') return Number(b.downloads || 0) - Number(a.downloads || 0);
      return String(b.createdAt || b.id).localeCompare(String(a.createdAt || a.id)); // newest
    });

    const countByLevel = (lvlName) => visiblePool.filter((r) => normalizeLevelName(r.level) === lvlName).length;
    const countByGrade = (lvlName, gr) => visiblePool.filter((r) => (lvlName === 'Tất cả' || normalizeLevelName(r.level) === lvlName) && r.grade === gr).length;
    const countBySubject = (sb) => visiblePool.filter((r) => {
      if (activeLevel !== 'Tất cả' && normalizeLevelName(r.level) !== activeLevel) return false;
      if (activeGrade !== 'Tất cả' && (r.grade || '') !== activeGrade) return false;
      return (r.subject || '') === sb;
    }).length;
    const countByType = (tp) => visiblePool.filter((r) => {
      if (activeLevel !== 'Tất cả' && normalizeLevelName(r.level) !== activeLevel) return false;
      return (r.resourceType || r.format || '') === tp;
    }).length;
    const countFree = visiblePool.filter((r) => (activeLevel === 'Tất cả' || normalizeLevelName(r.level) === activeLevel) && !r.isPaid).length;
    const countPaid = visiblePool.filter((r) => (activeLevel === 'Tất cả' || normalizeLevelName(r.level) === activeLevel) && r.isPaid).length;
    const pendingCount = allRaw.filter((r) => r.status === 'pending').length;

    // Sort subjects so those with real items appear first in sidebar
    const sortedSidebarSubjects = [...subjectOptions].sort((a, b) => countBySubject(b) - countBySubject(a));
    const sidebarSubjectsToShow = showAllFacetSubjects ? sortedSidebarSubjects : sortedSidebarSubjects.slice(0, 8);
    // Show resource types that have items plus top core types
    const sidebarTypes = [...RESOURCE_TYPES].sort((a, b) => countByType(b) - countByType(a)).slice(0, 8);
    const activeFilterCount = [
      activeLevel !== 'Tất cả',
      activeGrade !== 'Tất cả',
      activeSubject !== 'Tất cả',
      filterType !== 'Tất cả',
      filterPrice !== 'Tất cả',
      filterBook !== 'Tất cả',
      filterSemester !== 'Tất cả',
      filterWeek !== 'Tất cả',
      filterTopic !== 'Tất cả',
      filterFormat !== 'Tất cả',
      filterAuthor !== 'Tất cả',
      Boolean(normQ)
    ].filter(Boolean).length;

    const levelSearchHints = {
      'Mầm non': 'Tìm kiếm giáo án Mầm non, chủ đề, STEAM, trò chơi, thơ truyện 3–6 tuổi...',
      'Tiểu học': 'Tìm kiếm giáo án Tiểu học CV 2345, Toán, Tiếng Việt, phiếu học tập lớp 1–5...',
      'THCS': 'Tìm kiếm giáo án THCS CV 5512, KHTN, Toán, Ngữ văn, đề kiểm tra 7991 lớp 6–9...',
      'THPT': 'Tìm kiếm giáo án THPT, chuyên đề ôn thi tốt nghiệp, bồi dưỡng HSG lớp 10–12...'
    };
    const activeSearchPlaceholder = levelSearchHints[activeLevel] || 'Tìm kiếm giáo án, bài giảng, đề thi, trò chơi từ Mầm non đến THPT...';

    container.innerHTML = `
      <div class="container res-hub-page">
        <!-- HEADER CHUYÊN TRANG KHO HỌC LIỆU SỐ -->
        <section class="page-banner" style="border:2px solid #FDBA74;border-radius:20px;box-shadow:0 12px 28px rgba(194,65,12,0.18);">
          <div style="flex:1;min-width:260px;">
            <div class="hero-pill" style="margin-bottom:8px;">
              ${iconSvg('folder', 15)} Chuyên trang Thư viện Học liệu Số Độc lập · AI MASTER 360
            </div>
            <h1 style="font-size:clamp(26px,3.2vw,36px);letter-spacing:0.4px;margin-bottom:6px;">KHO HỌC LIỆU SỐ</h1>
            <p style="font-size:18px;font-weight:700;color:#FEF3C7;margin-bottom:6px;">Hội tụ tri thức – Chia sẻ sáng tạo – Đồng hành cùng nhà giáo.</p>
            <p style="margin:0;opacity:0.95;">4 kho học liệu riêng biệt từ Mầm non đến THPT · 28 nhóm học liệu chuẩn · Xem trước trực tiếp · Tải lên đa tệp &amp; đường dẫn chia sẻ.</p>
          </div>
          <div style="display:flex;flex-direction:column;gap:10px;align-items:flex-start;max-width:100%;">
            <button type="button" id="btn-top-upload-resource" class="btn" style="background:linear-gradient(135deg,#9A3412,#C2410C);color:#FFFFFF;border:2px solid #FDE68A;border-radius:16px;padding:13px 22px;font-size:17px;font-weight:700;box-shadow:0 10px 24px rgba(124,45,18,0.34);max-width:100%;">
              ${iconSvg('upload', 18)} + TẢI HỌC LIỆU LÊN
            </button>
            <div class="flex gap-2 flex-wrap" style="max-width:100%;">
              ${admin ? `<a href="#quan-tri" class="btn btn-gold btn-sm">${iconSvg('settings', 14)} Quản lý Kho Học liệu${pendingCount ? ` (${pendingCount} chờ duyệt)` : ''}</a>` : ''}
              <a href="#giao-duc-so" class="btn btn-secondary btn-sm" style="background:rgba(255,255,255,0.92);">← Về Giáo dục số</a>
            </div>
          </div>
        </section>

        <div id="res-quota-banner">${renderQuotaBannerHtml(quotaInfo)}</div>

        ${renderDomainAppSection({
          category: 'Kho Học liệu & Video',
          title: 'Kho Link App & Ứng dụng ngoài — Kho Học liệu Số',
          subtitle: 'Các ứng dụng học liệu trực tuyến, kho Google Drive, Canva, Video và Mã QR do Quản trị viên (Admin) tải lên.'
        })}

        <!-- 4 THẺ CẤP HỌC LỚN CÓ HÌNH ẢNH MINH HỌA 3D -->
        <section class="mb-3" id="res-4-levels">
          <div class="flex justify-between items-center flex-wrap gap-2 mb-2">
            <div>
              <h2 class="section-title" style="margin:0;">${iconSvg('layers', 22)} 4 Kho Học Liệu Riêng Biệt Theo Cấp Học</h2>
              <p class="section-subtitle" style="margin:2px 0 0;">Chọn cấp học để mở thư mục lớp / độ tuổi và toàn bộ danh mục môn học chuyên biệt.</p>
            </div>
            ${activeLevel !== 'Tất cả' ? `<button type="button" class="btn btn-secondary btn-sm" id="res-show-all-levels">← Xem tất cả ${levels.length} cấp học</button>` : ''}
          </div>

          <div class="res-levels-grid">
            ${levels.map((lvl) => {
              const cnt = countByLevel(lvl.name);
              const isSelected = activeLevel === lvl.name;
              return `
                <article class="res-level-card ${isSelected ? 'active' : ''}" data-lvl="${escapeHtml(lvl.name)}">
                  <div class="res-level-thumb">
                    <img src="${escapeHtml(lvl.image || './assets/images/edu-digital.jpg')}" alt="${escapeHtml(lvl.fullTitle || lvl.name)}" />
                    <span class="res-level-count-badge">${cnt} học liệu</span>
                    ${isSelected ? `<span class="res-level-active-badge">✓ Đang xem</span>` : ''}
                  </div>
                  <div class="res-level-body">
                    <h3 class="res-level-title">${escapeHtml(lvl.fullTitle || `KHO HỌC LIỆU ${lvl.name.toUpperCase()}`)}</h3>
                    <p class="res-level-desc">${escapeHtml(lvl.shortDesc || '')}</p>
                    <div class="flex flex-wrap gap-1 mb-2">
                      ${(lvl.grades || []).slice(0, 5).map((g) => `<span class="badge" style="background:#FFF7ED;color:#9A3412;border:1px solid #FDBA74;font-size:12.5px;">${escapeHtml(g)}</span>`).join('')}
                    </div>
                    <button type="button" class="btn ${isSelected ? 'btn-gold' : 'btn-primary'} btn-sm w-full res-explore-lvl-btn" data-lvl="${escapeHtml(lvl.name)}">
                      ${iconSvg('folder', 15)} ${isSelected ? 'Đang mở thư mục cấp này' : 'Khám phá học liệu'}
                    </button>
                  </div>
                </article>
              `;
            }).join('')}
          </div>
        </section>

        <!-- THƯ MỤC ĐỘC LẬP THEO LỚP / ĐỘ TUỔI & MÔN HỌC KHI CHỌN 1 CẤP HỌC -->
        ${selectedLevelObj ? `
          <section class="card mb-3" id="res-folder-explorer" style="border:2px solid var(--orange-500);border-radius:18px;background:linear-gradient(180deg,#FFF7ED 0%,#FFFFFF 100%);">
            <div class="flex justify-between items-center flex-wrap gap-2 mb-2">
              <div>
                <div style="font-size:14.5px;color:var(--text-muted);margin-bottom:2px;">
                  Kho học liệu số › <strong style="color:var(--orange-700);">${escapeHtml(selectedLevelObj.name)}</strong>
                  ${activeGrade !== 'Tất cả' ? ` › <strong>${escapeHtml(activeGrade)}</strong>` : ''}
                  ${activeSubject !== 'Tất cả' ? ` › <strong>${escapeHtml(activeSubject)}</strong>` : ''}
                </div>
                <h3 style="margin:0;color:var(--orange-700);">${escapeHtml(selectedLevelObj.fullTitle || selectedLevelObj.name)} — Thư mục ${escapeHtml(selectedLevelObj.gradeLabel)} &amp; ${escapeHtml(selectedLevelObj.subjectLabel)}</h3>
              </div>
              <div class="flex gap-2 flex-wrap">
                <button type="button" class="btn btn-secondary btn-sm" id="res-folder-back-btn">← Quay lại 4 Cấp học</button>
                <button type="button" class="btn btn-primary btn-sm" id="res-upload-in-folder">${iconSvg('upload', 15)} + Tải lên vào thư mục này</button>
              </div>
            </div>

            <div class="mb-2">
              <div style="font-weight:700;font-size:15px;color:var(--orange-700);margin-bottom:6px;">📂 Thư mục ${escapeHtml(selectedLevelObj.gradeLabel)} độc lập:</div>
              <div class="flex flex-wrap gap-1">
                <button type="button" class="btn ${activeGrade === 'Tất cả' ? 'btn-primary' : 'btn-secondary'} btn-sm res-grade-pill" data-grade="Tất cả">Tất cả ${escapeHtml(selectedLevelObj.gradeLabel)} (${countByLevel(selectedLevelObj.name)})</button>
                ${(selectedLevelObj.grades || []).map((gr) => `
                  <button type="button" class="btn ${activeGrade === gr ? 'btn-primary' : 'btn-secondary'} btn-sm res-grade-pill" data-grade="${escapeHtml(gr)}">
                    📁 ${escapeHtml(gr)} (${countByGrade(selectedLevelObj.name, gr)})
                  </button>
                `).join('')}
              </div>
            </div>

            <div>
              <div style="font-weight:700;font-size:15px;color:var(--orange-700);margin-bottom:6px;">📚 ${escapeHtml(selectedLevelObj.subjectLabel)} (${(selectedLevelObj.subjects || []).length}):</div>
              <div class="flex flex-wrap gap-1">
                <button type="button" class="btn ${activeSubject === 'Tất cả' ? 'btn-gold' : 'btn-ghost'} btn-sm res-subj-pill" data-subj="Tất cả">Tất cả môn</button>
                ${(selectedLevelObj.subjects || []).map((sb) => `
                  <button type="button" class="btn ${activeSubject === sb ? 'btn-gold' : 'btn-ghost'} btn-sm res-subj-pill" data-subj="${escapeHtml(sb)}" style="border:1px solid var(--border-soft);">${escapeHtml(sb)}</button>
                `).join('')}
              </div>
            </div>
          </section>
        ` : ''}

        <!-- BỐ CỤC 2 CỘT CHUYÊN NGHIỆP: CỘT LỌC ĐẾM SỐ TRỰC TIẾP BÊN TRÁI + LƯỚI THẺ BÊN PHẢI -->
        <button type="button" id="res-mobile-sidebar-btn" class="btn btn-gold res-mobile-filter-toggle">
          <span>${iconSvg('filter', 16)} Bộ lọc nhanh Cấp · Lớp · Môn ${activeFilterCount ? `(${activeFilterCount} đang lọc)` : ''}</span>
          <span>${mobileSidebarOpen ? '▲ Thu gọn' : '▼ Mở bộ lọc'}</span>
        </button>

        <div class="res-catalog-shell">
          <!-- CỘT TRÁI: SIDEBAR BỘ LỌC CÓ SỐ ĐẾM THỰC TẾ -->
          <aside class="res-sidebar ${mobileSidebarOpen ? 'open-mobile' : ''}" aria-label="Bộ lọc kho học liệu">
            <div class="res-facet-group">
              <div class="res-facet-title">
                <span>${iconSvg('layers', 15)} Cấp học</span>
                ${activeFilterCount ? `<button type="button" class="btn btn-ghost btn-sm" id="res-side-reset" style="padding:2px 6px;font-size:12.5px;">Xóa lọc</button>` : ''}
              </div>
              <div class="res-facet-list">
                <button type="button" class="res-facet-btn ${activeLevel === 'Tất cả' ? 'active' : ''}" data-flevel="Tất cả">
                  <span>Tất cả cấp học</span>
                  <span class="res-facet-count">${visiblePool.length}</span>
                </button>
                ${levels.map((l) => `
                  <button type="button" class="res-facet-btn ${activeLevel === l.name ? 'active' : ''}" data-flevel="${escapeHtml(l.name)}">
                    <span>${escapeHtml(l.name)}</span>
                    <span class="res-facet-count">${countByLevel(l.name)}</span>
                  </button>
                `).join('')}
              </div>
            </div>

            <div class="res-facet-group">
              <div class="res-facet-title"><span>📂 ${escapeHtml(selectedLevelObj?.gradeLabel || 'Lớp / Độ tuổi')}</span></div>
              <div class="res-facet-list">
                <button type="button" class="res-facet-btn ${activeGrade === 'Tất cả' ? 'active' : ''}" data-fgrade="Tất cả">
                  <span>Tất cả lớp / độ tuổi</span>
                  <span class="res-facet-count">${activeLevel === 'Tất cả' ? visiblePool.length : countByLevel(activeLevel)}</span>
                </button>
                ${gradeOptions.map((gr) => `
                  <button type="button" class="res-facet-btn ${activeGrade === gr ? 'active' : ''}" data-fgrade="${escapeHtml(gr)}">
                    <span>${escapeHtml(gr)}</span>
                    <span class="res-facet-count">${countByGrade(activeLevel, gr)}</span>
                  </button>
                `).join('')}
              </div>
            </div>

            <div class="res-facet-group">
              <div class="res-facet-title"><span>📚 ${escapeHtml(selectedLevelObj?.subjectLabel || 'Môn / Lĩnh vực')}</span></div>
              <div class="res-facet-list">
                <button type="button" class="res-facet-btn ${activeSubject === 'Tất cả' ? 'active' : ''}" data-fsubj="Tất cả">
                  <span>Tất cả môn học</span>
                  <span class="res-facet-count">${filtered.length}</span>
                </button>
                ${sidebarSubjectsToShow.map((sb) => `
                  <button type="button" class="res-facet-btn ${activeSubject === sb ? 'active' : ''}" data-fsubj="${escapeHtml(sb)}">
                    <span>${escapeHtml(sb)}</span>
                    <span class="res-facet-count">${countBySubject(sb)}</span>
                  </button>
                `).join('')}
                ${sortedSidebarSubjects.length > 8 ? `
                  <button type="button" id="res-side-more-subj" class="btn btn-ghost btn-sm mt-1" style="font-size:13.5px;justify-content:center;">
                    ${showAllFacetSubjects ? '▲ Thu gọn danh sách môn' : `▼ Xem thêm ${sortedSidebarSubjects.length - 8} môn...`}
                  </button>
                ` : ''}
              </div>
            </div>

            <div class="res-facet-group">
              <div class="res-facet-title"><span>🏷️ Trạng thái phí</span></div>
              <div class="res-facet-list">
                <button type="button" class="res-facet-btn ${filterPrice === 'Tất cả' ? 'active' : ''}" data-fprice="Tất cả">
                  <span>Tất cả</span>
                  <span class="res-facet-count">${countFree + countPaid}</span>
                </button>
                <button type="button" class="res-facet-btn ${filterPrice === 'Miễn phí' ? 'active' : ''}" data-fprice="Miễn phí">
                  <span>Miễn phí</span>
                  <span class="res-facet-count">${countFree}</span>
                </button>
                <button type="button" class="res-facet-btn ${filterPrice === 'Trả phí' ? 'active' : ''}" data-fprice="Trả phí">
                  <span>Gói nâng cao / Trả phí</span>
                  <span class="res-facet-count">${countPaid}</span>
                </button>
              </div>
            </div>

            <div class="res-facet-group">
              <div class="res-facet-title"><span>📄 Nhóm học liệu tiêu biểu</span></div>
              <div class="res-facet-list">
                <button type="button" class="res-facet-btn ${filterType === 'Tất cả' ? 'active' : ''}" data-ftype="Tất cả">
                  <span>Tất cả 28 nhóm</span>
                  <span class="res-facet-count">${activeLevel === 'Tất cả' ? visiblePool.length : countByLevel(activeLevel)}</span>
                </button>
                ${sidebarTypes.map((tp) => `
                  <button type="button" class="res-facet-btn ${filterType === tp ? 'active' : ''}" data-ftype="${escapeHtml(tp)}">
                    <span>${escapeHtml(tp)}</span>
                    <span class="res-facet-count">${countByType(tp)}</span>
                  </button>
                `).join('')}
              </div>
            </div>
          </aside>

          <!-- CỘT PHẢI: TỔNG QUAN KHO + TÌM KIẾM + LƯỚI THẺ 3 CỘT -->
          <div class="res-main-col">
            <!-- THANH TỔNG QUAN KHO HỌC LIỆU -->
            <div class="res-inventory-bar">
              <div style="font-size:15.5px;">
                <strong style="color:var(--orange-800);">Tổng quan kho:</strong> Đang hiển thị <strong>${filtered.length}</strong> / <strong>${visiblePool.length}</strong> học liệu đang phát hành
                ${activeLevel !== 'Tất cả' ? ` · <span class="badge badge-featured">${escapeHtml(activeLevel)}</span>` : ''}
                ${activeGrade !== 'Tất cả' ? ` <span class="badge badge-free">${escapeHtml(activeGrade)}</span>` : ''}
                ${activeSubject !== 'Tất cả' ? ` <span class="badge badge-new">${escapeHtml(activeSubject)}</span>` : ''}
              </div>
              <div class="flex gap-1 items-center">
                ${activeFilterCount ? `<button type="button" class="btn btn-secondary btn-sm" id="res-reset-filters">↺ Xóa bộ lọc (${activeFilterCount})</button>` : `<button type="button" class="btn btn-ghost btn-sm" id="res-reset-filters">↺ Làm mới</button>`}
              </div>
            </div>

            <!-- THANH TÌM KIẾM LỚN & BỘ LỌC ĐẦY ĐỦ 12 TIÊU CHÍ + SẮP XẾP + LƯỚI/DANH SÁCH -->
            <section class="card mb-3" style="border:2px solid var(--border-orange);border-radius:18px;padding:16px;">
              <div class="flex flex-wrap gap-2 items-center mb-2">
                <div class="search-input-wrap" style="flex:1;min-width:220px;">
                  <input type="search" id="res-search" class="form-control" style="font-size:16.5px;padding:10px 14px;" value="${escapeHtml(searchQ)}" placeholder="${escapeHtml(activeSearchPlaceholder)}" />
                </div>
                <select id="res-sort" class="form-select" style="width:180px;" aria-label="Sắp xếp học liệu">
                  <option value="newest" ${sortBy === 'newest' ? 'selected' : ''}>Sắp xếp: Mới nhất</option>
                  <option value="oldest" ${sortBy === 'oldest' ? 'selected' : ''}>Sắp xếp: Cũ nhất</option>
                  <option value="az" ${sortBy === 'az' ? 'selected' : ''}>Sắp xếp: Tên A–Z</option>
                  <option value="views" ${sortBy === 'views' ? 'selected' : ''}>Xem nhiều nhất</option>
                  <option value="downloads" ${sortBy === 'downloads' ? 'selected' : ''}>Tải nhiều nhất</option>
                </select>
                <div class="flex gap-1">
                  <button type="button" class="btn ${viewMode === 'grid' ? 'btn-primary' : 'btn-secondary'} btn-sm" id="res-view-grid" title="Chế độ dạng lưới">▦ Lưới</button>
                  <button type="button" class="btn ${viewMode === 'list' ? 'btn-primary' : 'btn-secondary'} btn-sm" id="res-view-list" title="Chế độ dạng danh sách">☰ Danh sách</button>
                </div>
                <button type="button" class="btn btn-gold btn-sm" id="res-toggle-adv">${showAdvancedFilters ? '▲ Thu gọn 12 bộ lọc' : '▼ 12 bộ lọc chi tiết'}</button>
              </div>

              <!-- HÀNG LỌC NHANH (ĐỒNG BỘ VỚI SIDEBAR) -->
              <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:8px;">
                <select id="rf-level" class="form-select">
                  <option value="Tất cả">Cấp học: Tất cả</option>
                  ${levels.map((l) => `<option value="${escapeHtml(l.name)}" ${activeLevel === l.name ? 'selected' : ''}>${escapeHtml(l.name)} (${countByLevel(l.name)})</option>`).join('')}
                </select>
                <select id="rf-grade" class="form-select">
                  <option value="Tất cả">Lớp / Độ tuổi: Tất cả</option>
                  ${gradeOptions.map((g) => `<option value="${escapeHtml(g)}" ${activeGrade === g ? 'selected' : ''}>${escapeHtml(g)}</option>`).join('')}
                </select>
                <select id="rf-subject" class="form-select">
                  <option value="Tất cả">Môn / Lĩnh vực: Tất cả</option>
                  ${subjectOptions.map((sb) => `<option value="${escapeHtml(sb)}" ${activeSubject === sb ? 'selected' : ''}>${escapeHtml(sb)}</option>`).join('')}
                </select>
                <select id="rf-type" class="form-select">
                  <option value="Tất cả">Loại học liệu (28)</option>
                  ${RESOURCE_TYPES.map((t) => `<option value="${escapeHtml(t)}" ${filterType === t ? 'selected' : ''}>${escapeHtml(t)}</option>`).join('')}
                </select>
                <select id="rf-price" class="form-select">
                  <option value="Tất cả" ${filterPrice === 'Tất cả' ? 'selected' : ''}>Phí: Tất cả</option>
                  <option value="Miễn phí" ${filterPrice === 'Miễn phí' ? 'selected' : ''}>Miễn phí</option>
                  <option value="Trả phí" ${filterPrice === 'Trả phí' ? 'selected' : ''}>Trả phí</option>
                </select>
              </div>

              ${showAdvancedFilters ? `
                <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;margin-top:8px;padding-top:10px;border-top:1px dashed var(--border-subtle);">
                  <select id="rf-book" class="form-select">
                    <option value="Tất cả">Bộ sách: Tất cả</option>
                    ${BOOK_SERIES_OPTIONS.map((b) => `<option value="${escapeHtml(b)}" ${filterBook === b ? 'selected' : ''}>${escapeHtml(b)}</option>`).join('')}
                  </select>
                  <select id="rf-sem" class="form-select">
                    <option value="Tất cả">Học kỳ: Tất cả</option>
                    ${SEMESTER_OPTIONS.map((sm) => `<option value="${escapeHtml(sm)}" ${filterSemester === sm ? 'selected' : ''}>${escapeHtml(sm)}</option>`).join('')}
                  </select>
                  <select id="rf-week" class="form-select">
                    <option value="Tất cả">Tuần học: Tất cả</option>
                    ${WEEK_OPTIONS.map((w) => `<option value="${escapeHtml(w)}" ${filterWeek === w ? 'selected' : ''}>${escapeHtml(w)}</option>`).join('')}
                  </select>
                  <select id="rf-topic" class="form-select">
                    <option value="Tất cả">Chủ đề: Tất cả</option>
                    ${topicOptions.map((tp) => `<option value="${escapeHtml(tp)}" ${filterTopic === tp ? 'selected' : ''}>${escapeHtml(tp)}</option>`).join('')}
                  </select>
                  <select id="rf-format" class="form-select">
                    <option value="Tất cả">Định dạng tệp: Tất cả</option>
                    ${formatOptions.map((f) => `<option value="${escapeHtml(f)}" ${filterFormat === f ? 'selected' : ''}>${escapeHtml(f)}</option>`).join('')}
                  </select>
                  <select id="rf-author" class="form-select">
                    <option value="Tất cả">Tác giả: Tất cả</option>
                    ${authorOptions.map((a) => `<option value="${escapeHtml(a)}" ${filterAuthor === a ? 'selected' : ''}>${escapeHtml(a)}</option>`).join('')}
                  </select>
                </div>
              ` : ''}
            </section>

            <!-- DANH SÁCH THẺ HỌC LIỆU (LƯỚI 3 CỘT HOẶC DANH SÁCH) -->
            ${filtered.length ? `
              <div class="${viewMode === 'list' ? 'res-list-stack' : 'res-grid-3'}" id="res-cards-grid">
                ${filtered.map((r) => renderResourceCard(r, taxonomy, admin, viewMode)).join('')}
              </div>
            ` : `
              <div class="card text-center" style="border:2px dashed var(--border-orange);border-radius:18px;padding:34px 16px;">
                <div style="font-size:20px;font-weight:700;color:var(--orange-700);margin-bottom:6px;">Chưa có học liệu phù hợp với bộ lọc đang chọn</div>
                <p class="text-muted mb-3">Bạn có thể bấm <strong>Xóa bộ lọc</strong> để xem toàn bộ kho hoặc bấm <strong>+ Tải học liệu lên</strong> để bổ sung ngay vào thư mục này.</p>
                <div class="flex gap-2 justify-center flex-wrap">
                  <button type="button" class="btn btn-secondary btn-sm" id="res-empty-reset">Xem tất cả học liệu</button>
                  <button type="button" class="btn btn-primary btn-sm" id="res-empty-upload">${iconSvg('upload', 15)} + Tải học liệu lên thư mục này</button>
                </div>
              </div>
            `}
          </div>
        </div>
      </div>
    `;

    bindDomainAppSection(container, { category: 'Kho Học liệu & Video', onChanged: render });

    // Wire events
    const triggerUpload = (focusFiles = false) => {
      if (!submitPerm.allowed) {
        showToast('Vui lòng đăng nhập bằng Tài khoản Google tại mục Tài khoản để gửi học liệu.', 'warning', 4500);
        return;
      }
      openResourceUploadModal({
        presetLevel: activeLevel !== 'Tất cả' ? activeLevel : '',
        presetGrade: activeGrade !== 'Tất cả' ? activeGrade : '',
        presetSubject: activeSubject !== 'Tất cả' ? activeSubject : '',
        focusFiles,
        onSaved: () => {
          resourceStorage.getQuotaStatus().then((q) => { quotaInfo = q; }).catch(() => {});
          render();
        }
      });
    };

    container.querySelector('#btn-top-upload-resource')?.addEventListener('click', () => triggerUpload(false));
    container.querySelector('#res-upload-in-folder')?.addEventListener('click', () => triggerUpload(false));
    container.querySelector('#res-empty-upload')?.addEventListener('click', () => triggerUpload(false));

    container.querySelector('#res-sync-cloud-btn')?.addEventListener('click', async () => {
      const resSync = await supabaseService.pullPublicCatalog();
      showToast(resSync?.ok ? `Đã đồng bộ kho học liệu mới nhất từ Supabase (${resSync.resourcesCount || 0} mục)!` : 'Không thể đồng bộ từ Supabase lúc này.', resSync?.ok ? 'success' : 'warning');
      render();
    });

    container.querySelectorAll('.res-explore-lvl-btn').forEach((b) => {
      b.addEventListener('click', () => {
        activeLevel = b.dataset.lvl;
        activeGrade = 'Tất cả';
        activeSubject = 'Tất cả';
        render();
        setTimeout(() => container.querySelector('#res-folder-explorer')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
      });
    });

    const backToAllLevels = () => {
      activeLevel = 'Tất cả';
      activeGrade = 'Tất cả';
      activeSubject = 'Tất cả';
      render();
    };
    container.querySelector('#res-show-all-levels')?.addEventListener('click', backToAllLevels);
    container.querySelector('#res-folder-back-btn')?.addEventListener('click', backToAllLevels);

    container.querySelectorAll('.res-grade-pill').forEach((b) => {
      b.addEventListener('click', () => { activeGrade = b.dataset.grade; render(); });
    });
    container.querySelectorAll('.res-subj-pill').forEach((b) => {
      b.addEventListener('click', () => { activeSubject = b.dataset.subj; render(); });
    });

    container.querySelector('#res-search')?.addEventListener('input', (e) => { searchQ = e.target.value; render(); });
    container.querySelector('#res-sort')?.addEventListener('change', (e) => { sortBy = e.target.value; render(); });
    container.querySelector('#res-view-grid')?.addEventListener('click', () => { viewMode = 'grid'; render(); });
    container.querySelector('#res-view-list')?.addEventListener('click', () => { viewMode = 'list'; render(); });
    container.querySelector('#res-toggle-adv')?.addEventListener('click', () => { showAdvancedFilters = !showAdvancedFilters; render(); });

    container.querySelector('#rf-level')?.addEventListener('change', (e) => { activeLevel = e.target.value; activeGrade = 'Tất cả'; activeSubject = 'Tất cả'; render(); });
    container.querySelector('#rf-grade')?.addEventListener('change', (e) => { activeGrade = e.target.value; render(); });
    container.querySelector('#rf-subject')?.addEventListener('change', (e) => { activeSubject = e.target.value; render(); });
    container.querySelector('#rf-type')?.addEventListener('change', (e) => { filterType = e.target.value; render(); });
    container.querySelector('#rf-price')?.addEventListener('change', (e) => { filterPrice = e.target.value; render(); });
    container.querySelector('#rf-book')?.addEventListener('change', (e) => { filterBook = e.target.value; render(); });
    container.querySelector('#rf-sem')?.addEventListener('change', (e) => { filterSemester = e.target.value; render(); });
    container.querySelector('#rf-week')?.addEventListener('change', (e) => { filterWeek = e.target.value; render(); });
    container.querySelector('#rf-topic')?.addEventListener('change', (e) => { filterTopic = e.target.value; render(); });
    container.querySelector('#rf-format')?.addEventListener('change', (e) => { filterFormat = e.target.value; render(); });
    container.querySelector('#rf-author')?.addEventListener('change', (e) => { filterAuthor = e.target.value; render(); });

    const resetAllFilters = () => {
      activeLevel = 'Tất cả'; activeGrade = 'Tất cả'; activeSubject = 'Tất cả';
      filterBook = 'Tất cả'; filterSemester = 'Tất cả'; filterWeek = 'Tất cả';
      filterTopic = 'Tất cả'; filterType = 'Tất cả'; filterFormat = 'Tất cả';
      filterAuthor = 'Tất cả'; filterPrice = 'Tất cả'; searchQ = '';
      render();
    };
    container.querySelector('#res-reset-filters')?.addEventListener('click', resetAllFilters);
    container.querySelector('#res-empty-reset')?.addEventListener('click', resetAllFilters);
    container.querySelector('#res-side-reset')?.addEventListener('click', resetAllFilters);

    // Sidebar faceted filter bindings
    container.querySelector('#res-mobile-sidebar-btn')?.addEventListener('click', () => {
      mobileSidebarOpen = !mobileSidebarOpen;
      render();
    });
    container.querySelector('#res-side-more-subj')?.addEventListener('click', () => {
      showAllFacetSubjects = !showAllFacetSubjects;
      render();
    });
    container.querySelectorAll('[data-flevel]').forEach((b) => {
      b.addEventListener('click', () => {
        activeLevel = b.dataset.flevel;
        activeGrade = 'Tất cả';
        activeSubject = 'Tất cả';
        render();
      });
    });
    container.querySelectorAll('[data-fgrade]').forEach((b) => {
      b.addEventListener('click', () => {
        activeGrade = b.dataset.fgrade;
        render();
      });
    });
    container.querySelectorAll('[data-fsubj]').forEach((b) => {
      b.addEventListener('click', () => {
        activeSubject = b.dataset.fsubj;
        render();
      });
    });
    container.querySelectorAll('[data-fprice]').forEach((b) => {
      b.addEventListener('click', () => {
        filterPrice = b.dataset.fprice;
        render();
      });
    });
    container.querySelectorAll('[data-ftype]').forEach((b) => {
      b.addEventListener('click', () => {
        filterType = b.dataset.ftype;
        render();
      });
    });

    // Card actions (User + Admin)
    const findRes = (id) => (store.getState().resources || []).find((x) => x.id === id);

    container.querySelectorAll('.rc-preview').forEach((b) => {
      b.addEventListener('click', () => {
        const item = findRes(b.dataset.id);
        if (item) openResourcePreviewModal(item, render);
      });
    });

    container.querySelectorAll('.rc-download').forEach((b) => {
      b.addEventListener('click', async () => {
        const item = findRes(b.dataset.id);
        if (item) {
          await downloadResourceFileOrLink(item, 0);
          render();
        }
      });
    });

    container.querySelectorAll('.rc-open').forEach((b) => {
      b.addEventListener('click', () => {
        const item = findRes(b.dataset.id);
        if (!item) return;
        const extLink = item.links?.[0]?.url || (/^https?:\/\//i.test(item.url || '') ? item.url : '');
        if (extLink) {
          store.incrementResourceView(item.id);
          window.open(extLink, '_blank', 'noopener,noreferrer');
          render();
        } else {
          openResourcePreviewModal(item, render);
        }
      });
    });

    container.querySelectorAll('.rc-fav').forEach((b) => {
      b.addEventListener('click', () => {
        const item = findRes(b.dataset.id);
        if (!item) return;
        const added = store.toggleFavorite({ id: item.id, name: item.title, category: `Kho học liệu · ${item.level}`, route: `#kho-hoc-lieu?level=${encodeURIComponent(item.level)}` });
        showToast(added ? `Đã lưu "${item.title}" vào Yêu thích.` : `Đã bỏ lưu "${item.title}".`, 'success');
        render();
      });
    });

    container.querySelectorAll('.rc-copy').forEach((b) => {
      b.addEventListener('click', () => {
        const item = findRes(b.dataset.id);
        if (!item) return;
        const link = item.links?.[0]?.url || (/^https?:\/\//i.test(item.url || '') ? item.url : `${window.location.href.split('#')[0]}#kho-hoc-lieu?id=${encodeURIComponent(item.id)}`);
        copyToClipboard(link, `Đã sao chép đường dẫn "${item.title}"!`);
      });
    });

    container.querySelectorAll('.rc-share').forEach((b) => {
      b.addEventListener('click', () => {
        const item = findRes(b.dataset.id);
        if (!item) return;
        const link = item.links?.[0]?.url || (/^https?:\/\//i.test(item.url || '') ? item.url : `${window.location.href.split('#')[0]}#kho-hoc-lieu?id=${encodeURIComponent(item.id)}`);
        openQrModal({ title: item.title, url: link, qrImageUrl: item.qrImageUrl || '', desc: item.desc });
      });
    });

    // Admin-only actions (strictly checked)
    if (admin) {
      container.querySelectorAll('.rc-edit').forEach((b) => {
        b.addEventListener('click', () => {
          const item = findRes(b.dataset.id);
          if (item) openResourceUploadModal({ editingResource: item, onSaved: render });
        });
      });

      container.querySelectorAll('.rc-replace').forEach((b) => {
        b.addEventListener('click', () => {
          const item = findRes(b.dataset.id);
          if (item) openResourceUploadModal({ editingResource: item, focusFiles: true, onSaved: render });
        });
      });

      container.querySelectorAll('.rc-move').forEach((b) => {
        b.addEventListener('click', () => {
          const item = findRes(b.dataset.id);
          if (item) openMoveResourceModal(item, render);
        });
      });

      container.querySelectorAll('.rc-dup').forEach((b) => {
        b.addEventListener('click', async () => {
          const item = findRes(b.dataset.id);
          if (!item) return;
          const copy = {
            ...JSON.parse(JSON.stringify(item)),
            id: 'res-' + Date.now(),
            title: `${item.title} (Bản sao)`,
            views: 0,
            downloads: 0,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toLocaleDateString('vi-VN')
          };
          store.update((st) => { st.resources.unshift(copy); });
          try { await supabaseService.adminUpsertResource(copy); } catch { /* ignore */ }
          showToast(`Đã nhân bản "${item.title}"!`, 'success');
          render();
        });
      });

      container.querySelectorAll('.rc-hide').forEach((b) => {
        b.addEventListener('click', async () => {
          let updated = null;
          store.update((st) => {
            const it = st.resources.find((x) => x.id === b.dataset.id);
            if (it) {
              it.status = it.status === 'hidden' ? 'published' : 'hidden';
              updated = { ...it };
            }
          });
          if (updated) {
            try { await supabaseService.adminUpsertResource(updated); } catch { /* ignore */ }
            showToast(updated.status === 'hidden' ? `Đã ẩn học liệu "${updated.title}".` : `Đã hiển thị lại "${updated.title}".`, 'info');
          }
          render();
        });
      });

      container.querySelectorAll('.rc-del').forEach((b) => {
        b.addEventListener('click', async () => {
          const item = findRes(b.dataset.id);
          if (!item) return;
          if (!confirm(`Bạn có chắc chắn muốn xóa học liệu "${item.title}"?`)) return;
          const snapshot = JSON.parse(JSON.stringify(item));
          store.update((st) => { st.resources = st.resources.filter((x) => x.id !== item.id); });
          try { await supabaseService.adminDeleteResource(item.id); } catch { /* ignore */ }
          undoManager.push({
            label: `Xóa học liệu "${snapshot.title}"`,
            restore: async () => {
              store.update((st) => { st.resources.unshift(snapshot); });
              try { await supabaseService.adminUpsertResource(snapshot); } catch { /* ignore */ }
            }
          });
          showToast(`Đã xóa học liệu "${item.title}". Bấm "↩ Hoàn tác" trên thanh đầu trang nếu muốn khôi phục!`, 'info', 4500);
          render();
        });
      });
    }

    // Handle deep link query params (?action=upload or ?id=res-...)
    if (!openedAutoAction) {
      openedAutoAction = true;
      if (params.action === 'upload') {
        setTimeout(() => triggerUpload(false), 80);
      } else if (params.id) {
        const target = findRes(params.id);
        if (target) setTimeout(() => openResourcePreviewModal(target, render), 80);
      }
    }
  }

  render();
}

function renderResourceCard(r, taxonomy, isAdmin, viewMode) {
  const lvlMeta = getLevelMeta(taxonomy, r.level);
  const cover = r.coverUrl || lvlMeta?.image || './assets/images/edu-digital.jpg';
  const isFav = store.isFavorite(r.id);
  const statusMap = {
    published: '',
    draft: '<span class="badge" style="background:#E5E7EB;color:#374151;">Bản nháp</span>',
    pending: '<span class="badge badge-featured">⏳ Chờ duyệt</span>',
    hidden: '<span class="badge" style="background:#FEE2E2;color:#991B1B;">Đã ẩn</span>'
  };
  const statusBadge = statusMap[r.status || 'published'] || '';
  const filesCount = (r.files || []).length;
  const linksCount = (r.links || []).length || (/^https?:\/\//i.test(r.url || '') ? 1 : 0);

  return `
    <article class="res-item-card ${viewMode === 'list' ? 'res-item-list' : ''}" data-res-id="${escapeHtml(r.id)}">
      <div class="res-item-thumb">
        <img src="${escapeHtml(cover)}" alt="${escapeHtml(r.title)}" loading="lazy" />
        <span class="res-item-price-tag ${r.isPaid ? 'paid' : 'free'}">${r.isPaid ? (r.price ? formatCurrency(r.price) : 'Trả phí') : 'Miễn phí'}</span>
        ${statusBadge ? `<div style="position:absolute;bottom:8px;left:8px;">${statusBadge}</div>` : ''}
      </div>

      <div class="res-item-body">
        <div class="flex flex-wrap gap-1 mb-1">
          <span class="badge badge-featured">${escapeHtml(normalizeLevelName(r.level))}</span>
          ${r.grade ? `<span class="badge" style="background:#FFF7ED;color:#9A3412;border:1px solid #FDBA74;">${escapeHtml(r.grade)}</span>` : ''}
          ${r.subject ? `<span class="badge" style="background:var(--surface-alt);color:var(--text-primary);border:1px solid var(--border-subtle);">${escapeHtml(r.subject)}</span>` : ''}
        </div>

        <h3 class="res-item-title">${escapeHtml(r.title)}</h3>
        <p class="res-item-desc">${escapeHtml(r.desc || '')}</p>

        <div class="res-item-meta">
          <span><strong>Loại:</strong> ${escapeHtml(r.resourceType || r.format || 'Học liệu')}</span>
          <span><strong>Tác giả:</strong> ${escapeHtml(r.author || 'AI MASTER 360')}</span>
          <span><strong>Định dạng:</strong> ${escapeHtml(r.format || 'Liên kết')} · ${escapeHtml(r.size || 'Liên kết ngoài')}</span>
          <span><strong>Cập nhật:</strong> ${escapeHtml(r.updatedAt || '')}</span>
          <span>👁 ${Number(r.views || 0)} xem · 📥 ${Number(r.downloads || 0)} tải${filesCount ? ` · 📎 ${filesCount} tệp` : ''}${linksCount ? ` · 🔗 ${linksCount} link` : ''}</span>
        </div>

        <div class="res-item-actions">
          <button type="button" class="btn btn-primary btn-sm rc-preview" data-id="${escapeHtml(r.id)}">${iconSvg('eye', 14)} Xem trước</button>
          <button type="button" class="btn btn-gold btn-sm rc-download" data-id="${escapeHtml(r.id)}">${iconSvg('download', 14)} Tải xuống</button>
          <button type="button" class="btn btn-secondary btn-sm rc-open" data-id="${escapeHtml(r.id)}">${iconSvg('external', 14)} Mở</button>
          <button type="button" class="tool-icon-action ${isFav ? 'favorited' : ''} rc-fav" data-id="${escapeHtml(r.id)}" title="Lưu yêu thích">${isFav ? iconSvg('heartFilled', 16) : iconSvg('heart', 16)}</button>
          <button type="button" class="tool-icon-action rc-copy" data-id="${escapeHtml(r.id)}" title="Sao chép đường dẫn">${iconSvg('copy', 16)}</button>
          <button type="button" class="tool-icon-action rc-share" data-id="${escapeHtml(r.id)}" title="Chia sẻ & Mã QR">${iconSvg('share', 16)}</button>
        </div>

        ${isAdmin ? `
          <div class="res-admin-bar">
            <span style="font-size:12.5px;font-weight:700;color:#9A3412;">Quản trị:</span>
            <button type="button" class="btn btn-ghost btn-sm rc-edit" data-id="${escapeHtml(r.id)}">Sửa</button>
            <button type="button" class="btn btn-ghost btn-sm rc-replace" data-id="${escapeHtml(r.id)}">Thay tệp</button>
            <button type="button" class="btn btn-ghost btn-sm rc-move" data-id="${escapeHtml(r.id)}">Di chuyển</button>
            <button type="button" class="btn btn-ghost btn-sm rc-dup" data-id="${escapeHtml(r.id)}">Nhân bản</button>
            <button type="button" class="btn btn-ghost btn-sm rc-hide" data-id="${escapeHtml(r.id)}">${r.status === 'hidden' ? 'Hiện lại' : 'Ẩn'}</button>
            <button type="button" class="btn btn-danger btn-sm rc-del" data-id="${escapeHtml(r.id)}">Xóa</button>
          </div>
        ` : ''}
      </div>
    </article>
  `;
}
