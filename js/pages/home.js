/**
 * AI MASTER 360 - Homepage (Redesigned Scientific Layout, Interactive Search/Category/Favorites Filter,
 * Unified SVG Icons & Bespoke Illustrations for Every Major Ecosystem Pillar)
 */
import { store } from '../store.js';
import {
  FEATURED_ECOSYSTEM_TOOLS, TEACHER_AI_TOOLS, ADMIN_ASSISTANTS,
  RANDOM_GAMES, REVIEW_GAMES, CLASSROOM_UTILITIES, CATEGORY_HASHTAGS
} from '../data/catalog.js';
import { renderToolCard, bindToolCardEvents, launchTool } from '../components/toolCard.js';
import { escapeHtml, formatCurrency, copyToClipboard, showToast, launchFireworks, openModal } from '../utils/ui.js';
import { iconSvg } from '../utils/icons.js';
import { soundEngine } from '../utils/audio.js';
import { exportWordDoc } from '../utils/export.js';
import { exportPlainDocx } from '../utils/docx.js';
import { getPrimaryExternalLink, getItemVideoUrl, openQrModal, openVideoModal } from '../utils/portalMedia.js';
import { openUpgradeModal } from '../components/pricingModal.js';
import { openToolRequestModal } from '../components/toolRequestModal.js';
import { normalizeLevelName } from '../data/resourceTaxonomy.js';
import { isAppLinkAdmin, openAdminAppLinkModal } from '../components/domainAppHub.js';
import { openResourceUploadModal } from '../components/resourceModals.js';
import { supabaseService } from '../services/supabaseClient.js';
import { undoManager } from '../utils/undoManager.js';

function renderLiveTrialSectionHtml(siteConfig, isAdmin = false, coverMode = true) {
  if (siteConfig.guestTrialConfig?.enabled === false) return '';
  return `
    <!-- KHU VỰC TRẢI NGHIỆM TRỰC TIẾP ĐẶT ĐẦU TIÊN (NHÌN THẤY & DÙNG THỬ NGAY KHI TRUY CẬP) -->
    <section class="section-block" id="sec-live-trial" style="padding-top:10px;padding-bottom:16px;">
      <div class="card" style="border:2.5px solid var(--orange-600);border-radius:20px;background:linear-gradient(180deg,#FFF7ED 0%,#FFFFFF 42%,#FFFBEB 100%);box-shadow:0 12px 28px rgba(194,65,12,0.14);">
        <div class="flex justify-between items-center flex-wrap gap-2 mb-2">
          <div>
            <div class="flex items-center gap-2 flex-wrap mb-1">
              <span class="badge badge-free" style="font-size:14px;padding:5px 12px;">
                ${iconSvg('play', 13)} ${escapeHtml(siteConfig.guestTrialConfig?.badgeText || 'Trải nghiệm ngay lập tức – Miễn phí · Không cần đăng nhập')}
              </span>
              <span class="badge badge-featured" style="font-size:13.5px;">${escapeHtml(siteConfig.brandName || 'AI MASTER 360')}</span>
            </div>
            <h2 class="section-title" style="margin:2px 0;font-size:clamp(22px,2.4vw,28px);">${escapeHtml(siteConfig.guestTrialConfig?.headline || 'Trải nghiệm trực tiếp AI MASTER 360 ngay trong 30 giây')}</h2>
            <p class="section-subtitle" style="margin:0;font-size:15.5px;">${escapeHtml(siteConfig.guestTrialConfig?.subtitle || 'Chơi thử Vòng quay gọi tên, soạn Giáo án GDPT 2018, thử Công văn A4 chuẩn NĐ 30 xuất DOCX thật hoặc khám phá AI & Quản trị ngay bên dưới.')}</p>
          </div>
          <div class="flex flex-wrap gap-2">
            <a href="${coverMode ? '#sec-cover-hub' : '#sec-discovery'}" class="btn btn-secondary btn-sm">${iconSvg('external', 14)} Kho Link &amp; Công cụ</a>
            <a href="#kho-hoc-lieu" class="btn btn-gold btn-sm">${iconSvg('folder', 14)} Kho Học liệu 4 Cấp</a>
            <button type="button" id="trial-upgrade-btn" class="btn btn-gold btn-sm" style="border-color:var(--orange-600);">${iconSvg('award', 14)} Mua phần mềm (VietQR)</button>
            ${isAdmin
              ? `<button type="button" id="trial-admin-upload-app" class="btn btn-primary btn-sm">${iconSvg('upload', 14)} + Tải Link App (Admin)</button>`
              : `<a href="#tai-khoan" class="btn btn-primary btn-sm">${iconSvg('user', 14)} Đăng nhập Google</a>`}
          </div>
        </div>

        <div class="tabs-bar" id="trial-tabs" style="margin-top:10px;margin-bottom:10px;">
          <button type="button" class="tab-btn active" data-trtab="wheel">${iconSvg('gamepad', 15)} 1. Chơi thử Vòng quay lớp học</button>
          <button type="button" class="tab-btn" data-trtab="lesson">${iconSvg('book', 15)} 2. Thử soạn Giáo án GDPT 2018</button>
          <button type="button" class="tab-btn" data-trtab="doc">${iconSvg('building', 15)} 3. Thử Công văn A4 &amp; Xuất DOCX</button>
          <button type="button" class="tab-btn" data-trtab="ai">${iconSvg('sparkles', 15)} 4. Xem mẫu AI &amp; Quản trị</button>
        </div>

        <div id="trial-stage" class="mt-2"></div>
      </div>
    </section>
  `;
}

function bindLiveTrialSection(container) {
  const trialStage = container.querySelector('#trial-stage');
  if (!trialStage) return;

  let activeTrialTab = 'wheel';
  let spinning = false;
  let demoStudents = ['Nguyễn Minh Anh', 'Trần Gia Bảo', 'Lê Ngọc Hân', 'Phạm Quốc Huy', 'Hoàng Thảo Nhi', 'Vũ Đức Khang', 'Đỗ Bảo Châu', 'Bùi Quang Minh'];

  function renderTrialStage() {
    container.querySelectorAll('[data-trtab]').forEach((b) => b.classList.toggle('active', b.dataset.trtab === activeTrialTab));

    if (activeTrialTab === 'wheel') {
      trialStage.innerHTML = `
        <div class="grid-2" style="align-items:center;">
          <div class="card-soft text-center" style="background:#FFFFFF;border:1.5px solid var(--border-orange);padding:18px;">
            <div style="font-size:15px;color:var(--text-muted);margin-bottom:6px;">Kết quả quay thử trực tiếp (Có âm thanh &amp; pháo hoa)</div>
            <div id="tr-wheel-result" style="font-size:26px;font-weight:700;color:var(--orange-700);min-height:46px;padding:10px 14px;border-radius:12px;background:#FFF7ED;border:2px dashed var(--orange-400);margin-bottom:14px;">Sẵn sàng quay gọi tên!</div>
            <div class="flex flex-wrap gap-2 justify-center">
              <button type="button" class="btn btn-primary" id="tr-spin-btn">${iconSvg('play', 16)} Quay thử ngay</button>
              <a href="#tro-choi?game=vong-quay" class="btn btn-gold">${iconSvg('gamepad', 16)} Mở toàn màn hình 14 Trò chơi</a>
            </div>
          </div>
          <div>
            <label class="form-label">Thử sửa danh sách học sinh của bạn (mỗi tên 1 dòng):</label>
            <textarea id="tr-wheel-names" class="form-textarea" style="min-height:120px;">${escapeHtml(demoStudents.join('\n'))}</textarea>
            <div class="text-muted mt-1" style="font-size:14.5px;">✓ Chạy trực tiếp 100% trên trình duyệt · ✓ Không cần đăng nhập · ✓ Xuất bản HTML chơi khi mất mạng.</div>
          </div>
        </div>
      `;
      trialStage.querySelector('#tr-spin-btn')?.addEventListener('click', () => {
        if (spinning) return;
        const names = trialStage.querySelector('#tr-wheel-names').value.split('\n').map((x) => x.trim()).filter(Boolean);
        if (!names.length) { showToast('Vui lòng nhập ít nhất 1 tên học sinh!', 'warning'); return; }
        demoStudents = names;
        spinning = true;
        const box = trialStage.querySelector('#tr-wheel-result');
        let ticks = 0;
        const timer = setInterval(() => {
          ticks++;
          const pick = names[Math.floor(Math.random() * names.length)];
          if (box) box.textContent = pick;
          soundEngine.playWheelClick();
          if (ticks >= 16) {
            clearInterval(timer);
            spinning = false;
            const winner = names[Math.floor(Math.random() * names.length)];
            if (box) box.textContent = `🎉 ${winner}`;
            soundEngine.playVictory();
            launchFireworks(1600);
            showToast(`Chúc mừng ${winner} được gọi tên!`, 'success');
          }
        }, 75);
      });
    } else if (activeTrialTab === 'lesson') {
      trialStage.innerHTML = `
        <div class="grid-2" style="align-items:start;">
          <div>
            <div class="grid-2">
              <div class="form-group"><label class="form-label">Khối lớp</label><input type="text" id="tr-ls-grade" class="form-control" value="Lớp 7" /></div>
              <div class="form-group"><label class="form-label">Môn học</label><input type="text" id="tr-ls-subj" class="form-control" value="Khoa học tự nhiên" /></div>
            </div>
            <div class="form-group"><label class="form-label">Tên bài dạy thử nghiệm</label><input type="text" id="tr-ls-topic" class="form-control" value="Tốc độ và đo tốc độ" /></div>
            <div class="flex flex-wrap gap-2">
              <button type="button" class="btn btn-primary btn-sm" id="tr-ls-gen">${iconSvg('sparkles', 15)} Tạo nhanh Giáo án mẫu</button>
              <button type="button" class="btn btn-gold btn-sm" id="tr-ls-word">${iconSvg('download', 15)} Tải thử Word (.doc)</button>
              <a href="#giao-duc-so" class="btn btn-secondary btn-sm">Mở đầy đủ 15 Trợ lý Giáo viên</a>
            </div>
          </div>
          <div id="tr-ls-out" contenteditable="true" style="background:#FFFFFF;color:#1F1610;border:1.5px solid var(--border-orange);border-radius:12px;padding:16px;min-height:185px;font-size:15.5px;line-height:1.55;">
            <strong style="color:#C2410C;">KẾ HOẠCH BÀI DẠY MẪU – KHOA HỌC TỰ NHIÊN (LỚP 7)</strong><br/>
            <strong>Bài dạy:</strong> Tốc độ và đo tốc độ (Chuẩn GDPT 2018 – Công văn 5512)<br/>
            <strong>1. Hoạt động Khởi động (5 phút):</strong> Tình huống thực tế so sánh chuyển động nhanh – chậm.<br/>
            <strong>2. Hình thành kiến thức:</strong> Công thức <em>v = s / t</em>, đơn vị đo tốc độ và thực hành đo bằng đồng hồ bấm giây.<br/>
            <strong>3. Luyện tập – Vận dụng:</strong> Phiếu học tập phân hóa + trò chơi Rung chuông vàng củng cố cuối tiết.
          </div>
        </div>
      `;
      trialStage.querySelector('#tr-ls-gen')?.addEventListener('click', () => {
        const g = trialStage.querySelector('#tr-ls-grade').value.trim() || 'Lớp 7';
        const s = trialStage.querySelector('#tr-ls-subj').value.trim() || 'Môn học';
        const t = trialStage.querySelector('#tr-ls-topic').value.trim() || 'Chủ đề bài học';
        trialStage.querySelector('#tr-ls-out').innerHTML = `
          <strong style="color:#C2410C;">KẾ HOẠCH BÀI DẠY MẪU – ${escapeHtml(s.toUpperCase())} (${escapeHtml(g.toUpperCase())})</strong><br/>
          <strong>Chủ đề:</strong> ${escapeHtml(t)} · <em>Bộ sách GDPT 2018</em><br/>
          <strong>I. Mục tiêu:</strong> Nắm vững kiến thức trọng tâm bài "${escapeHtml(t)}", phát triển năng lực tự học, hợp tác nhóm và vận dụng thực tiễn.<br/>
          <strong>II. Tiến trình 4 hoạt động:</strong> (1) Khởi động bằng trò chơi tương tác → (2) Khám phá kiến thức mới → (3) Luyện tập qua phiếu nhóm → (4) Vận dụng mở rộng.<br/>
          <em>(Bạn có thể nhấp trực tiếp vào khung này để sửa chữ rồi bấm "Tải thử Word (.doc)")</em>
        `;
        showToast('Đã tạo nhanh Giáo án mẫu chuẩn GDPT 2018!', 'success');
      });
      trialStage.querySelector('#tr-ls-word')?.addEventListener('click', () => {
        const t = trialStage.querySelector('#tr-ls-topic').value.trim() || 'giao-an-mau';
        exportWordDoc(`AI-MASTER-360-Giao-an-${t.replace(/\s+/g, '-')}.doc`, t, trialStage.querySelector('#tr-ls-out').innerHTML);
        store.recordDownload();
        showToast('Đã tải thử tệp Word (.doc) chuẩn Times New Roman!', 'success');
      });
    } else if (activeTrialTab === 'doc') {
      trialStage.innerHTML = `
        <div class="grid-2" style="align-items:start;">
          <div>
            <div class="form-group"><label class="form-label">Đơn vị ban hành</label><input type="text" id="tr-doc-org" class="form-control" value="TRƯỜNG THCS NGUYỄN DU" /></div>
            <div class="form-group"><label class="form-label">Trích yếu Công văn / Thông báo</label><input type="text" id="tr-doc-sub" class="form-control" value="V/v tổ chức chuyên đề ứng dụng AI MASTER 360 trong giảng dạy" /></div>
            <div class="flex flex-wrap gap-2">
              <button type="button" class="btn btn-primary btn-sm" id="tr-doc-upd">${iconSvg('eye', 15)} Cập nhật bản xem trước A4</button>
              <button type="button" class="btn btn-gold btn-sm" id="tr-doc-docx">${iconSvg('download', 15)} Tải thử file .DOCX thật</button>
              <a href="#hanh-chinh?tab=editor" class="btn btn-secondary btn-sm">Mở Trình A4 hai cột (22 mẫu)</a>
            </div>
          </div>
          <div id="tr-doc-a4" style="background:#FFFFFF;color:#1F1610;border:1.5px solid var(--border-orange);border-radius:12px;padding:18px;font-size:15px;line-height:1.55;">
            <div style="display:flex;justify-content:space-between;text-align:center;font-size:13.5px;margin-bottom:8px;gap:10px;">
              <div style="flex:1;">UBND HUYỆN / PHÒNG GD&amp;ĐT<br/><strong id="tr-a4-org">TRƯỜNG THCS NGUYỄN DU</strong><br/>Số: .../CV-THCS</div>
              <div style="flex:1.2;"><strong>CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</strong><br/><strong>Độc lập - Tự do - Hạnh phúc</strong><br/><em>Ngày ... tháng ... năm 2026</em></div>
            </div>
            <p style="margin:6px 0;"><strong id="tr-a4-sub">V/v tổ chức chuyên đề ứng dụng AI MASTER 360 trong giảng dạy</strong></p>
            <p style="margin:6px 0;text-align:justify;">Thực hiện kế hoạch nhiệm vụ năm học, đơn vị đề nghị các tổ chuyên môn triển khai ứng dụng công cụ giảng dạy số và báo cáo kết quả thực hiện đúng thời hạn quy định./.</p>
          </div>
        </div>
      `;
      const syncA4 = () => {
        const org = trialStage.querySelector('#tr-doc-org').value.trim() || 'ĐƠN VỊ BAN HÀNH';
        const sub = trialStage.querySelector('#tr-doc-sub').value.trim() || 'V/v triển khai công tác chuyên môn';
        trialStage.querySelector('#tr-a4-org').textContent = org.toUpperCase();
        trialStage.querySelector('#tr-a4-sub').textContent = sub;
      };
      trialStage.querySelector('#tr-doc-upd')?.addEventListener('click', () => { syncA4(); showToast('Đã cập nhật bản xem trước A4 chuẩn Nghị định 30!', 'success'); });
      trialStage.querySelector('#tr-doc-docx')?.addEventListener('click', () => {
        syncA4();
        exportPlainDocx('AI-MASTER-360-Cong-van-mau.docx', trialStage.querySelector('#tr-a4-sub').textContent, trialStage.querySelector('#tr-doc-a4').innerText);
        store.recordDownload();
        showToast('Đã xuất thử tệp Word .DOCX thật chuẩn Times New Roman!', 'success');
      });
    } else {
      trialStage.innerHTML = `
        <div class="grid-3">
          <div class="card-soft" style="background:#FFFFFF;">
            <h4 style="color:var(--orange-700);margin-bottom:6px;">✨ Trợ lý AI Gemini Trực tiếp</h4>
            <p style="font-size:15.5px;">Sinh giáo án, đề thi, công văn trực tiếp trong web qua Cloudflare Proxy hoặc dùng thử ngay bằng Gemini API Key miễn phí cá nhân (BYOK).</p>
            <a href="#cong-cu-ai?tab=live-ai" class="btn btn-primary btn-sm">Mở Studio AI Gemini</a>
          </div>
          <div class="card-soft" style="background:#FFFFFF;">
            <h4 style="color:var(--orange-700);margin-bottom:6px;">💼 10 Nghiệp vụ Văn phòng AI</h4>
            <p style="font-size:15.5px;">Tham mưu văn bản 7 bước, chấm điểm &amp; sửa lỗi văn bản (/100), xử lý văn bản đến, gộp bảng Excel và Thư ký cuộc họp thông minh.</p>
            <a href="#tro-ly-van-phong-ai" class="btn btn-gold btn-sm">Dùng thử Văn phòng AI</a>
          </div>
          <div class="card-soft" style="background:#FFFFFF;">
            <h4 style="color:var(--orange-700);margin-bottom:6px;">🏫 Quản trị Nhà trường Số</h4>
            <p style="font-size:15.5px;">8 phân hệ chuyên sâu cho Ban Giám hiệu: kế hoạch năm học, nhân sự, thi đua khen thưởng, kiểm định chất lượng và cơ sở vật chất.</p>
            <a href="#quan-tri-nha-truong" class="btn btn-secondary btn-sm">Xem Quản trị Nhà trường</a>
          </div>
        </div>
      `;
    }
  }

  container.querySelector('#trial-upgrade-btn')?.addEventListener('click', () => {
    openUpgradeModal('Sau khi trải nghiệm dùng thử, Thầy/Cô có thể chọn Gói Theo Năm hoặc Gói Vĩnh viễn và quét mã VietQR BIDV để kích hoạt ngay.');
  });

  container.querySelectorAll('[data-trtab]').forEach((b) => {
    b.addEventListener('click', () => {
      activeTrialTab = b.dataset.trtab;
      renderTrialStage();
    });
  });
  renderTrialStage();
}

function renderCoverPortalHome(container, state, publishedCustomTools) {
  let filterCat = 'Tất cả';
  let filterTag = '';
  let sortMode = 'popular'; // 'popular' | 'newest' | 'az'
  let searchQ = '';
  let showAllCoverItems = false;
  const { siteConfig, resources, announcements } = state;
  const isAdmin = isAppLinkAdmin();
  const mCfg = siteConfig.membershipConfig || {};

  const publishedRes = (resources || []).filter((r) => (r.status || 'published') === 'published');
  const countLvlRes = (lvl) => publishedRes.filter((r) => normalizeLevelName(r.level) === lvl).length;

  const featuredBuiltinItems = FEATURED_ECOSYSTEM_TOOLS.map((ft) => ({
    ...ft,
    isBuiltin: true
  }));

  // Build unified Link · QR · Video items from Admin-published customTools + Built-in Ecosystem Tools + Resources
  const resourceCoverCards = publishedRes
    .map((r) => ({
      id: r.id,
      name: r.title,
      desc: r.desc,
      category: 'Kho Học liệu & Video',
      level: r.level,
      format: r.format,
      tags: [`#${normalizeLevelName(r.level) || 'Học liệu'}`, ...(r.videoUrl ? ['#Video bài giảng'] : [])],
      avatarUrl: r.coverUrl || './assets/images/logo.nhat.jpg',
      titleColor: '#C2410C',
      websiteUrl: r.links?.[0]?.url || (/^https?:\/\//i.test(r.url || '') ? r.url : ''),
      youtubeUrl: r.videoUrl || (/youtu\.?be|drive\.google\.com\/file/i.test(r.url || '') ? r.url : ''),
      qrImageUrl: r.qrImageUrl || '',
      route: !/^https?:\/\//i.test(r.url || '') ? (`#kho-hoc-lieu?id=${encodeURIComponent(r.id)}`) : '',
      externalUrl: r.links?.[0]?.url || (/^https?:\/\//i.test(r.url || '') ? r.url : ''),
      toolKind: (r.links?.[0]?.url || /^https?:\/\//i.test(r.url || '')) ? 'external-link' : 'internal',
      mode: (r.links?.[0]?.url || /^https?:\/\//i.test(r.url || '')) ? 'external' : 'browser',
      badges: [r.isPaid ? 'Trả phí' : 'Miễn phí', normalizeLevelName(r.level) || 'Học liệu'],
      isResource: true
    }));

  const allCoverItems = [...publishedCustomTools, ...featuredBuiltinItems, ...resourceCoverCards];

  const coverPillars = [
    {
      cat: 'Giáo dục số',
      title: '1. Giáo dục số & Giảng dạy',
      desc: 'Tập hợp link Giáo án GDPT 2018, Ma trận đề thi CV 7991, Slide bài giảng, Góc Mầm non và học liệu chủ nhiệm.',
      image: './assets/images/edu-digital.jpg',
      svg: 'book',
      route: '#giao-duc-so'
    },
    {
      cat: 'Hành chính',
      title: '2. Hành chính – Chuẩn NĐ 30',
      desc: 'Link mẫu công văn, tờ trình, quyết định, biên bản chuẩn Nghị định 30/2020/NĐ-CP và kho văn bản pháp quy.',
      image: './assets/images/admin-office.jpg',
      svg: 'building',
      route: '#hanh-chinh'
    },
    {
      cat: 'Trợ lý Văn phòng AI',
      title: '3. Trợ lý Văn phòng AI',
      desc: 'Kho liên kết trợ lý tham mưu văn bản, xử lý công văn đến, tổng hợp báo cáo Excel và thư ký cuộc họp.',
      image: './assets/images/office-ai-school.jpg',
      svg: 'briefcase',
      route: '#tro-ly-van-phong-ai'
    },
    {
      cat: 'Quản trị nhà trường',
      title: '4. Quản trị Nhà trường Số',
      desc: 'Hệ thống biểu mẫu Ban Giám hiệu, kế hoạch năm học, kiểm định chất lượng, nhân sự và sổ văn thư.',
      image: './assets/images/office-ai-school.jpg',
      svg: 'school',
      route: '#quan-tri-nha-truong'
    },
    {
      cat: 'Công cụ AI',
      title: '5. Công cụ AI · Gem · Prompt',
      desc: 'Đường dẫn trực tiếp tới Google AI Studio, Gemini Gem, ChatGPT, Canva AI, tạo ảnh & video bài giảng.',
      image: './assets/images/ai-studio-resources.jpg',
      svg: 'sparkles',
      route: '#cong-cu-ai'
    },
    {
      cat: 'Trò chơi & Tiện ích',
      title: '6. Trò chơi & Tiện ích Lớp học',
      desc: 'Kho trò chơi tương tác, vòng quay gọi tên, Quizizz, Wordwall, tệp HTML chạy ngoại tuyến và tiện ích máy chiếu.',
      image: './assets/images/games-classroom.jpg',
      svg: 'gamepad',
      route: '#tro-choi'
    },
    {
      cat: 'Kho Học liệu & Video',
      title: '7. Kho Học liệu · Mã QR · Video',
      desc: 'Kho Google Drive, Video YouTube tập huấn, tệp PDF/Word/PPT chia sẻ qua đường dẫn và Mã QR quét nhanh.',
      image: './assets/images/ai-studio-resources.jpg',
      svg: 'folder',
      route: '#kho-hoc-lieu'
    }
  ];

  const coverCategories = [
    'Tất cả',
    'Giáo dục số',
    'Hành chính',
    'Trợ lý Văn phòng AI',
    'Quản trị nhà trường',
    'Công cụ AI',
    'Trò chơi & Tiện ích',
    'Kho Học liệu & Video',
    'Yêu thích'
  ];

  const countForCat = (cat) => allCoverItems.filter((it) => {
    const tc = (it.category || '').toLowerCase();
    if (cat === 'Trò chơi & Tiện ích') return tc.includes('trò chơi') || tc.includes('lớp học') || tc.includes('tiện ích');
    if (cat === 'Kho Học liệu & Video') return it.isResource || tc.includes('học liệu') || tc.includes('tài nguyên') || tc.includes('video');
    return tc.includes(cat.toLowerCase());
  }).length;

  const videoCount = allCoverItems.filter((it) => Boolean(getItemVideoUrl(it))).length;

  container.innerHTML = `
    <div class="container">
      ${renderLiveTrialSectionHtml(siteConfig, isAdmin, true)}

      <!-- BÌA CHÍNH HỆ SINH THÁI AI MASTER 360 -->
      <section class="hero-banner hero-banner-photo" aria-label="Bìa chính hệ sinh thái AI MASTER 360">
        <img class="hero-bg-img" src="${escapeHtml(siteConfig.heroBannerUrl || './assets/images/hero-ecosystem.jpg?v=2')}" alt="" aria-hidden="true" />
        <div class="hero-grid hero-grid-photo">
          <div class="hero-content-panel">
            <div class="hero-pill hero-pill-warm">${iconSvg('sparkles', 16)} ${escapeHtml(siteConfig.brandName)} · Bìa Cổng Link · Mã QR · Video</div>
            <h1 class="hero-title hero-title-warm">${escapeHtml(siteConfig.heroTitle || 'CỔNG HỆ SINH THÁI GIÁO DỤC – HÀNH CHÍNH – AI')}</h1>
            <div class="hero-slogan hero-slogan-warm">${escapeHtml(siteConfig.slogan)}</div>
            <p class="hero-desc hero-desc-warm">
              ${escapeHtml(siteConfig.heroMessage || 'Cổng bìa tập trung toàn bộ đường dẫn ứng dụng AI, kho học liệu Google Drive, Video hướng dẫn và Mã QR truy cập nhanh cho giáo viên & cán bộ Việt Nam.')}
            </p>

            <!-- KHUNG TÌM NHU CẦU 1 CHẠM + GỢI Ý TRỰC TIẾP (LIVE AUTOCOMPLETE) -->
            <div style="position:relative;">
              <form id="hero-intent-form" class="hero-intent-bar" role="search">
                <span style="color:var(--orange-600);display:inline-flex;">${iconSvg('search', 18)}</span>
                <input type="search" id="hero-intent-input" placeholder="Tìm nhanh: Năng lực số, SKKN, Hiệu trưởng, Đề 7991, Công văn A4, Vòng quay..." autocomplete="off" />
                <button type="submit" class="btn btn-primary btn-sm" style="border-radius:11px;padding:8px 14px;">Tìm ngay</button>
              </form>
              <div id="hero-autocomplete" class="live-autocomplete-menu" style="display:none;" role="listbox" aria-label="Gợi ý tìm kiếm nhanh"></div>
            </div>

            <!-- 4 NÚT CHỌN NHANH CẤP HỌC -->
            <div class="hero-level-pills" aria-label="Chọn nhanh cấp học">
              <a href="#kho-hoc-lieu?level=${encodeURIComponent('Mầm non')}" class="hero-level-pill">Mầm non <span class="hero-level-pill-count">${countLvlRes('Mầm non')}</span></a>
              <a href="#kho-hoc-lieu?level=${encodeURIComponent('Tiểu học')}" class="hero-level-pill">Tiểu học <span class="hero-level-pill-count">${countLvlRes('Tiểu học')}</span></a>
              <a href="#kho-hoc-lieu?level=${encodeURIComponent('THCS')}" class="hero-level-pill">THCS <span class="hero-level-pill-count">${countLvlRes('THCS')}</span></a>
              <a href="#kho-hoc-lieu?level=${encodeURIComponent('THPT')}" class="hero-level-pill">THPT <span class="hero-level-pill-count">${countLvlRes('THPT')}</span></a>
            </div>

            <div class="hero-cta-row" style="gap:8px;">
              <a href="#sec-cover-hub" class="btn btn-primary btn-sm">${iconSvg('external', 15)} Khám phá Kho Link &amp; QR</a>
              <a href="#kho-hoc-lieu" class="btn btn-gold btn-sm">${iconSvg('folder', 15)} Kho Học liệu Số</a>
              ${isAdmin
                ? `<button type="button" id="hero-admin-upload-app" class="btn btn-secondary btn-sm" style="border-color:#C2410C;color:#C2410C;">${iconSvg('upload', 15)} + Tải Link App (Admin)</button>`
                : `<a href="#cua-hang" class="btn btn-secondary btn-sm">${iconSvg('award', 15)} Gói Năm / Vĩnh viễn</a>`}
            </div>
          </div>

          <div class="hero-mobile-art">
            <img src="${escapeHtml(siteConfig.heroBannerUrl || './assets/images/hero-ecosystem.jpg?v=2')}" alt="Bìa hệ sinh thái AI MASTER 360" />
          </div>
        </div>

        <div class="hero-stats">
          <div class="hero-stat-item">
            <div class="hero-stat-num">7</div>
            <div class="hero-stat-label">Chuyên mục Hệ sinh thái</div>
          </div>
          <div class="hero-stat-item">
            <div class="hero-stat-num">${publishedCustomTools.length}</div>
            <div class="hero-stat-label">Link &amp; Ứng dụng ngoài đã đăng</div>
          </div>
          <div class="hero-stat-item">
            <div class="hero-stat-num">${publishedRes.length}</div>
            <div class="hero-stat-label">Học liệu Link · QR · Video</div>
          </div>
          <div class="hero-stat-item">
            <div class="hero-stat-num">${videoCount > 0 ? videoCount : 'QR'}</div>
            <div class="hero-stat-label">${videoCount > 0 ? 'Video học liệu & hướng dẫn' : 'Tự tạo Mã QR mọi đường dẫn'}</div>
          </div>
        </div>
      </section>

      ${announcements?.length ? `
      <div class="card-soft mb-3 flex justify-between items-center flex-wrap gap-2" style="background:linear-gradient(90deg,#FFF7ED,#FEF3C7);border:1.5px solid var(--border-orange);">
        <div class="flex items-center gap-2">
          <span class="badge badge-featured">${iconSvg('bell', 13)} Thông báo mới</span>
          <strong>${escapeHtml(announcements[0].title)}</strong>
          <span class="text-muted" style="font-size:15px;">— ${escapeHtml(announcements[0].content).slice(0, 120)}</span>
        </div>
        <a href="#tai-khoan" class="btn btn-secondary btn-sm">${iconSvg('user', 14)} Tài khoản Google</a>
      </div>
      ` : ''}

      <!-- DẢI TIỆN ÍCH "MỞ LÀ DÙNG NGAY" (1 CHẠM CHO TIẾT DẠY & VĂN PHÒNG) -->
      <section class="mb-3" id="sec-quick-dock" aria-label="Tiện ích mở là dùng ngay">
        <div class="flex justify-between items-center flex-wrap gap-2 mb-2">
          <h2 class="section-title" style="font-size:21px;margin:0;">${iconSvg('sparkles', 20)} Tiện ích "Mở là dùng ngay" (1 chạm)</h2>
          <a href="#tien-ich-lop-hoc" class="btn btn-ghost btn-sm" style="color:var(--orange-700);font-weight:700;">Xem tất cả 21+ tiện ích →</a>
        </div>
        <div class="quick-dock-strip">
          <a href="#tro-choi?game=vong-quay" class="quick-dock-item">
            <div class="quick-dock-ico">${iconSvg('gamepad', 20)}</div>
            <div><div class="quick-dock-title">Vòng quay gọi tên</div><div class="quick-dock-sub">Chiếu bảng 1 chạm</div></div>
          </a>
          <a href="#tien-ich-lop-hoc" class="quick-dock-item">
            <div class="quick-dock-ico">${iconSvg('clock', 20)}</div>
            <div><div class="quick-dock-title">Đồng hồ đếm ngược</div><div class="quick-dock-sub">Hẹn giờ thảo luận</div></div>
          </a>
          <a href="#tien-ich-lop-hoc" class="quick-dock-item">
            <div class="quick-dock-ico">${iconSvg('users', 20)}</div>
            <div><div class="quick-dock-title">Chia nhóm &amp; Điểm</div><div class="quick-dock-sub">Đèn trật tự lớp học</div></div>
          </a>
          <a href="#hanh-chinh?tab=editor" class="quick-dock-item">
            <div class="quick-dock-ico">${iconSvg('fileText', 20)}</div>
            <div><div class="quick-dock-title">Văn bản A4 NĐ 30</div><div class="quick-dock-sub">Xuất DOCX chuẩn lề</div></div>
          </a>
          <a href="#kho-hoc-lieu" class="quick-dock-item">
            <div class="quick-dock-ico">${iconSvg('folder', 20)}</div>
            <div><div class="quick-dock-title">Kho Học liệu Số</div><div class="quick-dock-sub">4 Cấp · 28 Nhóm</div></div>
          </a>
          <button type="button" id="dock-quick-qr" class="quick-dock-item">
            <div class="quick-dock-ico">${iconSvg('qrCode', 20)}</div>
            <div><div class="quick-dock-title">Tạo Mã QR nhanh</div><div class="quick-dock-sub">Dán link ra mã ngay</div></div>
          </button>
        </div>
      </section>

      <!-- KHU VỰC CÔNG CỤ CHỦ LỰC (THẺ NỔI BẬT 2 CỘT KÈM NHÃN CHẾ ĐỘ CON) -->
      <section class="section-block" id="sec-spotlight" style="padding-top:6px;">
        <div class="spotlight-grid">
          <article class="spotlight-card">
            <div>
              <span class="badge badge-featured mb-1">${iconSvg('gamepad', 13)} Nổi bật · Giảng dạy &amp; Tương tác lớp học</span>
              <h3 style="color:var(--orange-700);font-size:23px;margin:6px 0 4px;">Trò chơi Lớp học &amp; Soạn giảng Giáo dục số</h3>
              <p class="text-muted" style="margin:0;font-size:15.5px;">Chạy trực tiếp trên máy chiếu không cần cài đặt — hỗ trợ nhập danh sách lớp, câu hỏi, âm thanh ăn mừng và xuất giáo án GDPT 2018.</p>
              <div class="spotlight-mode-tags">
                <a href="#tro-choi?game=vong-quay" class="spotlight-mode-chip">Vòng quay</a>
                <a href="#tro-choi?game=dua-vit" class="spotlight-mode-chip">Đua vịt</a>
                <a href="#tro-choi?game=rung-chuong-vang" class="spotlight-mode-chip">Rung chuông vàng</a>
                <a href="#tro-choi?game=o-chu-bi-mat" class="spotlight-mode-chip">Ô chữ bí mật</a>
                <a href="#giao-duc-so?tab=assistant" class="spotlight-mode-chip">Giáo án GDPT 2018</a>
                <a href="#giao-duc-so?tab=exam" class="spotlight-mode-chip">Đề thi CV 7991</a>
              </div>
            </div>
            <div class="flex flex-wrap gap-2">
              <a href="#tro-choi" class="btn btn-primary btn-sm">${iconSvg('play', 15)} Mở kho Trò chơi ngay</a>
              <a href="#giao-duc-so" class="btn btn-gold btn-sm">${iconSvg('book', 15)} Vào Giáo dục số</a>
            </div>
          </article>

          <article class="spotlight-card gold-accent">
            <div>
              <span class="badge badge-pro mb-1">${iconSvg('building', 13)} Chuẩn Nghị định 30/2020/NĐ-CP</span>
              <h3 style="color:#B45309;font-size:23px;margin:6px 0 4px;">Soạn Văn bản A4 &amp; Trợ lý Văn phòng AI</h3>
              <p class="text-muted" style="margin:0;font-size:15.5px;">Quy trình 3 bước rõ ràng, xem trước khổ giấy A4 theo thời gian thực, kiểm tra lỗi thể thức và xuất file Word (.docx) chỉ với 1 chạm.</p>
              <div class="spotlight-mode-tags">
                <a href="#hanh-chinh?tab=editor&doc=cong-van" class="spotlight-mode-chip">Công văn</a>
                <a href="#hanh-chinh?tab=editor&doc=quyet-dinh" class="spotlight-mode-chip">Quyết định</a>
                <a href="#hanh-chinh?tab=editor&doc=ke-hoach" class="spotlight-mode-chip">Kế hoạch</a>
                <a href="#hanh-chinh?tab=editor&doc=to-trinh" class="spotlight-mode-chip">Tờ trình</a>
                <a href="#hanh-chinh?tab=editor&doc=bien-ban" class="spotlight-mode-chip">Biên bản</a>
                <a href="#tro-ly-van-phong-ai" class="spotlight-mode-chip">10 Trợ lý VP AI</a>
              </div>
            </div>
            <div class="flex flex-wrap gap-2">
              <a href="#hanh-chinh?tab=editor" class="btn btn-primary btn-sm">${iconSvg('fileText', 15)} Soạn A4 ngay</a>
              <a href="#tro-ly-van-phong-ai" class="btn btn-secondary btn-sm">${iconSvg('briefcase', 15)} Trợ lý Văn phòng AI</a>
            </div>
          </article>
        </div>
      </section>

      <!-- KHU VỰC 1: TRUNG TÂM THẺ LINK NGOÀI · MÃ QR · VIDEO -->
      <section class="section-block" id="sec-cover-hub">
        <div class="section-header">
          <div>
            <h2 class="section-title">${iconSvg('globe', 24)} Kho Link Ngoài · Mã QR · Video AI MASTER 360</h2>
            <p class="section-subtitle">Chọn chuyên mục hoặc tìm kiếm nhanh — mở đường dẫn ngoài trực tiếp, quét Mã QR trên điện thoại hoặc xem Video ngay trên bìa.</p>
          </div>
          <div class="flex gap-2 flex-wrap">
            ${isAdmin ? `<button type="button" id="cover-admin-upload-app" class="btn btn-primary btn-sm">${iconSvg('upload', 15)} + Tải Link App mới (Admin)</button>` : ''}
            <a href="#kho-hoc-lieu" class="btn btn-gold btn-sm">${iconSvg('folder', 15)} Xem toàn bộ Học liệu →</a>
          </div>
        </div>

        <div class="filter-bar" style="flex-direction:column;align-items:stretch;gap:12px;">
          <div class="flex flex-wrap gap-2 items-center">
            <div class="search-input-wrap" style="flex:1;min-width:240px;position:relative;">
              <input type="search" id="cover-search-input" class="form-control" placeholder="Tìm tên công cụ, #Năng lực số, #Hiệu trưởng, link học liệu, video, mã QR..." autocomplete="off" />
              <div id="cover-autocomplete" class="live-autocomplete-menu" style="display:none;" role="listbox" aria-label="Gợi ý tìm kiếm kho công cụ"></div>
            </div>
            <select id="cover-sort-sel" class="form-select" style="width:auto;min-width:165px;padding:7px 12px;font-size:14.5px;" aria-label="Sắp xếp công cụ">
              <option value="popular">Sắp xếp: Phổ biến nhất</option>
              <option value="newest">Sắp xếp: Mới nhất</option>
              <option value="az">Sắp xếp: Tên A → Z</option>
            </select>
            <button type="button" id="cover-request-tool-btn" class="btn btn-gold btn-sm" style="white-space:nowrap;">💡 Đề xuất Công cụ mới</button>
            <span id="cover-result-count" class="badge badge-featured" style="font-size:14.5px;padding:7px 12px;"></span>
          </div>
          <!-- Tầng 1: Chuyên mục lớn -->
          <div id="cover-cat-pills" class="flex flex-wrap gap-1"></div>
          <!-- Tầng 2: Thẻ #Hashtag theo vai trò & đầu việc -->
          <div id="cover-tag-pills" class="hashtag-filter-bar"></div>
        </div>

        ${isAdmin && publishedCustomTools.length === 0 ? `
          <div class="notice notice-info mb-3" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;">
            <div>
              <strong>Bìa Cổng Link đã sẵn sàng đồng bộ trực tuyến (Supabase)!</strong>
              <div style="font-size:15px;margin-top:2px;">Chỉ Quản trị viên (Admin) mới thấy thông báo này. Bấm nút bên cạnh để đăng nhanh <strong>Link App ngoài</strong>, <strong>Link Video</strong> hoặc <strong>Mã QR</strong> — thẻ mới sẽ tự động hiện ngay tại đúng lĩnh vực và trên Bìa này.</div>
            </div>
            <button type="button" id="cover-admin-upload-first" class="btn btn-primary btn-sm">${iconSvg('plus', 15)} Đăng Link App đầu tiên ngay</button>
          </div>
        ` : ''}

        <div id="cover-hub-grid" class="grid-4-compact"></div>
        <div id="cover-hub-more-wrap" class="text-center mt-3"></div>
      </section>

      <!-- KHU VỰC 2: BÌA 7 CHUYÊN MỤC HỆ SINH THÁI -->
      <section class="section-block" id="sec-cover-pillars">
        <div class="section-header">
          <div>
            <h2 class="section-title">${iconSvg('layers', 24)} 7 Chuyên mục Bìa Hệ Sinh Thái</h2>
            <p class="section-subtitle">Bấm vào từng bìa chuyên mục để lọc nhanh các Link, Mã QR và Video thuộc lĩnh vực đó hoặc mở không gian làm việc riêng.</p>
          </div>
        </div>

        <div class="cover-pillars-grid">
          ${coverPillars.map((p) => {
            const cnt = countForCat(p.cat);
            return `
              <article class="cover-pillar-card">
                <div class="cover-pillar-thumb">
                  <img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.title)}" loading="lazy" />
                  <span class="cover-pillar-badge">${cnt > 0 ? `${cnt} Link / Học liệu` : 'Sẵn sàng cập nhật Link'}</span>
                </div>
                <div class="cover-pillar-body">
                  <h3 class="cover-pillar-title">${iconSvg(p.svg, 20)} ${escapeHtml(p.title)}</h3>
                  <p class="cover-pillar-desc">${escapeHtml(p.desc)}</p>
                  <div class="cover-pillar-actions">
                    <button type="button" class="btn btn-primary btn-sm cover-pillar-filter" data-cat="${escapeHtml(p.cat)}" style="flex:1;">${iconSvg('qrCode', 14)} Lọc Link &amp; QR</button>
                    <a href="${escapeHtml(p.route)}" class="btn btn-secondary btn-sm">${iconSvg('external', 14)} Mở chuyên mục</a>
                  </div>
                </div>
              </article>
            `;
          }).join('')}
        </div>
      </section>

      <!-- KHU VỰC 2B: BẮT ĐẦU TRONG 3 BƯỚC -->
      <section class="section-block" id="sec-3-steps">
        <div class="section-header">
          <div>
            <h2 class="section-title">${iconSvg('check', 24)} Bắt đầu với AI MASTER 360 trong 3 bước</h2>
            <p class="section-subtitle">Thiết kế tinh gọn cho giáo viên, cán bộ hành chính và nhà quản lý — dùng thử ngay không cần đăng ký trước.</p>
          </div>
        </div>
        <div class="onboard-steps-grid">
          <div class="onboard-step-card">
            <div class="onboard-step-num">1</div>
            <div>
              <h3 style="margin:0 0 4px;color:var(--orange-700);font-size:19px;">Chọn Cấp học hoặc Chuyên mục</h3>
              <p class="text-muted" style="margin:0;font-size:15px;">Tìm nhanh ở thanh trên cùng hoặc chọn đúng phân hệ: Mầm non · Tiểu học · THCS · THPT · Hành chính NĐ 30 · Trò chơi.</p>
            </div>
          </div>
          <div class="onboard-step-card">
            <div class="onboard-step-num">2</div>
            <div>
              <h3 style="margin:0 0 4px;color:var(--orange-700);font-size:19px;">Mở Link · Quét Mã QR · Xuất Word</h3>
              <p class="text-muted" style="margin:0;font-size:15px;">Bấm <strong>Mở Link</strong> để dùng ngay, bấm <strong>QR</strong> để chiếu lên bảng cho học sinh/đồng nghiệp quét, hoặc tải tệp chuẩn Times New Roman.</p>
            </div>
          </div>
          <div class="onboard-step-card">
            <div class="onboard-step-num">3</div>
            <div>
              <h3 style="margin:0 0 4px;color:var(--orange-700);font-size:19px;">Đăng nhập Google đồng bộ đa thiết bị</h3>
              <p class="text-muted" style="margin:0;font-size:15px;">Lưu mục yêu thích, đồng bộ gói Thành viên Năm / Vĩnh viễn và nhận Link mời Cộng tác viên minh bạch giữa máy tính và điện thoại.</p>
            </div>
          </div>
        </div>
      </section>

      <!-- KHU VỰC 3: GÓI DỊCH VỤ & CỘNG TÁC VIÊN -->
      <section class="section-block">
        <div class="grid-2" style="align-items:stretch;">
          <div class="card" style="border:2px solid var(--orange-500);background:linear-gradient(135deg,#FFFFFF,#FFF7ED);display:flex;flex-direction:column;justify-content:space-between;">
            <div>
              <span class="badge badge-featured mb-1">${iconSvg('award', 14)} Gói Thành viên AI MASTER 360</span>
              <h3 style="color:var(--orange-700);margin:6px 0;">Trải nghiệm miễn phí · Gói Theo Năm · Gói Vĩnh viễn</h3>
              <p class="text-muted">Mở khóa toàn bộ kho Link học liệu, bộ công cụ AI, video tập huấn và quyền đồng bộ tài khoản Google đa thiết bị.</p>
              <div class="flex flex-wrap gap-2 mb-3">
                <span class="badge badge-free" style="font-size:15px;padding:6px 12px;">Dùng thử: 0 đ</span>
                <span class="badge badge-featured" style="font-size:15px;padding:6px 12px;">Theo Năm: ${formatCurrency(mCfg.yearlyPrice || 299000)}</span>
                <span class="badge badge-pro" style="font-size:15px;padding:6px 12px;">Vĩnh viễn: ${formatCurrency(mCfg.lifetimePrice || 699000)}</span>
              </div>
            </div>
            <div class="flex flex-wrap gap-2">
              <button type="button" class="btn btn-primary btn-sm" id="cover-open-pricing">${iconSvg('star', 15)} Xem Bảng giá chi tiết</button>
              <a href="#cua-hang" class="btn btn-gold btn-sm">Mở Cửa hàng số</a>
            </div>
          </div>

          <div class="card" style="border:2px solid var(--border-orange);display:flex;flex-direction:column;justify-content:space-between;">
            <div>
              <span class="badge badge-free mb-1">${iconSvg('share', 14)} Cổng Cộng tác viên (CTV)</span>
              <h3 style="color:var(--orange-700);margin:6px 0;">Chia sẻ Link &amp; Mã mời – Nhận hoa hồng ${Number(mCfg.defaultCommissionRate || 25)}%</h3>
              <p class="text-muted">Đăng ký trở thành Cộng tác viên để nhận Mã QR giới thiệu &amp; Link <code>?ref=MA-CTV</code> riêng, tự động ghi nhận hoa hồng minh bạch.</p>
            </div>
            <div class="flex flex-wrap gap-2">
              <a href="#cong-tac-vien" class="btn btn-primary btn-sm">${iconSvg('share', 15)} Mở Cổng Cộng tác viên</a>
              <a href="#tai-khoan" class="btn btn-secondary btn-sm">${iconSvg('user', 15)} Đăng nhập Google</a>
            </div>
          </div>
        </div>
      </section>

      <!-- KHU VỰC 4: KÊNH KẾT NỐI & HỖ TRỢ CHÍNH THỨC -->
      <section class="section-block">
        <div class="card" style="border:2px solid var(--border-orange);background:linear-gradient(135deg,#FFFFFF 0%,#FFF7ED 100%);">
          <div class="flex justify-between items-center flex-wrap gap-3">
            <div style="flex:1;min-width:260px;">
              <span class="badge badge-featured mb-1">${iconSvg('message', 14)} Kết nối trực tiếp chủ sở hữu</span>
              <h2 class="section-title" style="margin:6px 0;">Liên hệ &amp; Hỗ trợ AI MASTER 360</h2>
              <p class="text-muted mb-2">Cần nhận thêm link học liệu, cài đặt công cụ, kích hoạt gói Năm / Vĩnh viễn hoặc hợp tác Cộng tác viên? Nhắn trực tiếp qua Facebook hoặc quét mã QR Zalo Thanh Nhất bên cạnh.</p>
              <div class="flex flex-wrap gap-2">
                ${siteConfig.contacts?.facebook ? `<a href="${escapeHtml(siteConfig.contacts.facebook)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">${iconSvg('external', 15)} Facebook Thanh Nhất</a>` : ''}
                ${siteConfig.contacts?.zaloQrUrl ? `<button type="button" class="btn btn-gold btn-sm" id="home-open-zalo-qr">${iconSvg('qrCode', 15)} Phóng to Mã QR Zalo</button>` : ''}
                <a href="#huong-dan" class="btn btn-secondary btn-sm">${iconSvg('info', 15)} Hướng dẫn &amp; Chính sách</a>
              </div>
            </div>
            ${siteConfig.contacts?.zaloQrUrl ? `
              <div style="width:176px;flex-shrink:0;text-align:center;background:#FFFFFF;border:2px solid var(--orange-500);border-radius:16px;padding:10px;box-shadow:0 8px 20px rgba(234,88,12,0.12);">
                <img src="${escapeHtml(siteConfig.contacts.zaloQrUrl)}" alt="Danh thiếp Zalo Thanh Nhất" style="width:150px;height:auto;border-radius:10px;display:block;margin:0 auto 6px;cursor:pointer;" id="home-zalo-img" />
                <div style="font-size:14.5px;font-weight:700;color:var(--orange-700);">Zalo · Thanh Nhất</div>
                <div style="font-size:12.5px;color:var(--text-muted);">Chạm để phóng to</div>
              </div>
            ` : ''}
          </div>
        </div>
      </section>
    </div>
  `;

  function matchesCoverCat(item, cat) {
    if (cat === 'Tất cả') return true;
    if (cat === 'Yêu thích') return store.isFavorite(item.id);
    const tc = (item.category || '').toLowerCase();
    if (cat === 'Trò chơi & Tiện ích') return tc.includes('trò chơi') || tc.includes('lớp học') || tc.includes('tiện ích');
    if (cat === 'Kho Học liệu & Video') return item.isResource || tc.includes('học liệu') || tc.includes('tài nguyên') || tc.includes('video');
    return tc.includes(cat.toLowerCase());
  }

  function matchesCoverTag(item, tag) {
    if (!tag) return true;
    const itemTags = (Array.isArray(item.tags) ? item.tags : []).map((x) => x.toLowerCase());
    if (itemTags.includes(tag.toLowerCase())) return true;
    const kw = tag.replace(/^#/, '').toLowerCase();
    const hay = `${item.name || ''} ${item.desc || ''} ${item.category || ''} ${item.level || ''} ${item.format || ''}`.toLowerCase();
    return hay.includes(kw);
  }

  function renderCoverHub() {
    const favCount = (store.getState().favorites || []).length;
    const pillsEl = container.querySelector('#cover-cat-pills');
    const tagsEl = container.querySelector('#cover-tag-pills');
    const gridEl = container.querySelector('#cover-hub-grid');
    const countEl = container.querySelector('#cover-result-count');

    pillsEl.innerHTML = coverCategories.map((c) => {
      const label = c === 'Yêu thích' ? `${iconSvg('heart', 14)} Đã lưu (${favCount})` : escapeHtml(c);
      return `<button type="button" class="btn ${filterCat === c ? 'btn-primary' : 'btn-secondary'} btn-sm cover-cat-btn" data-cat="${escapeHtml(c)}">${label}</button>`;
    }).join('');

    // Tier 2: Dynamic #Hashtag pills tailored to active category
    const tagList = filterCat === 'Yêu thích'
      ? []
      : (CATEGORY_HASHTAGS[filterCat] || CATEGORY_HASHTAGS['Tất cả'] || []);
    if (tagsEl) {
      if (tagList.length) {
        tagsEl.style.display = 'flex';
        tagsEl.innerHTML = `
          <span class="hashtag-filter-label">Lọc nhanh theo việc:</span>
          <button type="button" class="hashtag-pill ${!filterTag ? 'active' : ''}" data-htag="">Tất cả thẻ</button>
          ${tagList.map((tg) => `<button type="button" class="hashtag-pill ${filterTag === tg ? 'active' : ''}" data-htag="${escapeHtml(tg)}">${escapeHtml(tg)}</button>`).join('')}
        `;
        tagsEl.querySelectorAll('.hashtag-pill').forEach((tb) => {
          tb.addEventListener('click', () => {
            filterTag = tb.dataset.htag || '';
            showAllCoverItems = false;
            renderCoverHub();
          });
        });
      } else {
        tagsEl.style.display = 'none';
        tagsEl.innerHTML = '';
      }
    }

    const q = searchQ.trim().toLowerCase();
    const list = allCoverItems.filter((it) => {
      const okCat = matchesCoverCat(it, filterCat);
      const okTag = matchesCoverTag(it, filterTag);
      const tagsJoined = (Array.isArray(it.tags) ? it.tags.join(' ') : '');
      const okQ = !q || `${it.name} ${it.desc} ${it.category || ''} ${it.format || ''} ${it.level || ''} ${tagsJoined}`.toLowerCase().includes(q);
      return okCat && okTag && okQ;
    });

    // Apply Sort mode
    if (sortMode === 'az') {
      list.sort((a, b) => (a.name || '').localeCompare(b.name || '', 'vi'));
    } else if (sortMode === 'newest') {
      list.sort((a, b) => String(b.updatedAt || b.createdAt || '').localeCompare(String(a.updatedAt || a.createdAt || '')));
    } else {
      // 'popular': sort by real recorded opens desc, then Admin custom tools & featured
      list.sort((a, b) => {
        const diff = store.getToolOpenCount(b.id) - store.getToolOpenCount(a.id);
        if (diff !== 0) return diff;
        const aScore = a.isBuiltin ? 1 : (a.isResource ? 0 : 2);
        const bScore = b.isBuiltin ? 1 : (b.isResource ? 0 : 2);
        return bScore - aScore;
      });
    }

    countEl.textContent = `Hiển thị ${list.length} công cụ · Link · QR`;

    const moreWrap = container.querySelector('#cover-hub-more-wrap');
    if (!list.length) {
      gridEl.innerHTML = `
        <div class="notice notice-warning" style="grid-column:1/-1;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
          <div>
            ${filterCat === 'Yêu thích'
              ? 'Bạn chưa lưu mục yêu thích nào. Nhấn biểu tượng trái tim trên bất kỳ thẻ Công cụ / Học liệu nào để lưu nhanh!'
              : `Chưa tìm thấy mục nào trong "${escapeHtml(filterCat)}"${filterTag ? ` với thẻ ${escapeHtml(filterTag)}` : ''}${q ? ` khớp với "${escapeHtml(searchQ)}"` : ''}. Bạn có thể bấm nút bên cạnh để đề xuất Admin cập nhật thêm!`}
          </div>
          <button type="button" class="btn btn-gold btn-sm cover-empty-req">💡 Đề xuất Công cụ mới</button>
        </div>
      `;
      gridEl.querySelector('.cover-empty-req')?.addEventListener('click', () => openToolRequestModal(filterCat === 'Tất cả' ? 'Giáo dục số' : filterCat));
      if (moreWrap) moreWrap.innerHTML = '';
    } else {
      const limit = showAllCoverItems ? list.length : 8;
      gridEl.innerHTML = list.slice(0, limit).map((item) => {
        const cardHtml = renderToolCard(item);
        if (!isAdmin || item.isBuiltin) return cardHtml;
        return `
          <div class="domain-app-card-wrap">
            ${cardHtml}
            <div class="domain-admin-strip">
              <span style="font-size:12.5px;font-weight:700;color:#9A3412;">Admin:</span>
              <button type="button" class="btn btn-ghost btn-sm ch-edit" data-id="${escapeHtml(item.id)}" data-res="${item.isResource ? '1' : '0'}">✏️ Sửa</button>
              <button type="button" class="btn btn-danger btn-sm ch-del" data-id="${escapeHtml(item.id)}" data-res="${item.isResource ? '1' : '0'}">🗑️ Xóa</button>
            </div>
          </div>
        `;
      }).join('');
      bindToolCardEvents(gridEl, allCoverItems, renderCoverHub);

      if (isAdmin) {
        gridEl.querySelectorAll('.ch-edit').forEach((b) => {
          b.addEventListener('click', () => {
            const isRes = b.dataset.res === '1';
            if (isRes) {
              const rawR = (store.getState().resources || []).find((x) => x.id === b.dataset.id);
              if (rawR) openResourceUploadModal({ editingResource: rawR, onSaved: () => renderHomePage(container) });
            } else {
              const rawT = (store.getState().customTools || []).find((x) => x.id === b.dataset.id);
              if (rawT) openAdminAppLinkModal({ presetCategory: rawT.category || 'Giáo dục số', editingTool: rawT, onSaved: () => renderHomePage(container) });
            }
          });
        });

        gridEl.querySelectorAll('.ch-del').forEach((b) => {
          b.addEventListener('click', async () => {
            const isRes = b.dataset.res === '1';
            if (isRes) {
              const rawR = (store.getState().resources || []).find((x) => x.id === b.dataset.id);
              if (!rawR || !confirm(`Xóa học liệu "${rawR.title}"?`)) return;
              const snap = JSON.parse(JSON.stringify(rawR));
              store.update((s) => { s.resources = (s.resources || []).filter((x) => x.id !== rawR.id); });
              try { await supabaseService.adminDeleteResource(rawR.id); } catch { /* ignore */ }
              undoManager.push({
                label: `Xóa học liệu "${snap.title}"`,
                restore: async () => {
                  store.update((s) => { s.resources.unshift(snap); });
                  try { await supabaseService.adminUpsertResource(snap); } catch { /* ignore */ }
                }
              });
              showToast(`Đã xóa học liệu "${rawR.title}". Bấm "↩ Hoàn tác" nếu muốn khôi phục!`, 'info');
              renderHomePage(container);
            } else {
              const rawT = (store.getState().customTools || []).find((x) => x.id === b.dataset.id);
              if (!rawT || !confirm(`Xóa Link App "${rawT.name}"?`)) return;
              const snap = JSON.parse(JSON.stringify(rawT));
              store.update((s) => { s.customTools = (s.customTools || []).filter((x) => x.id !== rawT.id); });
              try { await supabaseService.adminDeleteTool(rawT.id); } catch { /* ignore */ }
              undoManager.push({
                label: `Xóa Link App "${snap.name}"`,
                restore: async () => {
                  store.update((s) => { s.customTools.unshift(snap); });
                  try { await supabaseService.adminUpsertTool(snap); } catch { /* ignore */ }
                }
              });
              showToast(`Đã xóa Link App "${rawT.name}". Bấm "↩ Hoàn tác" nếu muốn khôi phục!`, 'info');
              renderHomePage(container);
            }
          });
        });
      }

      if (moreWrap) {
        moreWrap.innerHTML = list.length > 8
          ? `<button type="button" id="cover-toggle-more-btn" class="btn btn-secondary btn-sm">${showAllCoverItems ? '▲ Thu gọn bớt (hiển thị 8 mục)' : `Xem tất cả ${list.length} mục →`}</button>`
          : '';
        moreWrap.querySelector('#cover-toggle-more-btn')?.addEventListener('click', () => {
          showAllCoverItems = !showAllCoverItems;
          renderCoverHub();
        });
      }
    }

    pillsEl.querySelectorAll('.cover-cat-btn').forEach((b) => {
      b.addEventListener('click', () => {
        filterCat = b.dataset.cat;
        filterTag = '';
        showAllCoverItems = false;
        renderCoverHub();
      });
    });
  }

  // Live Autocomplete Helper (simultaneously suggests top 6 items AND lets user filter grid)
  function renderAutocomplete(menuEl, queryText) {
    if (!menuEl) return;
    const q = (queryText || '').trim().toLowerCase();
    if (q.length < 1) {
      menuEl.style.display = 'none';
      menuEl.innerHTML = '';
      return;
    }
    const hits = allCoverItems.filter((it) => {
      const tagsJoined = (Array.isArray(it.tags) ? it.tags.join(' ') : '');
      return `${it.name} ${it.desc} ${it.category || ''} ${tagsJoined}`.toLowerCase().includes(q);
    }).slice(0, 6);

    if (!hits.length) {
      menuEl.style.display = 'block';
      menuEl.innerHTML = `
        <div class="live-ac-empty">
          Không tìm thấy "${escapeHtml(queryText)}" — <button type="button" class="btn btn-gold btn-sm live-ac-req" style="margin-left:6px;padding:3px 9px;font-size:13px;">💡 Đề xuất Admin thêm công cụ này</button>
        </div>
      `;
      menuEl.querySelector('.live-ac-req')?.addEventListener('click', () => {
        menuEl.style.display = 'none';
        openToolRequestModal('Giáo dục số');
      });
      return;
    }

    menuEl.style.display = 'block';
    menuEl.innerHTML = hits.map((it) => `
      <button type="button" class="live-ac-item" data-id="${escapeHtml(it.id)}" role="option">
        <span class="live-ac-ico">${it.avatarUrl ? `<img src="${escapeHtml(it.avatarUrl)}" alt="" />` : (it.icon || '✨')}</span>
        <span class="live-ac-body">
          <strong>${escapeHtml(it.name)}</strong>
          <small>${escapeHtml(it.category || 'Công cụ')} ${(Array.isArray(it.tags) && it.tags[0]) ? `· ${escapeHtml(it.tags[0])}` : ''}</small>
        </span>
        <span class="badge ${Number(it.price || 0) > 0 || it.accessType === 'paid' ? 'badge-pro' : 'badge-free'}" style="font-size:12px;">${Number(it.price || 0) > 0 || it.accessType === 'paid' ? 'Trả phí' : 'Miễn phí'}</span>
      </button>
    `).join('');

    menuEl.querySelectorAll('.live-ac-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        const found = allCoverItems.find((x) => x.id === btn.dataset.id);
        menuEl.style.display = 'none';
        if (found) launchTool(found);
      });
    });
  }

  renderCoverHub();
  bindLiveTrialSection(container);
  container.querySelector('#trial-admin-upload-app')?.addEventListener('click', () => {
    openAdminAppLinkModal({
      presetCategory: 'Giáo dục số',
      onSaved: () => renderHomePage(container)
    });
  });

  container.querySelector('#cover-sort-sel')?.addEventListener('change', (e) => {
    sortMode = e.target.value;
    renderCoverHub();
  });

  container.querySelector('#cover-request-tool-btn')?.addEventListener('click', () => {
    openToolRequestModal(filterCat === 'Tất cả' || filterCat === 'Yêu thích' ? 'Giáo dục số' : filterCat);
  });

  const heroInput = container.querySelector('#hero-intent-input');
  const heroAc = container.querySelector('#hero-autocomplete');
  const coverInput = container.querySelector('#cover-search-input');
  const coverAc = container.querySelector('#cover-autocomplete');

  heroInput?.addEventListener('input', (e) => {
    const val = e.target.value;
    renderAutocomplete(heroAc, val);
    searchQ = val;
    if (coverInput) coverInput.value = val;
    renderCoverHub();
  });

  coverInput?.addEventListener('input', (e) => {
    const val = e.target.value;
    searchQ = val;
    renderAutocomplete(coverAc, val);
    renderCoverHub();
  });

  document.addEventListener('click', (e) => {
    if (heroAc && !e.target.closest('#hero-intent-form') && !e.target.closest('#hero-autocomplete')) heroAc.style.display = 'none';
    if (coverAc && !e.target.closest('#cover-search-input') && !e.target.closest('#cover-autocomplete')) coverAc.style.display = 'none';
  });

  container.querySelector('#hero-intent-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (heroAc) heroAc.style.display = 'none';
    const val = (heroInput?.value || '').trim();
    if (!val) {
      container.querySelector('#sec-cover-hub')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    searchQ = val;
    filterCat = 'Tất cả';
    filterTag = '';
    if (coverInput) coverInput.value = val;
    renderCoverHub();
    container.querySelector('#sec-cover-hub')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  container.querySelector('#dock-quick-qr')?.addEventListener('click', () => {
    openModal({
      title: 'Tạo Mã QR Nhanh (Chiếu bảng / Gửi nhóm Zalo)',
      bodyHtml: `
        <p class="text-muted mb-2">Dán bất kỳ đường dẫn học liệu, Google Drive, Canva, Quizizz hoặc bài tập nào để tạo Mã QR quét ngay:</p>
        <form id="quick-qr-form" class="flex flex-col gap-2">
          <div class="form-group" style="margin-bottom:8px;">
            <label class="form-label">Tiêu đề hiển thị trên Mã QR</label>
            <input type="text" id="qqr-title" class="form-control" placeholder="VD: Phiếu bài tập Toán tuần 12" value="Đường dẫn AI MASTER 360" />
          </div>
          <div class="form-group" style="margin-bottom:10px;">
            <label class="form-label">Đường dẫn (Link)</label>
            <input type="text" id="qqr-url" class="form-control" placeholder="Dán link học liệu, Google Drive, Canva, Quizizz, Web App..." value="${escapeHtml(window.location.href)}" required />
          </div>
          <button type="submit" class="btn btn-primary w-full">${iconSvg('qrCode', 16)} Tạo &amp; Phóng to Mã QR ngay</button>
        </form>
      `,
      onMount: (root) => {
        root.querySelector('#quick-qr-form')?.addEventListener('submit', (ev) => {
          ev.preventDefault();
          let rawUrl = (root.querySelector('#qqr-url')?.value || '').trim();
          const title = (root.querySelector('#qqr-title')?.value || 'Mã QR nhanh').trim();
          if (rawUrl && !/^https?:\/\//i.test(rawUrl)) rawUrl = `https://${rawUrl}`;
          openQrModal({ title, url: rawUrl, desc: 'Quét bằng Camera điện thoại hoặc Zalo để mở nhanh đường dẫn.' });
        });
      }
    });
  });

  container.querySelectorAll('.cover-pillar-filter').forEach((btn) => {
    btn.addEventListener('click', () => {
      filterCat = btn.dataset.cat;
      filterTag = '';
      showAllCoverItems = false;
      renderCoverHub();
      container.querySelector('#sec-cover-hub')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  container.querySelector('#cover-open-pricing')?.addEventListener('click', () => openUpgradeModal());

  const openQuickAdminUpload = () => {
    const preset = (filterCat && filterCat !== 'Tất cả' && filterCat !== 'Yêu thích')
      ? (filterCat === 'Trò chơi & Tiện ích' ? 'Trò chơi' : filterCat)
      : 'Giáo dục số';
    openAdminAppLinkModal({
      presetCategory: preset,
      onSaved: () => renderHomePage(container)
    });
  };
  container.querySelector('#hero-admin-upload-app')?.addEventListener('click', openQuickAdminUpload);
  container.querySelector('#cover-admin-upload-app')?.addEventListener('click', openQuickAdminUpload);
  container.querySelector('#cover-admin-upload-first')?.addEventListener('click', openQuickAdminUpload);

  const openHomeZaloQr = () => {
    if (!siteConfig.contacts?.zaloQrUrl) return;
    openModal({
      title: `Danh thiếp Zalo – ${siteConfig.contacts.zalo || 'Thanh Nhất'}`,
      bodyHtml: `
        <div class="text-center">
          <p class="text-muted mb-2">Mở ứng dụng <strong>Zalo</strong> trên điện thoại và quét mã QR bên dưới để kết nối trực tiếp:</p>
          <img src="${escapeHtml(siteConfig.contacts.zaloQrUrl)}" alt="Danh thiếp Zalo Thanh Nhất" style="max-width:340px;width:100%;border-radius:16px;border:2px solid var(--orange-500);" />
        </div>
      `
    });
  };
  container.querySelector('#home-open-zalo-qr')?.addEventListener('click', openHomeZaloQr);
  container.querySelector('#home-zalo-img')?.addEventListener('click', openHomeZaloQr);
}

export function renderHomePage(container) {
  let filterCat = 'Tất cả';
  let searchQ = '';

  const state = store.getState();
  const { siteConfig, resources, prompts, courses, products, announcements, customTools } = state;

  const publishedCustomTools = (customTools || [])
    .filter((t) => t.status !== 'draft')
    .sort((a, b) => (a.order ?? 999) - (b.order ?? 999))
    .map((t) => ({
      ...t,
      badges: [t.accessType === 'paid' ? 'Trả phí' : 'Miễn phí', 'Mới'],
      mode: t.htmlContent ? 'browser' : (t.aiStudioUrl || t.websiteUrl || t.driveUrl || t.youtubeUrl ? 'external' : 'browser'),
      externalUrl: t.websiteUrl || t.aiStudioUrl || t.driveUrl || t.youtubeUrl || t.externalUrl || '',
      toolKind: t.htmlContent ? 'html-file' : ((t.websiteUrl || t.aiStudioUrl || t.driveUrl || t.youtubeUrl || t.externalUrl) ? 'external-link' : 'internal')
    }));

  // Chế độ Bìa Website (Cổng Link ngoài · Mã QR · Video)
  if (siteConfig.portalCoverMode !== false) {
    renderCoverPortalHome(container, state, publishedCustomTools);
    return;
  }

  const allFeatured = [
    ...publishedCustomTools,
    ...FEATURED_ECOSYSTEM_TOOLS
  ];

  const customByCat = (kw) => publishedCustomTools.filter((t) => (t.category || '').toLowerCase().includes(kw));

  const eduCards = [
    ...customByCat('giáo dục'),
    ...TEACHER_AI_TOOLS.slice(0, 6).map((t) => ({
      id: t.id, name: t.name, desc: t.desc, svg: 'fileText', color: t.color,
      category: 'Giáo dục số', badges: ['Miễn phí', 'Nổi bật'], mode: 'browser',
      route: `#giao-duc-so?tab=assistant&tool=${t.id}`
    }))
  ];

  const adminCards = [
    ...customByCat('hành chính'),
    ...customByCat('văn phòng'),
    ...customByCat('quản trị'),
    ...ADMIN_ASSISTANTS.slice(0, 6).map((a) => ({
      id: a.id, name: a.name, desc: a.desc, svg: 'building', color: '#FEF3C7',
      category: 'Hành chính', badges: ['Miễn phí'], mode: 'browser',
      route: `#hanh-chinh?tab=editor&doc=${a.docType}`
    }))
  ];

  const aiCards = [
    ...customByCat('công cụ ai'),
    { id: 'ai-img-studio', name: 'Studio Tạo Hình ảnh AI (25 phong cách)', desc: 'Hỗ trợ ảnh tham chiếu, 25 phong cách giáo dục, tranh dân gian, doanh nhân, nàng thơ, tỷ lệ 16:9 – A4.', svg: 'sparkles', color: '#FCE7F3', category: 'Công cụ AI', badges: ['Miễn phí', 'Mới'], mode: 'manual-ai', route: '#cong-cu-ai?tab=image' },
    { id: 'ai-vid-studio', name: 'Studio Tạo Video AI & Storyboard', desc: 'Phân tích truyện, chia cảnh tự động, khóa nhân vật nhất quán, liên kết sang Google Flow / Veo.', svg: 'video', color: '#F3E8FF', category: 'Công cụ AI', badges: ['Nổi bật', 'Nâng cao'], mode: 'manual-ai', route: '#cong-cu-ai?tab=video' },
    { id: 'ai-audio-studio', name: 'Công cụ Âm thanh Trình duyệt', desc: 'Đọc văn bản tiếng Việt, ghi nhận giọng nói, cắt ghép & chỉnh tốc độ xuất tệp WAV cục bộ.', svg: 'mic', color: '#DCFCE7', category: 'Công cụ AI', badges: ['Miễn phí'], mode: 'browser', route: '#cong-cu-ai?tab=audio' },
    { id: 'ai-doc-convert', name: 'Chuyển đổi Tài liệu & Tối ưu Ảnh', desc: 'Nén ảnh, đổi kích thước, chuyển PNG/JPG/WebP, tạo ảnh từ văn bản và in PDF trực tiếp.', svg: 'layers', color: '#DBEAFE', category: 'Công cụ AI', badges: ['Miễn phí'], mode: 'browser', route: '#cong-cu-ai?tab=convert' }
  ];

  const gameCards = [
    ...customByCat('trò chơi'),
    ...customByCat('lớp học'),
    ...RANDOM_GAMES.slice(0, 3).map((g) => ({
      id: g.id, name: g.name, desc: g.desc, svg: 'gamepad', color: '#FFEDD5',
      category: 'Trò chơi & Lớp học', badges: ['Miễn phí', 'Nổi bật'], mode: 'browser',
      route: `#tro-choi?game=${g.id}`
    })),
    ...REVIEW_GAMES.slice(0, 3).map((g) => ({
      id: g.id, name: g.name, desc: g.desc, svg: 'gamepad', color: '#FFEDD5',
      category: 'Trò chơi & Lớp học', badges: ['Miễn phí', 'Nổi bật'], mode: 'browser',
      route: `#tro-choi?game=${g.id}`
    }))
  ];

  // Deduplicated pool for Discovery Filter Bar
  const uniqueMap = new Map();
  [...allFeatured, ...eduCards, ...adminCards, ...aiCards, ...gameCards].forEach((item) => {
    if (!uniqueMap.has(item.id)) uniqueMap.set(item.id, item);
  });
  const discoveryPool = Array.from(uniqueMap.values());

  const filterCategories = [
    'Tất cả',
    'Yêu thích',
    'Giáo dục số',
    'Hành chính',
    'Trợ lý Văn phòng AI',
    'Quản trị nhà trường',
    'Công cụ AI',
    'Trò chơi & Lớp học'
  ];

  function matchesCategory(tool, cat) {
    if (cat === 'Tất cả') return true;
    if (cat === 'Yêu thích') return store.isFavorite(tool.id);
    const tc = (tool.category || '').toLowerCase();
    if (cat === 'Hành chính') return tc.includes('hành chính');
    if (cat === 'Trò chơi & Lớp học') return tc.includes('trò chơi') || tc.includes('lớp học');
    return tc.includes(cat.toLowerCase());
  }

  container.innerHTML = `
    <div class="container">
      ${renderLiveTrialSectionHtml(siteConfig, isAppLinkAdmin(), false)}

      <!-- HERO BANNER (FULL-BLEED ILLUSTRATION WITH LEGIBLE LEFT CONTENT PANEL) -->
      <section class="hero-banner hero-banner-photo" aria-label="Giới thiệu hệ sinh thái">
        <img class="hero-bg-img" src="${escapeHtml(siteConfig.heroBannerUrl || './assets/images/hero-ecosystem.jpg?v=2')}" alt="" aria-hidden="true" />
        <div class="hero-grid hero-grid-photo">
          <div class="hero-content-panel">
            <div class="hero-pill hero-pill-warm">${iconSvg('sparkles', 16)} ${escapeHtml(siteConfig.brandName)} · Hệ sinh thái chuẩn Tiếng Việt · Times New Roman</div>
            <h1 class="hero-title hero-title-warm">${escapeHtml(siteConfig.heroTitle)}</h1>
            <div class="hero-slogan hero-slogan-warm">${escapeHtml(siteConfig.heroMessage)}</div>
            <p class="hero-desc hero-desc-warm">
              Nền tảng tích hợp toàn diện cho giáo viên, cán bộ quản lý và công chức Việt Nam: Soạn giáo án GDPT 2018, đề thi Công văn 7991, văn bản chuẩn Nghị định 30/2020/NĐ-CP, Trợ lý Văn phòng AI, Quản trị Nhà trường và 42 trò chơi ngoại tuyến.
            </p>
            <div class="hero-cta-row" style="gap:8px;">
              <a href="#sec-live-trial" class="btn btn-primary btn-sm">${iconSvg('play', 15)} Dùng thử ngay</a>
              <a href="#sec-discovery" class="btn btn-gold btn-sm">${iconSvg('eye', 15)} Xem tất cả công cụ</a>
              <a href="#tro-choi" class="btn btn-secondary btn-sm">${iconSvg('gamepad', 15)} 14 Trò chơi</a>
              <a href="#cua-hang" class="btn btn-secondary btn-sm">${iconSvg('award', 15)} Gói Năm / Vĩnh viễn</a>
            </div>
          </div>

          <div class="hero-mobile-art">
            <img src="${escapeHtml(siteConfig.heroBannerUrl || './assets/images/hero-ecosystem.jpg?v=2')}" alt="Minh họa hệ sinh thái Giáo dục – Hành chính – Công nghệ AI MASTER 360" />
          </div>
        </div>

        <div class="hero-stats">
          <div class="hero-stat-item">
            <div class="hero-stat-num">15+</div>
            <div class="hero-stat-label">Trợ lý Giáo viên & Đề thi 7991</div>
          </div>
          <div class="hero-stat-item">
            <div class="hero-stat-num">22</div>
            <div class="hero-stat-label">Mẫu văn bản chuẩn NĐ 30 (A4)</div>
          </div>
          <div class="hero-stat-item">
            <div class="hero-stat-num">40</div>
            <div class="hero-stat-label">Trò chơi tương tác & Ngoại tuyến</div>
          </div>
          <div class="hero-stat-item">
            <div class="hero-stat-num">21+</div>
            <div class="hero-stat-label">Tiện ích lớp học mở là dùng</div>
          </div>
        </div>
      </section>

      <!-- 1. TÌM KIẾM NHANH, BỘ LỌC CHUYÊN MỤC & CÔNG CỤ YÊU THÍCH / NỔI BẬT -->
      <section class="section-block" id="sec-discovery">
        <div class="section-header">
          <div class="section-title-group">
            <div class="section-icon">${iconSvg('star', 24)}</div>
            <div>
              <h2 class="section-title">1. Khám phá Công cụ nổi bật & Yêu thích</h2>
              <p class="section-subtitle">Tìm kiếm tức thời, lọc theo từng chuyên mục hoặc xem nhanh các công cụ bạn đã đánh dấu yêu thích</p>
            </div>
          </div>
          ${state.user?.role === 'admin'
            ? `<a href="#quan-tri" class="btn btn-secondary btn-sm">${iconSvg('settings', 16)} Thêm công cụ tại Quản trị</a>`
            : `<a href="#cong-tac-vien" class="btn btn-secondary btn-sm">${iconSvg('share', 16)} Cổng Cộng tác viên</a>`}
        </div>

        <div class="discovery-panel">
          <div class="flex flex-wrap gap-2 items-center mb-3">
            <div style="flex:1;min-width:240px;position:relative;">
              <input type="search" id="home-tool-search" class="form-control" placeholder="Tìm nhanh công cụ (VD: giáo án, 7991, NĐ 30, tham mưu, quản trị trường, vòng quay)..." />
            </div>
            <div id="home-filter-count" class="badge badge-featured" style="font-size:15px;padding:7px 14px;">Hiển thị công cụ nổi bật</div>
          </div>

          <div class="flex flex-wrap gap-2 mb-3" id="home-cat-pills"></div>
          <div class="grid-auto" id="home-discovery-grid"></div>
        </div>
      </section>

      <!-- 2. GIÁO DỤC SỐ -->
      <section class="section-block" id="sec-edu">
        <div class="section-header">
          <div class="section-title-group">
            <div class="section-icon">${iconSvg('book', 24)}</div>
            <div>
              <h2 class="section-title">2. Giáo dục số</h2>
              <p class="section-subtitle">Trợ lý soạn giáo án GDPT 2018, tạo đề Công văn 7991, bài giảng điện tử, góc Mầm non & Sổ chủ nhiệm</p>
            </div>
          </div>
          <a href="#giao-duc-so" class="btn btn-primary btn-sm">Mở toàn bộ Giáo dục số</a>
        </div>

        <div class="category-showcase">
          <div>
            <h3 style="color:var(--orange-700);margin-bottom:8px;">Số hóa toàn diện quy trình giảng dạy từ Mầm non đến THPT</h3>
            <p>Hỗ trợ đầy đủ 15 trợ lý soạn kế hoạch bài dạy (2345, 5512, 2 cột, STEM/STEAM, SKKN), ma trận & đảo mã đề Công văn 7991 kiểm tra chuẩn tổng 10 điểm, trình chiếu bài giảng tỷ lệ 16:9/4:3 và sổ giáo viên chủ nhiệm bảo mật cục bộ.</p>
            <div class="flex flex-wrap gap-2 mt-2">
              <a href="#giao-duc-so?tab=assistant" class="btn btn-primary btn-sm">${iconSvg('fileText', 16)} Soạn giáo án AI</a>
              <a href="#giao-duc-so?tab=exam" class="btn btn-gold btn-sm">${iconSvg('check', 16)} Tạo đề CV 7991 & Đảo đề</a>
              <a href="#giao-duc-so?tab=homeroom" class="btn btn-secondary btn-sm">${iconSvg('school', 16)} Sổ Chủ nhiệm</a>
            </div>
          </div>
          <div class="category-showcase-img">
            <img src="./assets/images/edu-digital.jpg" alt="Minh họa chuyên mục Giáo dục số AI MASTER 360" />
          </div>
        </div>

        <div class="grid-auto" id="home-edu-grid">
          ${eduCards.map(renderToolCard).join('')}
        </div>
      </section>

      <!-- 3. HÀNH CHÍNH – VĂN PHÒNG & TRỢ LÝ VĂN PHÒNG AI – QUẢN TRỊ NHÀ TRƯỜNG -->
      <section class="section-block" id="sec-admin">
        <div class="section-header">
          <div class="section-title-group">
            <div class="section-icon">${iconSvg('building', 24)}</div>
            <div>
              <h2 class="section-title">3. Hành chính – Trợ lý Văn phòng AI & Quản trị Nhà trường</h2>
              <p class="section-subtitle">Trình soạn thảo 2 cột khổ A4 chuẩn NĐ 30/2020/NĐ-CP, Tham mưu văn bản, Tổng hợp báo cáo đa nguồn & Điều hành nhà trường</p>
            </div>
          </div>
          <div class="flex flex-wrap gap-2">
            <a href="#hanh-chinh" class="btn btn-primary btn-sm">Trình soạn thảo A4</a>
            <a href="#tro-ly-van-phong-ai" class="btn btn-gold btn-sm">Trợ lý Văn phòng AI</a>
          </div>
        </div>

        <div class="grid-2 mb-3">
          <div class="category-showcase" style="grid-template-columns:1fr;margin-bottom:0;">
            <div class="category-showcase-img">
              <img src="./assets/images/admin-office.jpg" alt="Minh họa Hành chính văn phòng chuẩn Nghị định 30" />
            </div>
            <div>
              <h3 style="color:var(--orange-700);">Soạn thảo 22 loại văn bản chuẩn Nghị định 30/2020/NĐ-CP</h3>
              <p>Phân biệt đúng thể thức Công văn, Quyết định, Kế hoạch, Báo cáo, Tờ trình, Biên bản, Giấy mời... Xem trước khổ giấy A4 thời gian thực, kiểm tra thể thức, xuất Word và in ấn chuẩn lề.</p>
              <div class="flex flex-wrap gap-2">
                <a href="#hanh-chinh?tab=editor" class="btn btn-primary btn-sm">${iconSvg('fileText', 16)} Mở Trình A4</a>
                <a href="#hanh-chinh?tab=meeting" class="btn btn-secondary btn-sm">${iconSvg('mic', 16)} Thư ký cuộc họp</a>
                <a href="#hanh-chinh?tab=legal" class="btn btn-secondary btn-sm">${iconSvg('shield', 16)} Kho pháp luật</a>
              </div>
            </div>
          </div>

          <div class="category-showcase" style="grid-template-columns:1fr;margin-bottom:0;">
            <div class="category-showcase-img">
              <img src="./assets/images/office-ai-school.jpg" alt="Minh họa Trợ lý Văn phòng AI và Quản trị Nhà trường" />
            </div>
            <div>
              <h3 style="color:var(--orange-700);">Trợ lý Văn phòng AI & Điều hành Quản trị Nhà trường</h3>
              <p>Tham mưu văn bản từ 7 nguồn công việc, chấm điểm văn bản (/100), tổng hợp báo cáo đa đơn vị có trích nguồn, bảng Excel chỉ tiêu, lịch công tác tuần BGH, sổ văn thư đi–đến và kiểm định chất lượng.</p>
              <div class="flex flex-wrap gap-2">
                <a href="#tro-ly-van-phong-ai" class="btn btn-primary btn-sm">${iconSvg('briefcase', 16)} Mở Trợ lý Văn phòng AI (10 công cụ)</a>
                <a href="#quan-tri-nha-truong" class="btn btn-gold btn-sm">${iconSvg('school', 16)} Quản trị nhà trường</a>
                <a href="#tro-ly-van-phong-ai?sec=templates" class="btn btn-secondary btn-sm">${iconSvg('folder', 15)} Kho mẫu văn bản</a>
              </div>
            </div>
          </div>
        </div>

        <div class="grid-auto" id="home-admin-grid">
          ${adminCards.map(renderToolCard).join('')}
        </div>
      </section>

      <!-- 4. CÔNG CỤ AI THÔNG MINH -->
      <section class="section-block" id="sec-ai">
        <div class="section-header">
          <div class="section-title-group">
            <div class="section-icon">${iconSvg('cpu', 24)}</div>
            <div>
              <h2 class="section-title">4. Công cụ AI thông minh & Đa phương tiện</h2>
              <p class="section-subtitle">Tạo ảnh 25 phong cách, Storyboard Video nhất quán nhân vật, xử lý âm thanh WAV & tối ưu ảnh trực tiếp</p>
            </div>
          </div>
          <a href="#cong-cu-ai" class="btn btn-primary btn-sm">Mở Công cụ AI</a>
        </div>

        <div class="category-showcase reverse">
          <div class="category-showcase-img">
            <img src="./assets/images/ai-studio-resources.jpg" alt="Minh họa Studio Công cụ AI và Đa phương tiện" />
          </div>
          <div>
            <h3 style="color:var(--orange-700);">Sáng tạo nội dung đa phương tiện minh bạch chi phí</h3>
            <p>Chế độ mặc định không gọi API trả phí: hỗ trợ dựng Prompt tạo ảnh 25 phong cách có ảnh tham chiếu, chia cảnh Storyboard Video đồng nhất nhân vật sang Google Flow/Veo, cắt xuất âm thanh WAV và nén/đổi định dạng ảnh ngay trên trình duyệt.</p>
            <div class="flex flex-wrap gap-2 mt-2">
              <a href="#cong-cu-ai?tab=image" class="btn btn-primary btn-sm">${iconSvg('sparkles', 16)} Studio Hình ảnh</a>
              <a href="#cong-cu-ai?tab=video" class="btn btn-gold btn-sm">${iconSvg('video', 16)} Video & Storyboard</a>
              <a href="#cong-cu-ai?tab=audio" class="btn btn-secondary btn-sm">${iconSvg('mic', 16)} Âm thanh WAV</a>
            </div>
          </div>
        </div>

        <div class="grid-auto" id="home-ai-grid">
          ${aiCards.map(renderToolCard).join('')}
        </div>
      </section>

      <!-- 5. TRÒ CHƠI GIÁO DỤC & TIỆN ÍCH LỚP HỌC -->
      <section class="section-block" id="sec-games">
        <div class="section-header">
          <div class="section-title-group">
            <div class="section-icon">${iconSvg('gamepad', 24)}</div>
            <div>
              <h2 class="section-title">5. Trò chơi giáo dục & Tiện ích lớp học</h2>
              <p class="section-subtitle">40 trò chơi tương tác xuất tệp HTML ngoại tuyến & ${CLASSROOM_UTILITIES.length} tiện ích lớp học mở là dùng ngay</p>
            </div>
          </div>
          <div class="flex flex-wrap gap-2">
            <a href="#tro-choi" class="btn btn-primary btn-sm">Kho 40 Trò chơi</a>
            <a href="#tien-ich-lop-hoc" class="btn btn-gold btn-sm">Tiện ích lớp học</a>
          </div>
        </div>

        <div class="category-showcase">
          <div>
            <h3 style="color:var(--orange-700);">Trình chiếu toàn màn hình · Âm thanh sống động · Chủ động điều khiển</h3>
            <p>Tự nhập danh sách học sinh và bộ câu hỏi, chọn đồng hồ 5–60 giây kèm nút <strong>Bắt đầu</strong>. Cam kết <strong>không tự ý mở đáp án hay mảnh ghép khi hết giờ</strong> — chỉ mở khi học sinh trả lời đúng hoặc giáo viên chủ động công bố.</p>
            <div class="flex flex-wrap gap-2 mt-2">
              <a href="#tro-choi?game=vong-quay" class="btn btn-primary btn-sm">Vòng quay may mắn</a>
              <a href="#tro-choi?game=dua-vit" class="btn btn-secondary btn-sm">Đua vịt</a>
              <a href="#tro-choi?game=rung-chuong-vang" class="btn btn-secondary btn-sm">Rung chuông vàng</a>
              <a href="#tro-choi?game=buc-tranh-bi-an" class="btn btn-secondary btn-sm">Bức tranh bí ẩn</a>
            </div>
          </div>
          <div class="category-showcase-img">
            <img src="./assets/images/games-classroom.jpg" alt="Minh họa Trò chơi giáo dục tương tác" />
          </div>
        </div>

        <div class="grid-auto" id="home-game-grid">
          ${gameCards.map(renderToolCard).join('')}
        </div>
      </section>

      <!-- 6. HỌC LIỆU MỚI NHẤT -->
      <section class="section-block" id="sec-resources">
        <div class="section-header">
          <div class="section-title-group">
            <div class="section-icon">${iconSvg('folder', 24)}</div>
            <div>
              <h2 class="section-title">6. Kho Học liệu mới nhất</h2>
              <p class="section-subtitle">Phân loại khoa học theo cấp học, môn học, bộ sách và định dạng tài liệu</p>
            </div>
          </div>
          <a href="#kho-hoc-lieu" class="btn btn-primary btn-sm">Xem Kho học liệu</a>
        </div>
        <div class="grid-3">
          ${(resources || []).slice(0, 6).map((r) => `
            <article class="card card-hover" style="display:flex;flex-direction:column;justify-content:space-between;">
              <div>
                <div class="flex justify-between items-center mb-1 flex-wrap gap-1">
                  <span class="badge ${r.isPaid ? 'badge-pro' : 'badge-free'}">${r.isPaid ? 'Trả phí' : 'Miễn phí'}</span>
                  <span class="badge badge-featured">${escapeHtml(r.level)} · ${escapeHtml(r.format)}</span>
                </div>
                <h3 style="font-size:21px;margin:8px 0 6px;">${escapeHtml(r.title)}</h3>
                <p class="text-muted" style="font-size:16.5px;">${escapeHtml(r.desc)}</p>
              </div>
              <div class="flex justify-between items-center mt-2">
                <small class="text-muted">Cập nhật: ${escapeHtml(r.updatedAt)}</small>
                <a href="${escapeHtml(r.url || '#kho-hoc-lieu')}" class="btn btn-primary btn-sm">${iconSvg('download', 15)} Mở / Tải về</a>
              </div>
            </article>
          `).join('')}
        </div>
      </section>

      <!-- 7. PROMPT VÀ SKILL AI -->
      <section class="section-block" id="sec-prompts">
        <div class="section-header">
          <div class="section-title-group">
            <div class="section-icon">${iconSvg('sparkles', 24)}</div>
            <div>
              <h2 class="section-title">7. Kho Prompt và Skill AI</h2>
              <p class="section-subtitle">Sao chép câu lệnh chuẩn hóa cho Giáo dục, Slide, Đề thi 7991, SKKN, Văn bản Hành chính và Video</p>
            </div>
          </div>
          <a href="#kho-prompt-skill" class="btn btn-primary btn-sm">Xem toàn bộ Prompt & Skill</a>
        </div>
        <div class="grid-3">
          ${(prompts || []).slice(0, 6).map((p) => `
            <article class="card card-hover" style="display:flex;flex-direction:column;justify-content:space-between;">
              <div>
                <div class="flex justify-between items-center mb-1">
                  <span class="badge badge-new">${escapeHtml(p.category)}</span>
                  <span class="badge badge-free">${escapeHtml(p.version)}</span>
                </div>
                <h3 style="font-size:21px;margin:6px 0;">${escapeHtml(p.name)}</h3>
                <p style="font-size:16.5px;color:var(--text-secondary);">${escapeHtml(p.desc)}</p>
              </div>
              <div class="flex gap-2 mt-2">
                <button type="button" class="btn btn-primary btn-sm home-copy-prompt" data-pid="${escapeHtml(p.id)}">${iconSvg('copy', 15)} Sao chép Prompt</button>
                <a href="#kho-prompt-skill" class="btn btn-secondary btn-sm">Chi tiết</a>
              </div>
            </article>
          `).join('')}
        </div>
      </section>

      <!-- 8. KHÓA HỌC NỔI BẬT -->
      <section class="section-block" id="sec-courses">
        <div class="section-header">
          <div class="section-title-group">
            <div class="section-icon">${iconSvg('award', 24)}</div>
            <div>
              <h2 class="section-title">8. Khóa học nổi bật</h2>
              <p class="section-subtitle">Lộ trình thực hành AI, PowerPoint, Canva, Trò chơi HTML và Chuyển đổi số nhà trường</p>
            </div>
          </div>
          <a href="#khoa-hoc" class="btn btn-primary btn-sm">Xem tất cả Khóa học</a>
        </div>
        <div class="grid-4">
          ${(courses || []).slice(0, 4).map((c) => `
            <article class="card card-hover" style="display:flex;flex-direction:column;justify-content:space-between;">
              <div>
                <div class="flex justify-between items-center mb-1">
                  <span class="badge ${c.isPaid ? 'badge-pro' : 'badge-free'}">${c.isPaid ? 'Nâng cao' : 'Miễn phí'}</span>
                  <small class="text-muted">${escapeHtml(c.duration)}</small>
                </div>
                <h3 style="font-size:20px;margin:8px 0;">${escapeHtml(c.title)}</h3>
                <p style="font-size:16px;color:var(--text-secondary);">${escapeHtml(c.desc)}</p>
              </div>
              <a href="#khoa-hoc" class="btn btn-secondary btn-sm w-full mt-2">Vào học (${c.lessonsCount} bài)</a>
            </article>
          `).join('')}
        </div>
      </section>

      <!-- 9. SẢN PHẨM SỐ -->
      <section class="section-block" id="sec-shop">
        <div class="section-header">
          <div class="section-title-group">
            <div class="section-icon">${iconSvg('shoppingBag', 24)}</div>
            <div>
              <h2 class="section-title">9. Cửa hàng Sản phẩm số</h2>
              <p class="section-subtitle">Bộ giáo án, Template PowerPoint/Canva, Bộ trò chơi ngoại tuyến, Bộ Prompt & Skill</p>
            </div>
          </div>
          <a href="#cua-hang" class="btn btn-primary btn-sm">Vào Cửa hàng</a>
        </div>
        <div class="grid-3">
          ${(products || []).slice(0, 3).map((sp) => `
            <article class="card card-hover" style="display:flex;flex-direction:column;justify-content:space-between;">
              <div>
                <span class="badge badge-featured">${escapeHtml(sp.category)}</span>
                <h3 style="font-size:21px;margin:8px 0 6px;">${escapeHtml(sp.name)}</h3>
                <p style="font-size:16.5px;color:var(--text-secondary);">${escapeHtml(sp.desc)}</p>
              </div>
              <div class="flex items-center justify-between mt-2">
                <div>
                  <strong style="font-size:21px;color:var(--orange-700);">${formatCurrency(sp.salePrice)}</strong>
                  ${sp.price > sp.salePrice ? `<span style="text-decoration:line-through;color:var(--text-muted);margin-left:6px;font-size:15px;">${formatCurrency(sp.price)}</span>` : ''}
                </div>
                <a href="#cua-hang" class="btn btn-primary btn-sm">Xem chi tiết</a>
              </div>
            </article>
          `).join('')}
        </div>
      </section>

      <!-- 10. VIDEO HƯỚNG DẪN -->
      <section class="section-block" id="sec-videos">
        <div class="section-header">
          <div class="section-title-group">
            <div class="section-icon">${iconSvg('video', 24)}</div>
            <div>
              <h2 class="section-title">10. Video hướng dẫn thực hành</h2>
              <p class="section-subtitle">Hướng dẫn từng bước trực quan cho giáo viên, lãnh đạo và cán bộ hành chính</p>
            </div>
          </div>
          <a href="#huong-dan" class="btn btn-secondary btn-sm">Xem sổ tay hướng dẫn</a>
        </div>
        <div class="grid-3">
          <div class="card-soft">
            <div style="background:var(--gradient-soft);border-radius:14px;padding:22px;text-align:center;color:var(--orange-700);margin-bottom:10px;">${iconSvg('book', 38)}</div>
            <h3 style="font-size:20px;">Soạn giáo án & Đảo đề CV 7991 trong 5 phút</h3>
            <p class="text-muted" style="font-size:16px;">Hướng dẫn nhập yêu cầu, kiểm tra ma trận tổng 10 điểm và xuất tệp Word sạch đẹp.</p>
            <a href="#giao-duc-so" class="btn btn-secondary btn-sm">${iconSvg('play', 15)} Thực hành trực tiếp</a>
          </div>
          <div class="card-soft">
            <div style="background:var(--gradient-soft);border-radius:14px;padding:22px;text-align:center;color:var(--orange-700);margin-bottom:10px;">${iconSvg('building', 38)}</div>
            <h3 style="font-size:20px;">Soạn Công văn NĐ 30 & Tham mưu Văn phòng AI</h3>
            <p class="text-muted" style="font-size:16px;">Quy trình bóc tách văn bản đến, chấm điểm thể thức và tổng hợp báo cáo đa đơn vị.</p>
            <a href="#tro-ly-van-phong-ai" class="btn btn-secondary btn-sm">${iconSvg('play', 15)} Mở Trợ lý Văn phòng AI</a>
          </div>
          <div class="card-soft">
            <div style="background:var(--gradient-soft);border-radius:14px;padding:22px;text-align:center;color:var(--orange-700);margin-bottom:10px;">${iconSvg('gamepad', 38)}</div>
            <h3 style="font-size:20px;">Tạo Trò chơi lớp học & Tải HTML ngoại tuyến</h3>
            <p class="text-muted" style="font-size:16px;">Tự sửa danh sách học sinh, câu hỏi và tải file chạy không cần Internet trên máy chiếu.</p>
            <a href="#tro-choi" class="btn btn-secondary btn-sm">${iconSvg('play', 15)} Mở thư viện trò chơi</a>
          </div>
        </div>
      </section>

      <!-- 11. THÔNG BÁO & CẬP NHẬT + 12. LIÊN HỆ, HỖ TRỢ -->
      <section class="section-block" id="sec-updates-support">
        <div class="grid-2">
          <div>
            <div class="section-header">
              <div class="section-title-group">
                <div class="section-icon">${iconSvg('bell', 24)}</div>
                <div>
                  <h2 class="section-title">11. Thông báo & Cập nhật</h2>
                </div>
              </div>
            </div>
            ${(announcements || []).map((a) => `
              <div class="card-soft mb-2">
                <div class="flex justify-between items-center mb-1">
                  <span class="badge badge-featured">${escapeHtml(a.type)}</span>
                  <small class="text-muted">${escapeHtml(a.date)}</small>
                </div>
                <h4 style="margin-bottom:4px;">${escapeHtml(a.title)}</h4>
                <p style="margin:0;font-size:16.5px;color:var(--text-secondary);">${escapeHtml(a.content)}</p>
              </div>
            `).join('')}
          </div>

          <div>
            <div class="section-header">
              <div class="section-title-group">
                <div class="section-icon">${iconSvg('message', 24)}</div>
                <div>
                  <h2 class="section-title">12. Liên hệ & Hỗ trợ vận hành</h2>
                </div>
              </div>
            </div>
            <div class="card">
              <div style="display:flex;gap:18px;align-items:flex-start;flex-wrap:wrap;">
                <div style="flex:1;min-width:220px;">
                  <h3 style="color:var(--orange-700);margin-bottom:8px;">Trung tâm hỗ trợ ${escapeHtml(siteConfig.brandName)}</h3>
                  <p>Cần hỗ trợ cài đặt tên miền, gắn cơ sở dữ liệu Supabase miễn phí, cấu hình cổng QR ngân hàng hoặc tùy biến theo đơn vị trường học?</p>
                  <ul style="padding-left:20px;line-height:1.7;">
                    ${siteConfig.contacts?.facebook ? `<li><strong>Facebook chính thức:</strong> <a href="${escapeHtml(siteConfig.contacts.facebook)}" target="_blank" rel="noopener noreferrer" style="word-break:break-all;">${escapeHtml(siteConfig.contacts.facebook)}</a></li>` : ''}
                    ${siteConfig.contacts?.zalo ? `<li><strong>Zalo hỗ trợ:</strong> ${escapeHtml(siteConfig.contacts.zalo)}</li>` : ''}
                    <li><strong>Hướng dẫn chi tiết:</strong> <a href="#huong-dan">Xem sổ tay vận hành &amp; cấu hình</a></li>
                    <li><strong>Chương trình Cộng tác viên:</strong> <a href="#cong-tac-vien">Nhận mã mời &amp; chia sẻ hoa hồng</a></li>
                  </ul>
                  <div class="flex flex-wrap gap-2 mt-2">
                    ${siteConfig.contacts?.facebook ? `<a href="${escapeHtml(siteConfig.contacts.facebook)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">${iconSvg('globe', 16)} Kết nối Facebook</a>` : ''}
                    ${siteConfig.contacts?.zaloQrUrl ? `<button type="button" class="btn btn-gold btn-sm" id="home-open-zalo-qr">${iconSvg('message', 16)} Quét QR Zalo</button>` : ''}
                    <a href="#cong-tac-vien" class="btn btn-secondary btn-sm">${iconSvg('share', 16)} Cổng Cộng tác viên</a>
                    <a href="#huong-dan" class="btn btn-secondary btn-sm">${iconSvg('info', 16)} Mở Hướng dẫn</a>
                  </div>
                </div>
                ${siteConfig.contacts?.zaloQrUrl ? `
                  <div style="width:168px;flex-shrink:0;text-align:center;background:#FFF7ED;border:1.5px solid var(--border-orange);border-radius:14px;padding:10px;">
                    <img src="${escapeHtml(siteConfig.contacts.zaloQrUrl)}" alt="Danh thiếp Zalo Thanh Nhất" style="width:144px;height:auto;border-radius:10px;display:block;margin:0 auto 6px;cursor:pointer;" id="home-zalo-img" />
                    <div style="font-size:14px;font-weight:700;color:var(--orange-700);">Zalo · Thanh Nhất</div>
                    <div style="font-size:12.5px;color:var(--text-muted);">Quét mã để liên hệ</div>
                  </div>
                ` : ''}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  `;

  function renderDiscoveryPanel() {
    const favCount = (store.getState().favorites || []).length;
    const pillsEl = container.querySelector('#home-cat-pills');
    const gridEl = container.querySelector('#home-discovery-grid');
    const countEl = container.querySelector('#home-filter-count');

    pillsEl.innerHTML = filterCategories.map((c) => {
      const lbl = c === 'Yêu thích' ? `${iconSvg('heart', 14)} Yêu thích (${favCount})` : escapeHtml(c);
      return `<button type="button" class="btn ${filterCat === c ? 'btn-primary' : 'btn-secondary'} btn-sm home-cat-btn" data-cat="${escapeHtml(c)}">${lbl}</button>`;
    }).join('');

    const q = searchQ.trim().toLowerCase();
    const list = discoveryPool.filter((t) => {
      const okCat = matchesCategory(t, filterCat);
      const okQ = !q || `${t.name} ${t.desc} ${t.category || ''}`.toLowerCase().includes(q);
      return okCat && okQ;
    });

    const displayList = (filterCat === 'Tất cả' && !q) ? allFeatured : list.slice(0, 12);
    countEl.textContent = filterCat === 'Yêu thích'
      ? `Công cụ yêu thích: ${displayList.length}`
      : `Hiển thị ${displayList.length} công cụ phù hợp`;

    if (!displayList.length) {
      gridEl.innerHTML = filterCat === 'Yêu thích'
        ? `<div class="notice notice-info" style="grid-column:1/-1;">Bạn chưa đánh dấu công cụ yêu thích nào. Nhấn biểu tượng trái tim trên bất kỳ thẻ công cụ nào để lưu nhanh vào đây!</div>`
        : `<div class="notice notice-warning" style="grid-column:1/-1;">Không tìm thấy công cụ nào khớp với "${escapeHtml(searchQ)}" trong chuyên mục "${escapeHtml(filterCat)}".</div>`;
    } else {
      gridEl.innerHTML = displayList.map(renderToolCard).join('');
      bindToolCardEvents(gridEl, discoveryPool, renderDiscoveryPanel);
    }

    pillsEl.querySelectorAll('.home-cat-btn').forEach((b) => {
      b.addEventListener('click', () => {
        filterCat = b.dataset.cat;
        renderDiscoveryPanel();
      });
    });
  }

  renderDiscoveryPanel();
  bindLiveTrialSection(container);
  container.querySelector('#trial-admin-upload-app')?.addEventListener('click', () => {
    openAdminAppLinkModal({
      presetCategory: 'Giáo dục số',
      onSaved: () => renderHomePage(container)
    });
  });

  container.querySelector('#home-tool-search')?.addEventListener('input', (e) => {
    searchQ = e.target.value;
    renderDiscoveryPanel();
  });

  ['#home-edu-grid', '#home-admin-grid', '#home-ai-grid', '#home-game-grid'].forEach((sel) => {
    const g = container.querySelector(sel);
    if (g) bindToolCardEvents(g, discoveryPool, renderDiscoveryPanel);
  });

  container.querySelectorAll('.home-copy-prompt').forEach((btn) => {
    btn.addEventListener('click', () => {
      const p = (prompts || []).find((x) => x.id === btn.dataset.pid);
      if (p) copyToClipboard(p.prompt, `Đã sao chép "${p.name}"!`);
    });
  });

  const openHomeZaloQr = () => {
    if (!siteConfig.contacts?.zaloQrUrl) return;
    openModal({
      title: `Danh thiếp Zalo – ${siteConfig.contacts.zalo || 'Thanh Nhất'}`,
      bodyHtml: `
        <div class="text-center">
          <p class="text-muted mb-2">Mở ứng dụng <strong>Zalo</strong> trên điện thoại và quét mã QR bên dưới để kết nối trực tiếp:</p>
          <img src="${escapeHtml(siteConfig.contacts.zaloQrUrl)}" alt="Danh thiếp Zalo Thanh Nhất" style="max-width:340px;width:100%;border-radius:16px;border:2px solid var(--orange-500);" />
        </div>
      `
    });
  };
  container.querySelector('#home-open-zalo-qr')?.addEventListener('click', openHomeZaloQr);
  container.querySelector('#home-zalo-img')?.addEventListener('click', openHomeZaloQr);
}
