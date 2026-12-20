/**
 * AI MASTER 360 - Mảng 1: GIÁO DỤC SỐ
 * A. Trợ lý giáo viên AI (15 công cụ)
 * B. Tạo đề thi, Ma trận, Bảng đặc tả, CV 7991 & Đảo đề thực tế
 * C. Thiết kế bài giảng điện tử (16:9 / 4:3 Live Slide Studio)
 * D. Góc Mầm non (3–4, 4–5, 5–6 tuổi)
 * E. Giáo viên chủ nhiệm (Quản lý lớp cục bộ bảo mật + Xuất Excel CSV)
 */
import { store } from '../store.js';
import { TEACHER_AI_TOOLS, EXAM_TOOLS, SLIDE_TOOLS, PRESCHOOL_ITEMS } from '../data/catalog.js';
import { escapeHtml, showToast, copyToClipboard, toggleFullscreen, openModal } from '../utils/ui.js';
import { undoManager } from '../utils/undoManager.js';
import { exportWordDoc, exportCSV, exportTextFile } from '../utils/export.js';
import { aiService } from '../services/aiService.js';
import { iconSvg } from '../utils/icons.js';
import { renderDomainAppSection, bindDomainAppSection } from '../components/domainAppHub.js';
import { renderDomainAudioSection, bindDomainAudioSection } from '../components/domainAudioHub.js';

export function renderEducationPage(container, params = {}) {
  let activeTab = params.tab || 'assistant';
  let selectedToolId = params.tool || TEACHER_AI_TOOLS[0].id;

  const tabs = [
    { id: 'assistant', label: `🤖 A. Trợ lý Giáo viên AI (${TEACHER_AI_TOOLS.length})` },
    { id: 'exam', label: '📝 B. Tạo Đề thi & CV 7991' },
    { id: 'slides', label: '📊 C. Bài giảng điện tử' },
    { id: 'preschool', label: '🧸 D. Góc Mầm non' },
    { id: 'homeroom', label: '🏫 E. Giáo viên chủ nhiệm' }
  ];

  function render() {
    const resCount = (store.getState().resources || []).filter((r) => r.status !== 'draft' && r.status !== 'pending' && r.status !== 'hidden').length;
    container.innerHTML = `
      <div class="container">
        <section class="page-banner">
          <div>
            <h1>📘 CHUYÊN TRANG GIÁO DỤC SỐ</h1>
            <p>Hỗ trợ toàn diện từ Mầm non đến THPT: Soạn giáo án GDPT 2018, Ma trận & Đề kiểm tra CV 7991, Slide bài giảng, Sổ chủ nhiệm bảo mật và Kho Học liệu số độc lập.</p>
          </div>
          <span class="badge badge-browser" style="font-size:16px;padding:8px 14px;">⚡ Hoạt động trực tiếp · Không gọi API trả phí</span>
        </section>

        <!-- Ô CHỨC NĂNG RIÊNG BIỆT: KHO HỌC LIỆU (ĐỘC LẬP HOÀN TOÀN, KHÔNG GỘP VÀO SOẠN GIÁO ÁN / AI) -->
        <section class="card mb-3" id="edu-standalone-resource-hub" style="border:2.5px solid var(--orange-600);border-radius:18px;background:linear-gradient(125deg,#FFF7ED 0%,#FFFFFF 58%,#FEF3C7 100%);box-shadow:0 12px 30px rgba(194,65,12,0.14);">
          <div class="flex justify-between items-center flex-wrap gap-3">
            <div style="display:flex;align-items:center;gap:16px;flex:1;min-width:280px;">
              <div style="width:76px;height:76px;border-radius:18px;background:linear-gradient(135deg,#C2410C,#F97316);color:#FFFFFF;display:flex;align-items:center;justify-content:center;flex-shrink:0;box-shadow:0 8px 20px rgba(234,88,12,0.28);border:2px solid #FDE68A;">
                ${iconSvg('folder', 38)}
              </div>
              <div>
                <div class="flex items-center gap-2 flex-wrap mb-1">
                  <span class="badge badge-featured" style="font-size:14px;">Thư viện học liệu số độc lập</span>
                  <span class="badge badge-free" style="font-size:14px;">4 cấp học · 28 nhóm học liệu · ${resCount} học liệu sẵn sàng</span>
                </div>
                <h2 style="margin:2px 0;color:#C2410C;font-size:26px;letter-spacing:0.3px;">KHO HỌC LIỆU</h2>
                <p style="margin:0;color:var(--text-secondary);font-size:16px;">
                  <strong>Hội tụ tri thức – Chia sẻ sáng tạo – Đồng hành cùng nhà giáo.</strong> Phân chia riêng Mầm non, Tiểu học (Lớp 1–5), THCS (Lớp 6–9), THPT (Lớp 10–12) — đầy đủ tìm kiếm, xem trước, tải lên, tải xuống và quản lý.
                </p>
              </div>
            </div>
            <div class="flex flex-wrap gap-2">
              <a href="#kho-hoc-lieu" id="edu-open-resource-hub-btn" class="btn btn-primary" style="font-size:17px;padding:12px 22px;border-radius:14px;">
                ${iconSvg('folder', 18)} Mở KHO HỌC LIỆU SỐ
              </a>
              <a href="#kho-hoc-lieu?action=upload" class="btn btn-gold" style="font-size:16px;padding:12px 18px;border-radius:14px;">
                ${iconSvg('upload', 17)} + Tải học liệu lên
              </a>
            </div>
          </div>
        </section>

        ${renderDomainAppSection({
          category: 'Giáo dục số',
          title: 'Kho Link App & Ứng dụng ngoài — Giáo dục số',
          subtitle: 'Các ứng dụng giảng dạy, giáo án AI, đề thi, Canva, Google AI Studio và học liệu liên kết do Quản trị viên tuyển chọn.'
        })}

        ${renderDomainAudioSection({
          category: activeTab === 'preschool' ? 'Mầm non' : 'Giáo dục số',
          title: activeTab === 'preschool' ? '🔊 Ô Âm thanh & Nhạc vận động — Mầm non (3–6 tuổi)' : '🔊 Ô Âm thanh bài giảng & File nghe — Giáo dục số',
          subtitle: activeTab === 'preschool'
            ? 'Nhạc khởi động, nhạc kể chuyện, bài hát mầm non do Admin cập nhật cho toàn hệ thống.'
            : 'File nghe Tiếng Anh, đọc mẫu Ngữ văn/Tiếng Việt và nhạc nền bài giảng do Admin cập nhật.'
        })}

        <div class="tabs-bar" role="tablist">
          ${tabs.map((t) => `
            <button type="button" class="tab-btn ${activeTab === t.id ? 'active' : ''}" data-tab="${t.id}">${t.label}</button>
          `).join('')}
        </div>

        <div id="edu-tab-content"></div>
      </div>
    `;

    bindDomainAppSection(container, { category: 'Giáo dục số', onChanged: render });
    bindDomainAudioSection(container, { category: activeTab === 'preschool' ? 'Mầm non' : 'Giáo dục số', onChanged: render });

    container.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeTab = btn.dataset.tab;
        render();
      });
    });

    const contentEl = container.querySelector('#edu-tab-content');
    if (activeTab === 'assistant') mountAssistantTab(contentEl, selectedToolId, (id) => { selectedToolId = id; });
    else if (activeTab === 'exam') mountExamTab(contentEl);
    else if (activeTab === 'slides') mountSlidesTab(contentEl);
    else if (activeTab === 'preschool') mountPreschoolTab(contentEl);
    else if (activeTab === 'homeroom') mountHomeroomTab(contentEl);
  }

  render();
}

/* ==================== A. TRỢ LÝ GIÁO VIÊN AI (15 CÔNG CỤ) ==================== */
function mountAssistantTab(el, initialToolId, onToolChange) {
  let currentId = initialToolId || TEACHER_AI_TOOLS[0].id;
  let generatedHtml = '';
  let generatedPrompt = '';

  function buildOutput(form) {
    const tool = TEACHER_AI_TOOLS.find((t) => t.id === currentId) || TEACHER_AI_TOOLS[0];
    const isTwoCol = currentId === 'ga-hai-cot';
    const isStem = currentId === 'bai-hoc-stem';
    const isSkkn = currentId === 'viet-skkn';
    const isComment = currentId === 'nhan-xet-hs';
    const isPreschool = currentId === 'ga-mam-non';
    const isExperience = currentId === 'hd-trai-nghiem';
    const isPlan = ['kh-giao-duc', 'kh-chu-nhiem', 'kh-chuyen-mon'].includes(currentId);

    generatedPrompt = `Đóng vai chuyên gia sư phạm Việt Nam. Hãy thực hiện yêu cầu: "${tool.name}".
- Cấp học: ${form.level} | Lớp: ${form.grade}
- Môn học / Hoạt động: ${form.subject}
- Bộ sách: ${form.book}
- Chủ đề / Tên bài: ${form.topic}
- Thời lượng: ${form.duration}
- Yêu cầu bổ sung: ${form.notes || 'Chuẩn mực sư phạm, phát triển năng lực học sinh.'}
${form.refText ? `\nTài liệu tham chiếu đính kèm:\n${form.refText.slice(0, 1500)}` : ''}
Trình bày chuẩn tiếng Việt, rõ mục tiêu, sản phẩm học tập và cách đánh giá.`;

    if (isComment) {
      generatedHtml = `
        <h3 style="text-align:center;">GỢI Ý NHẬN XÉT HỌC SINH (${escapeHtml(form.level)} – ${escapeHtml(form.grade)})</h3>
        <p><strong>Môn / Chủ đề:</strong> ${escapeHtml(form.subject)} – ${escapeHtml(form.topic)}</p>
        <ul>
          <li><strong>Mức Hoàn thành tốt:</strong> Em nắm vững kiến thức trọng tâm bài “${escapeHtml(form.topic)}”, tích cực phát biểu, hoàn thành xuất sắc nhiệm vụ nhóm và biết vận dụng sáng tạo vào thực tế.</li>
          <li><strong>Mức Hoàn thành:</strong> Em hiểu bài, thực hiện đầy đủ các yêu cầu cơ bản của môn ${escapeHtml(form.subject)}. Cần mạnh dạn trao đổi thêm với bạn và thầy/cô để phát huy tối đa năng lực.</li>
          <li><strong>Mức Cần cố gắng:</strong> Em đã có cố gắng tham gia học tập, tuy nhiên cần ôn kỹ lại kiến thức nền tảng của chủ đề “${escapeHtml(form.topic)}” và rèn thêm kỹ năng trình bày cẩn thận hơn.</li>
        </ul>
      `;
    } else if (isSkkn) {
      generatedHtml = `
        <h3 style="text-align:center;">ĐỀ CƯƠNG SÁNG KIẾN KINH NGHIỆM</h3>
        <p style="text-align:center;"><strong>Đề tài:</strong> ${escapeHtml(form.topic)} (${escapeHtml(form.subject)} – ${escapeHtml(form.level)})</p>
        <h4>I. ĐẶT VẤN ĐỀ</h4>
        <p>1. Lý do chọn đề tài: Xuất phát từ yêu cầu đổi mới phương pháp dạy học theo Chương trình GDPT 2018 đối với bộ sách ${escapeHtml(form.book)}.</p>
        <p>2. Mục đích, đối tượng, phạm vi và thời gian nghiên cứu: Áp dụng tại ${escapeHtml(form.grade)} (${escapeHtml(form.duration)}).</p>
        <h4>II. GIẢI QUYẾT VẤN ĐỀ</h4>
        <p>1. Cơ sở lý luận và thực tiễn (Thầy/cô điền số liệu khảo sát thực tế của đơn vị – hệ thống không tự bịa số liệu).</p>
        <p>2. Các giải pháp thực hiện:</p>
        <ul>
          <li><strong>Giải pháp 1:</strong> Xây dựng hệ thống học liệu trực quan gắn với nội dung "${escapeHtml(form.topic)}".</li>
          <li><strong>Giải pháp 2:</strong> Tổ chức hoạt động nhóm tích cực kết hợp trò chơi củng cố kiến thức.</li>
          <li><strong>Giải pháp 3:</strong> Ứng dụng công cụ số đánh giá thường xuyên và phản hồi kịp thời cho học sinh.</li>
        </ul>
        <p>3. Hiệu quả của sáng kiến (Bảng so sánh trước và sau áp dụng – điền số liệu thực tế kèm minh chứng).</p>
        <h4>III. KẾT LUẬN VÀ KIẾN NGHỊ</h4>
        <p>Khẳng định tính khả thi, khả năng nhân rộng và đề xuất điều kiện hỗ trợ.</p>
      `;
    } else if (isPreschool) {
      generatedHtml = `
        <h3 style="text-align:center;">KẾ HOẠCH TỔ CHỨC HOẠT ĐỘNG GIÁO DỤC MẦM NON</h3>
        <p><strong>Độ tuổi:</strong> ${escapeHtml(form.grade)} | <strong>Lĩnh vực:</strong> ${escapeHtml(form.subject)} | <strong>Thời lượng:</strong> ${escapeHtml(form.duration)}</p>
        <p><strong>Chủ đề / Đề tài:</strong> ${escapeHtml(form.topic)}</p>
        <h4>I. MỤC ĐÍCH – YÊU CẦU</h4>
        <ul>
          <li><strong>Kiến thức:</strong> Trẻ nhận biết và gọi đúng tên các sự vật, hiện tượng gắn với đề tài "${escapeHtml(form.topic)}".</li>
          <li><strong>Kỹ năng:</strong> Rèn kỹ năng quan sát, diễn đạt câu trọn vẹn và hợp tác vui vẻ cùng bạn.</li>
          <li><strong>Thái độ:</strong> Trẻ hứng thú tham gia hoạt động, biết giữ gìn đồ dùng và yêu quý môi trường xung quanh.</li>
        </ul>
        <h4>II. CHUẨN BỊ</h4>
        <p>- Đồ dùng của cô: Nhạc nền mầm non, tranh ảnh trực quan, trò chơi tương tác AI MASTER 360.<br/>- Đồ dùng của trẻ: Rổ đồ chơi, thẻ hình phù hợp độ tuổi ${escapeHtml(form.grade)}.</p>
        <h4>III. TIẾN HÀNH TỔ CHỨC HOẠT ĐỘNG (3 PHẦN CHUẨN GDMN)</h4>
        <p><strong>1. Ổn định tổ chức – Gây hứng thú:</strong> Cô và trẻ cùng hát vận động nhẹ dẫn nhập vào đề tài "${escapeHtml(form.topic)}".</p>
        <p><strong>2. Nội dung chính (Trải nghiệm &amp; Trò chơi củng cố):</strong> Trẻ quan sát, đàm thoại, trải nghiệm trực tiếp và tham gia trò chơi vận động nhẹ nhàng. ${escapeHtml(form.notes)}</p>
        <p><strong>3. Kết thúc:</strong> Cô nhận xét khen ngợi trẻ, chuyển tiếp hoạt động nhẹ nhàng.</p>
      `;
    } else if (isExperience) {
      generatedHtml = `
        <h3 style="text-align:center;">KẾ HOẠCH TỔ CHỨC HOẠT ĐỘNG TRẢI NGHIỆM – HƯỚNG NGHIỆP</h3>
        <p><strong>Cấp học / Lớp:</strong> ${escapeHtml(form.level)} – ${escapeHtml(form.grade)} | <strong>Chủ đề:</strong> ${escapeHtml(form.topic)} (${escapeHtml(form.duration)})</p>
        <h4>I. MỤC TIÊU NĂNG LỰC &amp; PHẨM CHẤT</h4>
        <p>Hình thành kỹ năng thích ứng, hợp tác, giao tiếp và trách nhiệm cộng đồng thông qua chủ đề "${escapeHtml(form.topic)}".</p>
        <h4>II. TỔ CHỨC 3 LOẠI HÌNH HOẠT ĐỘNG</h4>
        <ul>
          <li><strong>1. Sinh hoạt dưới cờ:</strong> Giao lưu chủ điểm, biểu diễn tiểu phẩm hoặc tọa đàm ngắn toàn trường.</li>
          <li><strong>2. Hoạt động giáo dục theo chủ đề:</strong> Trải nghiệm theo trạm / dự án nhóm, đóng vai xử lý tình huống thực tế và chia sẻ sản phẩm.</li>
          <li><strong>3. Sinh hoạt lớp:</strong> Sơ kết thi đua tuần, phản hồi trải nghiệm và cam kết hành động tuần mới. ${escapeHtml(form.notes)}</li>
        </ul>
      `;
    } else if (isPlan) {
      generatedHtml = `
        <h3 style="text-align:center;">${escapeHtml(tool.name.toUpperCase())} – NĂM HỌC 2026–2027</h3>
        <p><strong>Phạm vi:</strong> ${escapeHtml(form.level)} – ${escapeHtml(form.grade)} | <strong>Lĩnh vực:</strong> ${escapeHtml(form.subject)} | <strong>Chủ đề trọng tâm:</strong> ${escapeHtml(form.topic)}</p>
        <h4>I. ĐẶC ĐIỂM TÌNH HÌNH</h4>
        <p>- Thuận lợi &amp; Khó khăn: <em>[Giáo viên/Tổ chuyên môn điền số liệu thực tế của lớp/tổ – hệ thống không tự bịa số liệu]</em>.</p>
        <h4>II. CHỈ TIÊU PHẤN ĐẤU &amp; NHIỆM VỤ TRỌNG TÂM</h4>
        <p>1. Đổi mới phương pháp dạy học và kiểm tra đánh giá theo định hướng phát triển năng lực.<br/>2. Ứng dụng học liệu số và trò chơi tương tác nâng cao hứng thú học tập. ${escapeHtml(form.notes)}</p>
        <h4>III. KẾ HOẠCH TRIỂN KHAI THEO THÁNG / HỌC KỲ</h4>
        <table border="1" cellpadding="7" style="width:100%;border-collapse:collapse;">
          <tr><th>Thời gian</th><th>Nội dung trọng tâm</th><th>Người thực hiện</th><th>Sản phẩm / Minh chứng</th></tr>
          <tr><td>Học kỳ I</td><td>Ổn định nề nếp, xây dựng chuyên đề "${escapeHtml(form.topic)}"</td><td>GV / Tổ chuyên môn</td><td>Kế hoạch &amp; Biên bản sinh hoạt</td></tr>
          <tr><td>Học kỳ II</td><td>Nhân rộng mô hình hiệu quả, ôn tập &amp; đánh giá cuối năm</td><td>GV / Ban đại diện</td><td>Báo cáo tổng kết &amp; Minh chứng</td></tr>
        </table>
      `;
    } else if (isTwoCol) {
      generatedHtml = `
        <h3 style="text-align:center;">KẾ HOẠCH BÀI DẠY (MẪU HAI CỘT)</h3>
        <p><strong>Cấp học / Lớp:</strong> ${escapeHtml(form.level)} – ${escapeHtml(form.grade)} | <strong>Môn:</strong> ${escapeHtml(form.subject)} (${escapeHtml(form.book)})</p>
        <p><strong>Tên bài dạy:</strong> ${escapeHtml(form.topic)} | <strong>Thời lượng:</strong> ${escapeHtml(form.duration)}</p>
        <h4>I. MỤC TIÊU</h4>
        <p>- Kiến thức, năng lực đặc thù, năng lực chung và phẩm chất phù hợp chủ đề "${escapeHtml(form.topic)}".</p>
        <h4>II. TIẾN TRÌNH DẠY HỌC (BẢNG 2 CỘT)</h4>
        <table border="1" cellpadding="8" style="width:100%;border-collapse:collapse;">
          <tr>
            <th style="width:50%;">HOẠT ĐỘNG CỦA GIÁO VIÊN</th>
            <th style="width:50%;">HOẠT ĐỘNG CỦA HỌC SINH / SẢN PHẨM</th>
          </tr>
          <tr>
            <td><strong>1. Khởi động (5 phút):</strong> Tổ chức trò chơi/tình huống dẫn nhập vào bài "${escapeHtml(form.topic)}".</td>
            <td>Tham gia trả lời câu hỏi, nêu hiểu biết ban đầu và xác định nhiệm vụ học tập.</td>
          </tr>
          <tr>
            <td><strong>2. Hình thành kiến thức mới:</strong> Giao nhiệm vụ thảo luận theo sách ${escapeHtml(form.book)}, quan sát và hỗ trợ nhóm.</td>
            <td>Thảo luận nhóm, trình bày kết quả vào phiếu học tập và nhận xét lẫn nhau.</td>
          </tr>
          <tr>
            <td><strong>3. Luyện tập:</strong> Tổ chức bài tập củng cố phân hóa mức độ nhận biết – thông hiểu.</td>
            <td>Hoàn thành bài tập cá nhân/nhóm, đối chiếu đáp án và rút kinh nghiệm.</td>
          </tr>
          <tr>
            <td><strong>4. Vận dụng:</strong> Giao nhiệm vụ thực tế gắn với đời sống. ${escapeHtml(form.notes)}</td>
            <td>Thực hiện sản phẩm vận dụng và chia sẻ ở tiết học tiếp theo.</td>
          </tr>
        </table>
      `;
    } else {
      generatedHtml = `
        <h3 style="text-align:center;">${escapeHtml(tool.name.toUpperCase())}</h3>
        <p><strong>Cấp học & Lớp:</strong> ${escapeHtml(form.level)} – ${escapeHtml(form.grade)} | <strong>Môn học:</strong> ${escapeHtml(form.subject)}</p>
        <p><strong>Bộ sách:</strong> ${escapeHtml(form.book)} | <strong>Thời lượng:</strong> ${escapeHtml(form.duration)}</p>
        <p><strong>Chủ đề / Tên bài học:</strong> ${escapeHtml(form.topic)}</p>
        <h4>I. MỤC TIÊU</h4>
        <ul>
          <li><strong>Kiến thức:</strong> Học sinh trình bày và vận dụng được các nội dung cốt lõi của "${escapeHtml(form.topic)}".</li>
          <li><strong>Năng lực:</strong> Tự chủ và tự học, giao tiếp và hợp tác, giải quyết vấn đề và sáng tạo.</li>
          <li><strong>Phẩm chất:</strong> Chăm chỉ, trung thực, trách nhiệm trong học tập và sinh hoạt.</li>
        </ul>
        <h4>II. THIẾT BỊ DẠY HỌC VÀ HỌC LIỆU</h4>
        <p>- Giáo viên: Kế hoạch bài dạy, bài trình chiếu, phiếu học tập, trò chơi tương tác AI MASTER 360.</p>
        <p>- Học sinh: Sách giáo khoa (${escapeHtml(form.book)}), vở ghi, dụng cụ học tập.</p>
        <h4>III. TIẾN TRÌNH TỔ CHỨC HOẠT ĐỘNG ${isStem ? '(QUY TRÌNH STEM 5 BƯỚC)' : '(CHUẨN 4 HOẠT ĐỘNG)'}</h4>
        <p><strong>1. Hoạt động 1 – Khởi động / Xác định vấn đề:</strong> Tạo hứng thú kết nối thực tiễn dẫn vào bài "${escapeHtml(form.topic)}".</p>
        <p><strong>2. Hoạt động 2 – Hình thành kiến thức mới / Nghiên cứu kiến thức nền:</strong> Giao nhiệm vụ, tổ chức thảo luận, báo cáo và chốt kiến thức trọng tâm.</p>
        <p><strong>3. Hoạt động 3 – Luyện tập / Đề xuất & Chế tạo sản phẩm:</strong> Học sinh thực hành theo nhóm/cá nhân, đánh giá qua bảng kiểm (Rubric).</p>
        <p><strong>4. Hoạt động 4 – Vận dụng, mở rộng:</strong> Kết nối đời sống và giao nhiệm vụ tự học. ${form.notes ? `<em>Ghi chú riêng: ${escapeHtml(form.notes)}</em>` : ''}</p>
        ${form.refText ? `<h4>IV. TÓM LƯỢC TÀI LIỆU THAM CHIẾU ĐÃ TẢI LÊN</h4><p>${escapeHtml(form.refText.slice(0, 600))}</p>` : ''}
      `;
    }
  }

  const EDU_LEVEL_PRESETS = {
    'Mầm non': {
      gradeLabel: 'Độ tuổi',
      subjectLabel: 'Lĩnh vực / Hoạt động',
      grade: 'Mẫu giáo 4–5 tuổi',
      gradePh: 'VD: Nhà trẻ / Mẫu giáo 3–4, 4–5, 5–6 tuổi',
      subject: 'Khám phá khoa học',
      subjectPh: 'VD: Khám phá khoa học, Làm quen toán, Âm nhạc, Tạo hình, STEAM...',
      book: 'Chương trình GDMN / Dùng chung',
      topicLabel: 'Chủ đề / Tên hoạt động',
      topic: 'Khám phá sự kỳ diệu của nước',
      topicPh: 'VD: Sự kỳ diệu của nước, Thơ Mèo đi câu cá, STEAM Làm chong chóng...',
      duration: '25–30 phút',
      durationPh: 'VD: 25–30 phút',
      notesPh: 'VD: Phù hợp trẻ 4–5 tuổi, lồng ghép trò chơi vận động, âm nhạc, góc trải nghiệm STEAM...',
      refPh: 'Dán khung kế hoạch tuần/tháng hoặc mục tiêu phát triển lĩnh vực GDMN (tùy chọn)...'
    },
    'Tiểu học': {
      gradeLabel: 'Lớp học',
      subjectLabel: 'Môn học',
      grade: 'Lớp 4',
      gradePh: 'VD: Lớp 1, Lớp 2, Lớp 3, Lớp 4, Lớp 5',
      subject: 'Toán',
      subjectPh: 'VD: Toán, Tiếng Việt, Tự nhiên và Xã hội, Khoa học, Tin học...',
      book: 'Kết nối tri thức với cuộc sống',
      topicLabel: 'Chủ đề / Tên bài dạy',
      topic: 'Phép nhân các số có nhiều chữ số',
      topicPh: 'VD: Bảng nhân 6, Đọc hiểu bài thơ, Tự nhiên và Xã hội lớp 3...',
      duration: '1 tiết (35 phút)',
      durationPh: 'VD: 1 tiết (35 phút) hoặc 2 tiết (70 phút)',
      notesPh: 'VD: Bám sát Công văn 2345, tích hợp trò chơi khởi động, phiếu học tập in A4 cho học sinh Tiểu học...',
      refPh: 'Dán phân phối chương trình hoặc yêu cầu cần đạt bài học Tiểu học (tùy chọn)...'
    },
    'THCS': {
      gradeLabel: 'Lớp học',
      subjectLabel: 'Môn học',
      grade: 'Lớp 7',
      gradePh: 'VD: Lớp 6, Lớp 7, Lớp 8, Lớp 9',
      subject: 'Khoa học tự nhiên',
      subjectPh: 'VD: Toán, Ngữ văn, Tiếng Anh, Khoa học tự nhiên, Lịch sử và Địa lí...',
      book: 'Kết nối tri thức với cuộc sống',
      topicLabel: 'Chủ đề / Tên bài dạy',
      topic: 'Tốc độ và đo tốc độ',
      topicPh: 'VD: Tốc độ và đo tốc độ, Văn bản nghị luận, Phương trình bậc nhất...',
      duration: '2 tiết (90 phút)',
      durationPh: 'VD: 1 tiết (45 phút) hoặc 2 tiết (90 phút)',
      notesPh: 'VD: Bám sát Công văn 5512 (4 hoạt động), phiếu học tập nhóm đôi, phân hóa học sinh THCS...',
      refPh: 'Dán nội dung KHDH môn học hoặc văn bản nguồn THCS (tùy chọn)...'
    },
    'THPT': {
      gradeLabel: 'Lớp học',
      subjectLabel: 'Môn học / Chuyên đề',
      grade: 'Lớp 12',
      gradePh: 'VD: Lớp 10, Lớp 11, Lớp 12',
      subject: 'Toán',
      subjectPh: 'VD: Toán, Ngữ văn, Vật lí, Hóa học, Sinh học, GDKT&PL...',
      book: 'Kết nối tri thức với cuộc sống',
      topicLabel: 'Chủ đề / Tên bài dạy – Chuyên đề',
      topic: 'Ứng dụng đạo hàm khảo sát hàm số',
      topicPh: 'VD: Ứng dụng đạo hàm, Nghị luận xã hội, Ôn thi Tốt nghiệp THPT...',
      duration: '2 tiết (90 phút)',
      durationPh: 'VD: 2 tiết (90 phút) hoặc Chuyên đề 4 tiết',
      notesPh: 'VD: Định hướng năng lực THPT, lồng ghép câu hỏi Đúng/Sai và Trả lời ngắn chuẩn ôn thi tốt nghiệp...',
      refPh: 'Dán nội dung KHDH, chuyên đề học tập hoặc cấu trúc đề thi THPT (tùy chọn)...'
    }
  };

  function renderUI() {
    const activeTool = TEACHER_AI_TOOLS.find((t) => t.id === currentId) || TEACHER_AI_TOOLS[0];
    const initLevel = ['Mầm non', 'Tiểu học', 'THCS', 'THPT'].includes(activeTool.level) ? activeTool.level : 'THCS';
    const preset = EDU_LEVEL_PRESETS[initLevel] || EDU_LEVEL_PRESETS['THCS'];

    el.innerHTML = `
      <div class="grid-2" style="grid-template-columns: 340px 1fr;">
        <aside class="card-soft" style="max-height:760px;overflow-y:auto;">
          <h3 style="margin-bottom:12px;color:var(--orange-700);">15 Trợ lý Giáo viên AI</h3>
          <div style="display:flex;flex-direction:column;gap:8px;">
            ${TEACHER_AI_TOOLS.map((t) => `
              <button type="button" class="btn ${t.id === currentId ? 'btn-primary' : 'btn-ghost'} btn-sm" data-select-tool="${t.id}" style="justify-content:flex-start;text-align:left;white-space:normal;">
                <span>${t.icon}</span> <span>${escapeHtml(t.name)}</span>
              </button>
            `).join('')}
          </div>
        </aside>

        <div>
          <div class="card mb-3">
            <div class="flex items-center justify-between flex-wrap gap-2 mb-2">
              <h2 style="margin:0;color:var(--orange-700);">${activeTool.icon} ${escapeHtml(activeTool.name)}</h2>
              <span class="badge badge-browser">⚡ Tạo khung trực tiếp & Prompt AI</span>
            </div>
            <p class="text-muted">${escapeHtml(activeTool.desc)}</p>

            <form id="lesson-builder-form">
              <div class="grid-3">
                <div class="form-group">
                  <label class="form-label">Cấp học</label>
                  <select id="lb-level" class="form-select">
                    <option ${initLevel === 'Mầm non' ? 'selected' : ''}>Mầm non</option>
                    <option ${initLevel === 'Tiểu học' ? 'selected' : ''}>Tiểu học</option>
                    <option ${initLevel === 'THCS' ? 'selected' : ''}>THCS</option>
                    <option ${initLevel === 'THPT' ? 'selected' : ''}>THPT</option>
                  </select>
                </div>
                <div class="form-group">
                  <label class="form-label" id="lb-grade-lbl">${escapeHtml(preset.gradeLabel)}</label>
                  <input type="text" id="lb-grade" class="form-control" value="${escapeHtml(preset.grade)}" placeholder="${escapeHtml(preset.gradePh)}" required />
                </div>
                <div class="form-group">
                  <label class="form-label" id="lb-subject-lbl">${escapeHtml(preset.subjectLabel)}</label>
                  <input type="text" id="lb-subject" class="form-control" value="${escapeHtml(preset.subject)}" placeholder="${escapeHtml(preset.subjectPh)}" required />
                </div>
              </div>

              <div class="grid-3">
                <div class="form-group">
                  <label class="form-label">Bộ sách giáo khoa / Chương trình</label>
                  <select id="lb-book" class="form-select">
                    <option ${preset.book === 'Kết nối tri thức với cuộc sống' ? 'selected' : ''}>Kết nối tri thức với cuộc sống</option>
                    <option ${preset.book === 'Chân trời sáng tạo' ? 'selected' : ''}>Chân trời sáng tạo</option>
                    <option ${preset.book === 'Cánh diều' ? 'selected' : ''}>Cánh diều</option>
                    <option ${preset.book === 'Chương trình GDMN / Dùng chung' ? 'selected' : ''}>Chương trình GDMN / Dùng chung</option>
                  </select>
                </div>
                <div class="form-group">
                  <label class="form-label" id="lb-topic-lbl">${escapeHtml(preset.topicLabel)}</label>
                  <input type="text" id="lb-topic" class="form-control" value="${escapeHtml(preset.topic)}" placeholder="${escapeHtml(preset.topicPh)}" required />
                </div>
                <div class="form-group">
                  <label class="form-label">Thời lượng</label>
                  <input type="text" id="lb-duration" class="form-control" value="${escapeHtml(preset.duration)}" placeholder="${escapeHtml(preset.durationPh)}" required />
                </div>
              </div>

              <div class="grid-2">
                <div class="form-group">
                  <label class="form-label">Yêu cầu cụ thể</label>
                  <textarea id="lb-notes" class="form-textarea" style="min-height:80px;" placeholder="${escapeHtml(preset.notesPh)}"></textarea>
                </div>
                <div class="form-group">
                  <label class="form-label">Tải tệp tham chiếu (.txt, .md, .csv) hoặc dán nội dung</label>
                  <input type="file" id="lb-file" class="form-control mb-1" accept=".txt,.md,.csv,.html" />
                  <textarea id="lb-ref" class="form-textarea" style="min-height:60px;" placeholder="${escapeHtml(preset.refPh)}"></textarea>
                </div>
              </div>

              <div class="flex flex-wrap gap-2">
                <button type="submit" class="btn btn-primary">✨ Tạo khung bài soạn &amp; Câu lệnh AI</button>
                <button type="button" class="btn btn-gold" id="btn-edu-live-ai">🤖 Soạn chi tiết bằng AI Trực tiếp (Gemini)</button>
                <button type="button" class="btn btn-secondary" id="btn-copy-edu-prompt">📋 Sao chép Prompt cho ChatGPT / Gemini</button>
                <button type="button" class="btn btn-secondary" id="btn-export-edu-word">📥 Xuất tệp Word (.doc)</button>
                <button type="button" class="btn btn-ghost" onclick="window.print()">🖨️ In trang</button>
              </div>
            </form>
          </div>

          <div class="card-soft">
            <div class="flex items-center justify-between mb-2">
              <h3 style="margin:0;color:var(--orange-700);">📄 Bản xem trước & Chỉnh sửa trực tiếp</h3>
              <small class="text-muted">Nhấp trực tiếp vào khung bên dưới để chỉnh sửa chữ trước khi xuất Word</small>
            </div>
            <div id="edu-preview-editable" contenteditable="true" style="min-height:260px;background:#FFFFFF;color:#1F1610;padding:24px;border-radius:14px;border:2px solid var(--border-soft);line-height:1.65;">
              ${generatedHtml || '<p style="color:#785B46;font-style:italic;">Nhấn "Tạo khung bài soạn & Câu lệnh AI" ở trên để khởi tạo nội dung mẫu chuẩn cấu trúc Việt Nam.</p>'}
            </div>
          </div>
        </div>
      </div>
    `;

    el.querySelectorAll('[data-select-tool]').forEach((b) => {
      b.addEventListener('click', () => {
        currentId = b.dataset.selectTool;
        onToolChange?.(currentId);
        renderUI();
      });
    });

    // Dynamically align labels, defaults & placeholders whenever the teacher switches Cấp học
    el.querySelector('#lb-level')?.addEventListener('change', (e) => {
      const p = EDU_LEVEL_PRESETS[e.target.value] || EDU_LEVEL_PRESETS['THCS'];
      const gLbl = el.querySelector('#lb-grade-lbl');
      const sLbl = el.querySelector('#lb-subject-lbl');
      const tLbl = el.querySelector('#lb-topic-lbl');
      const gEl = el.querySelector('#lb-grade');
      const sEl = el.querySelector('#lb-subject');
      const bEl = el.querySelector('#lb-book');
      const tEl = el.querySelector('#lb-topic');
      const dEl = el.querySelector('#lb-duration');
      const nEl = el.querySelector('#lb-notes');
      const rEl = el.querySelector('#lb-ref');
      if (gLbl) gLbl.textContent = p.gradeLabel;
      if (sLbl) sLbl.textContent = p.subjectLabel;
      if (tLbl) tLbl.textContent = p.topicLabel;
      if (gEl) { gEl.value = p.grade; gEl.placeholder = p.gradePh; }
      if (sEl) { sEl.value = p.subject; sEl.placeholder = p.subjectPh; }
      if (bEl) bEl.value = p.book;
      if (tEl) { tEl.value = p.topic; tEl.placeholder = p.topicPh; }
      if (dEl) { dEl.value = p.duration; dEl.placeholder = p.durationPh; }
      if (nEl) nEl.placeholder = p.notesPh;
      if (rEl) rEl.placeholder = p.refPh;
    });

    el.querySelector('#lb-file')?.addEventListener('change', (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      if (f.size > 1024 * 1024) {
        showToast('Tệp vượt quá 1MB. Vui lòng chọn tệp văn bản gọn nhẹ.', 'warning');
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        const refEl = el.querySelector('#lb-ref');
        if (refEl) refEl.value = String(reader.result || '');
        showToast(`Đã đọc nội dung từ tệp "${f.name}".`, 'success');
      };
      reader.readAsText(f);
    });

    el.querySelector('#lesson-builder-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const formData = {
        level: el.querySelector('#lb-level').value,
        grade: el.querySelector('#lb-grade').value.trim(),
        subject: el.querySelector('#lb-subject').value.trim(),
        book: el.querySelector('#lb-book').value,
        topic: el.querySelector('#lb-topic').value.trim(),
        duration: el.querySelector('#lb-duration').value.trim(),
        notes: el.querySelector('#lb-notes').value.trim(),
        refText: el.querySelector('#lb-ref').value.trim()
      };
      buildOutput(formData);
      el.querySelector('#edu-preview-editable').innerHTML = generatedHtml;
      store.recordHistory(`Soạn bài: ${formData.topic}`, '#giao-duc-so', 'Giáo dục số');
      showToast('Đã tạo khung bài soạn! Bạn có thể chỉnh sửa trực tiếp hoặc xuất Word.', 'success');
    });

    el.querySelector('#btn-edu-live-ai')?.addEventListener('click', async () => {
      const btn = el.querySelector('#btn-edu-live-ai');
      const formData = {
        level: el.querySelector('#lb-level').value,
        grade: el.querySelector('#lb-grade').value.trim(),
        subject: el.querySelector('#lb-subject').value.trim(),
        book: el.querySelector('#lb-book').value,
        topic: el.querySelector('#lb-topic').value.trim(),
        duration: el.querySelector('#lb-duration').value.trim(),
        notes: el.querySelector('#lb-notes').value.trim(),
        refText: el.querySelector('#lb-ref').value.trim()
      };
      buildOutput(formData);
      if (!aiService.isReady && !aiService.getConfig().isReady) {
        showToast('Chưa bật AI trực tiếp. Hãy cấu hình Cloudflare Proxy hoặc nhập Gemini API Key miễn phí tại Công cụ AI (#cong-cu-ai).', 'warning', 4800);
        return;
      }
      btn.disabled = true;
      btn.textContent = 'Đang soạn bằng AI Gemini...';
      try {
        const reply = await aiService.generateText({
          systemInstruction: 'Bạn là chuyên gia sư phạm Việt Nam theo Chương trình GDPT 2018 và Công văn 5512. Soạn bài chi tiết, rõ mục tiêu, hoạt động giáo viên – học sinh, phiếu học tập và tiêu chí đánh giá.',
          prompt: generatedPrompt
        });
        generatedHtml = `<div style="white-space:pre-wrap;">${escapeHtml(reply)}</div>`;
        el.querySelector('#edu-preview-editable').innerHTML = generatedHtml;
        store.recordHistory(`AI soạn bài: ${formData.topic}`, '#giao-duc-so', 'Giáo dục số');
        showToast('AI Gemini đã soạn hoàn chỉnh nội dung! Bạn có thể sửa trực tiếp và xuất Word.', 'success');
      } catch (err) {
        showToast(`Chưa thể gọi AI: ${err.message}`, 'error', 4800);
      } finally {
        btn.disabled = false;
        btn.textContent = '🤖 Soạn chi tiết bằng AI Trực tiếp (Gemini)';
      }
    });

    el.querySelector('#btn-copy-edu-prompt')?.addEventListener('click', () => {
      if (!generatedPrompt) {
        el.querySelector('#lesson-builder-form')?.dispatchEvent(new Event('submit'));
      }
      copyToClipboard(generatedPrompt, 'Đã sao chép Prompt chuẩn sư phạm!');
    });

    el.querySelector('#btn-export-edu-word')?.addEventListener('click', () => {
      const htmlContent = el.querySelector('#edu-preview-editable')?.innerHTML;
      if (!htmlContent || !generatedHtml) {
        showToast('Hãy nhấn "Tạo khung bài soạn" trước khi xuất Word.', 'warning');
        return;
      }
      const topic = el.querySelector('#lb-topic')?.value || 'giao-an';
      exportWordDoc(`EDU-AI-PRO-${topic.replace(/\s+/g, '-')}.doc`, topic, htmlContent);
      store.recordDownload();
      showToast('Đã xuất tệp Word (.doc) chuẩn font Times New Roman!', 'success');
    });
  }

  renderUI();
}

/* ==================== B. TẠO ĐỀ THI, MA TRẬN, CV 7991 & ĐẢO ĐỀ ==================== */
function mountExamTab(el) {
  let questions = [
    { id: 1, type: 'MCQ', level: 'Nhận biết', points: 0.5, text: 'Đơn vị đo tốc độ trong hệ đo lường SI là gì?', options: ['m/s', 'km/h', 'cm/s', 'm/phút'], answer: 0 },
    { id: 2, type: 'MCQ', level: 'Thông hiểu', points: 0.5, text: 'Công thức tính tốc độ trung bình của vật chuyển động là:', options: ['v = s × t', 'v = s / t', 'v = t / s', 'v = s + t'], answer: 1 },
    { id: 3, type: 'MCQ', level: 'Vận dụng', points: 0.5, text: 'Một xe đi quãng đường 90 km hết 1,5 giờ. Tốc độ trung bình của xe là:', options: ['45 km/h', '50 km/h', '60 km/h', '75 km/h'], answer: 2 },
    { id: 4, type: 'MCQ', level: 'Nhận biết', points: 0.5, text: 'Dụng cụ dùng để đo tốc độ trực tiếp trên xe máy, ô tô gọi là:', options: ['Nhiệt kế', 'Tốc kế', 'Lực kế', 'Ampe kế'], answer: 1 },
    { id: 5, type: 'TF', level: 'Thông hiểu', points: 2.0, text: 'Xét các phát biểu về đồ thị quãng đường – thời gian (Đúng/Sai): a) Trục tung biểu diễn quãng đường; b) Đường nằm ngang biểu thị vật đứng yên; c) Độ dốc lớn hơn nghĩa là tốc độ nhỏ hơn; d) Có thể xác định quãng đường tại thời điểm bất kỳ.', options: ['a-Đúng, b-Đúng, c-Sai, d-Đúng'], answer: 0 },
    { id: 6, type: 'SHORT', level: 'Vận dụng', points: 2.0, text: 'Đổi tốc độ 15 m/s sang đơn vị km/h.', options: ['54 km/h'], answer: 0 },
    { id: 7, type: 'ESSAY', level: 'Vận dụng', points: 4.0, text: 'Một học sinh đi xe đạp từ nhà đến trường cách 3,6 km hết 15 phút. Tính tốc độ trung bình ra m/s và km/h, đồng thời nêu 2 quy tắc đảm bảo an toàn giao thông.', options: ['v = 14,4 km/h = 4 m/s; Nêu đủ 2 quy tắc ATGT hợp lý.'], answer: 0 }
  ];
  let examCode = '101';

  function shuffleArray(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function renderExam() {
    const totalPoints = questions.reduce((s, q) => s + Number(q.points || 0), 0);
    const byType = {
      MCQ: questions.filter((q) => q.type === 'MCQ'),
      TF: questions.filter((q) => q.type === 'TF'),
      SHORT: questions.filter((q) => q.type === 'SHORT'),
      ESSAY: questions.filter((q) => q.type === 'ESSAY')
    };
    const byLevel = {
      'Nhận biết': questions.filter((q) => q.level === 'Nhận biết').reduce((s, q) => s + q.points, 0),
      'Thông hiểu': questions.filter((q) => q.level === 'Thông hiểu').reduce((s, q) => s + q.points, 0),
      'Vận dụng': questions.filter((q) => q.level === 'Vận dụng').reduce((s, q) => s + q.points, 0)
    };
    const isConsistent = Math.abs(totalPoints - 10) < 0.01;

    el.innerHTML = `
      <div class="card-soft mb-3">
        <h3 style="color:var(--orange-700);margin-bottom:8px;">Danh mục 15 chức năng Đề thi & Kiểm tra (Chuẩn Công văn 7991)</h3>
        <div class="flex flex-wrap gap-1">
          ${EXAM_TOOLS.map((item) => `<span class="badge badge-featured">${escapeHtml(item)}</span>`).join('')}
        </div>
      </div>

      <div class="grid-2" style="align-items:start;">
        <div class="card">
          <h3 style="color:var(--orange-700);">1. Quản lý Ngân hàng Câu hỏi & Trộn đề</h3>
          <div class="notice ${isConsistent ? 'notice-success' : 'notice-warning'}">
            <strong>Kiểm tra tính nhất quán thang điểm:</strong> Tổng điểm hiện tại = <strong>${totalPoints.toFixed(2)} / 10,00 điểm</strong>
            ${isConsistent ? '✅ Đạt chuẩn thang điểm 10!' : '⚠️ Tổng điểm chưa bằng 10,0 điểm. Hãy điều chỉnh điểm các câu hỏi.'}
            <br/>Phân bổ mức độ: Nhận biết (${byLevel['Nhận biết'].toFixed(1)}đ) · Thông hiểu (${byLevel['Thông hiểu'].toFixed(1)}đ) · Vận dụng (${byLevel['Vận dụng'].toFixed(1)}đ)
          </div>

          <form id="add-q-form" class="card-soft mb-2">
            <h4 style="margin-bottom:8px;">➕ Thêm câu hỏi vào đề</h4>
            <div class="grid-3">
              <div class="form-group">
                <label class="form-label">Dạng thức (CV 7991)</label>
                <select id="eq-type" class="form-select">
                  <option value="MCQ">Trắc nghiệm nhiều lựa chọn</option>
                  <option value="TF">Câu hỏi Đúng – Sai</option>
                  <option value="SHORT">Trả lời ngắn</option>
                  <option value="ESSAY">Tự luận</option>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label">Mức độ</label>
                <select id="eq-level" class="form-select">
                  <option>Nhận biết</option>
                  <option>Thông hiểu</option>
                  <option>Vận dụng</option>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label">Điểm</label>
                <input type="number" step="0.25" min="0.25" max="10" id="eq-points" class="form-control" value="0.5" />
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">Nội dung câu hỏi</label>
              <textarea id="eq-text" class="form-textarea" style="min-height:66px;" placeholder="Nhập nội dung câu hỏi..." required></textarea>
            </div>
            <div class="form-group">
              <label class="form-label">Các đáp án (ngăn cách bằng dấu | , đáp án đầu tiên là đáp án đúng với trắc nghiệm)</label>
              <input type="text" id="eq-opts" class="form-control" placeholder="Đáp án đúng | Phương án nhiễu 1 | Phương án nhiễu 2 | Phương án nhiễu 3" required />
            </div>
            <button type="submit" class="btn btn-primary btn-sm">➕ Thêm vào đề thi</button>
          </form>

          <div class="flex flex-wrap gap-2 mb-2">
            <button type="button" class="btn btn-gold" id="btn-shuffle-exam">🔀 Đảo câu hỏi & Đáp án (Tạo Mã đề mới)</button>
            <button type="button" class="btn btn-primary" id="btn-export-exam-word">📥 Xuất Đề + Ma trận + Đáp án (Word)</button>
          </div>

          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th>STT</th><th>Dạng</th><th>Mức độ</th><th>Điểm</th><th>Câu hỏi</th><th>Sửa / Xóa</th></tr></thead>
              <tbody>
                ${questions.map((q, idx) => `
                  <tr>
                    <td>${idx + 1}</td>
                    <td><span class="badge badge-new">${q.type}</span></td>
                    <td>${q.level}</td>
                    <td>${q.points}</td>
                    <td>${escapeHtml(q.text).slice(0, 60)}...</td>
                    <td>
                      <div class="flex gap-1">
                        <button type="button" class="btn btn-secondary btn-sm edit-q-btn" data-qid="${q.id}" title="Chỉnh sửa câu hỏi">✏️</button>
                        <button type="button" class="btn btn-danger btn-sm del-q-btn" data-qid="${q.id}" title="Xóa câu hỏi">✕</button>
                      </div>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <div class="card">
          <div class="flex justify-between items-center mb-2">
            <h3 style="margin:0;color:var(--orange-700);">2. Xem trước Ma trận, Đề thi & Đáp án (Mã đề ${examCode})</h3>
            <button type="button" class="btn btn-secondary btn-sm" onclick="window.print()">🖨️ In đề</button>
          </div>
          <div id="exam-preview-sheet" style="background:#FFFFFF;color:#000000;padding:22px;border-radius:14px;border:2px solid var(--border-soft);max-height:700px;overflow-y:auto;">
            <h3 style="text-align:center;color:#000;">MA TRẬN & BẢNG ĐẶC TẢ ĐỀ KIỂM TRA (CÔNG VĂN 7991)</h3>
            <table border="1" cellpadding="6" style="width:100%;border-collapse:collapse;margin-bottom:16px;font-size:15px;">
              <tr style="background:#FFF7ED;">
                <th>Phần / Dạng thức</th><th>Số câu</th><th>Tổng điểm</th><th>Tỷ lệ (%)</th>
              </tr>
              <tr><td>I. Trắc nghiệm nhiều lựa chọn</td><td>${byType.MCQ.length}</td><td>${byType.MCQ.reduce((s, q) => s + q.points, 0).toFixed(2)}</td><td>${(byType.MCQ.reduce((s, q) => s + q.points, 0) * 10).toFixed(0)}%</td></tr>
              <tr><td>II. Trắc nghiệm Đúng – Sai</td><td>${byType.TF.length}</td><td>${byType.TF.reduce((s, q) => s + q.points, 0).toFixed(2)}</td><td>${(byType.TF.reduce((s, q) => s + q.points, 0) * 10).toFixed(0)}%</td></tr>
              <tr><td>III. Trả lời ngắn</td><td>${byType.SHORT.length}</td><td>${byType.SHORT.reduce((s, q) => s + q.points, 0).toFixed(2)}</td><td>${(byType.SHORT.reduce((s, q) => s + q.points, 0) * 10).toFixed(0)}%</td></tr>
              <tr><td>IV. Tự luận</td><td>${byType.ESSAY.length}</td><td>${byType.ESSAY.reduce((s, q) => s + q.points, 0).toFixed(2)}</td><td>${(byType.ESSAY.reduce((s, q) => s + q.points, 0) * 10).toFixed(0)}%</td></tr>
              <tr><td><strong>TỔNG CỘNG</strong></td><td><strong>${questions.length}</strong></td><td><strong>${totalPoints.toFixed(2)}</strong></td><td><strong>${(totalPoints * 10).toFixed(0)}%</strong></td></tr>
            </table>

            <h3 style="text-align:center;color:#000;">ĐỀ KIỂM TRA ĐỊNH KỲ – MÃ ĐỀ ${examCode}</h3>
            ${byType.MCQ.length ? `<h4>PHẦN I. Câu trắc nghiệm nhiều phương án lựa chọn</h4>` + byType.MCQ.map((q, i) => `
              <p><strong>Câu ${i + 1} (${q.points}đ – ${q.level}):</strong> ${escapeHtml(q.text)}<br/>
              ${q.options.map((o, oi) => `<span style="margin-right:16px;"><strong>${String.fromCharCode(65 + oi)}.</strong> ${escapeHtml(o)}</span>`).join('')}</p>
            `).join('') : ''}

            ${byType.TF.length ? `<h4>PHẦN II. Câu trắc nghiệm Đúng – Sai</h4>` + byType.TF.map((q, i) => `<p><strong>Câu ${i + 1} (${q.points}đ):</strong> ${escapeHtml(q.text)}</p>`).join('') : ''}
            ${byType.SHORT.length ? `<h4>PHẦN III. Câu hỏi trả lời ngắn</h4>` + byType.SHORT.map((q, i) => `<p><strong>Câu ${i + 1} (${q.points}đ):</strong> ${escapeHtml(q.text)}</p>`).join('') : ''}
            ${byType.ESSAY.length ? `<h4>PHẦN IV. Tự luận</h4>` + byType.ESSAY.map((q, i) => `<p><strong>Câu ${i + 1} (${q.points}đ):</strong> ${escapeHtml(q.text)}</p>`).join('') : ''}

            <hr/>
            <h4 style="color:#000;">ĐÁP ÁN VÀ HƯỚNG DẪN CHẤM (MÃ ĐỀ ${examCode})</h4>
            <p><strong>Phần I (Trắc nghiệm):</strong> ${byType.MCQ.map((q, i) => `Câu ${i + 1}: <strong>${String.fromCharCode(65 + q.answer)}</strong>`).join(' | ') || 'Không có'}</p>
            ${[...byType.TF, ...byType.SHORT, ...byType.ESSAY].map((q, i) => `<p><strong>Hướng dẫn chấm #${i + 1} (${q.type} – ${q.points}đ):</strong> ${escapeHtml(q.options[0] || '')}</p>`).join('')}
          </div>
        </div>
      </div>
    `;

    const eqTypeHints = {
      MCQ: 'Đáp án đúng | Phương án nhiễu 1 | Phương án nhiễu 2 | Phương án nhiễu 3',
      TF: 'VD: a-Đúng, b-Đúng, c-Sai, d-Đúng',
      SHORT: 'VD: 54 km/h hoặc 12,5',
      ESSAY: 'Tóm tắt đáp án chuẩn và thang điểm hướng dẫn chấm chi tiết...'
    };
    el.querySelector('#eq-type')?.addEventListener('change', (ev) => {
      const optsEl = el.querySelector('#eq-opts');
      if (optsEl) optsEl.placeholder = eqTypeHints[ev.target.value] || eqTypeHints.MCQ;
    });

    el.querySelector('#add-q-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const type = el.querySelector('#eq-type').value;
      const level = el.querySelector('#eq-level').value;
      const points = parseFloat(el.querySelector('#eq-points').value) || 0.5;
      const text = el.querySelector('#eq-text').value.trim();
      const opts = el.querySelector('#eq-opts').value.split('|').map((s) => s.trim()).filter(Boolean);
      if (!text || !opts.length) return;
      questions.push({ id: Date.now(), type, level, points, text, options: opts, answer: 0 });
      showToast('Đã thêm câu hỏi vào ngân hàng đề thi!', 'success');
      renderExam();
    });

    el.querySelectorAll('.edit-q-btn').forEach((b) => {
      b.addEventListener('click', () => {
        const targetQ = questions.find((q) => String(q.id) === b.dataset.qid);
        if (!targetQ) return;
        openModal({
          title: 'Chỉnh sửa câu hỏi Đề kiểm tra (CV 7991)',
          size: 'md',
          bodyHtml: `
            <form id="edit-exam-q-form">
              <div class="grid-3">
                <div class="form-group">
                  <label class="form-label">Dạng thức</label>
                  <select id="eeq-type" class="form-select">
                    <option value="MCQ" ${targetQ.type === 'MCQ' ? 'selected' : ''}>Trắc nghiệm</option>
                    <option value="TF" ${targetQ.type === 'TF' ? 'selected' : ''}>Đúng – Sai</option>
                    <option value="SHORT" ${targetQ.type === 'SHORT' ? 'selected' : ''}>Trả lời ngắn</option>
                    <option value="ESSAY" ${targetQ.type === 'ESSAY' ? 'selected' : ''}>Tự luận</option>
                  </select>
                </div>
                <div class="form-group">
                  <label class="form-label">Mức độ</label>
                  <select id="eeq-level" class="form-select">
                    <option ${targetQ.level === 'Nhận biết' ? 'selected' : ''}>Nhận biết</option>
                    <option ${targetQ.level === 'Thông hiểu' ? 'selected' : ''}>Thông hiểu</option>
                    <option ${targetQ.level === 'Vận dụng' ? 'selected' : ''}>Vận dụng</option>
                  </select>
                </div>
                <div class="form-group">
                  <label class="form-label">Điểm</label>
                  <input type="number" step="0.25" min="0.25" max="10" id="eeq-points" class="form-control" value="${Number(targetQ.points || 0.5)}" />
                </div>
              </div>
              <div class="form-group">
                <label class="form-label">Nội dung câu hỏi</label>
                <textarea id="eeq-text" class="form-textarea" style="min-height:80px;" required>${escapeHtml(targetQ.text)}</textarea>
              </div>
              <div class="form-group">
                <label class="form-label">Đáp án (ngăn cách bằng dấu | )</label>
                <input type="text" id="eeq-opts" class="form-control" value="${escapeHtml((targetQ.options || []).join(' | '))}" required />
              </div>
              <div class="flex justify-end gap-2">
                <button type="button" class="btn btn-secondary btn-sm" id="eeq-cancel">← Quay lại</button>
                <button type="submit" class="btn btn-primary btn-sm">💾 Lưu câu hỏi</button>
              </div>
            </form>
          `,
          onMount: (root, close) => {
            root.querySelector('#eeq-cancel')?.addEventListener('click', close);
            root.querySelector('#edit-exam-q-form')?.addEventListener('submit', (ev) => {
              ev.preventDefault();
              targetQ.type = root.querySelector('#eeq-type').value;
              targetQ.level = root.querySelector('#eeq-level').value;
              targetQ.points = parseFloat(root.querySelector('#eeq-points').value) || 0.5;
              targetQ.text = root.querySelector('#eeq-text').value.trim();
              targetQ.options = root.querySelector('#eeq-opts').value.split('|').map((s) => s.trim()).filter(Boolean);
              close();
              showToast('Đã cập nhật câu hỏi đề thi!', 'success');
              renderExam();
            });
          }
        });
      });
    });

    el.querySelectorAll('.del-q-btn').forEach((b) => {
      b.addEventListener('click', () => {
        const idx = questions.findIndex((q) => String(q.id) === b.dataset.qid);
        if (idx < 0) return;
        const removed = JSON.parse(JSON.stringify(questions[idx]));
        questions.splice(idx, 1);
        undoManager.push({
          label: `Xóa câu hỏi đề thi #${idx + 1}`,
          restore: () => {
            questions.splice(Math.min(idx, questions.length), 0, removed);
            renderExam();
          }
        });
        showToast('Đã xóa câu hỏi. Bấm "↩ Hoàn tác" trên thanh đầu trang nếu muốn khôi phục!', 'info');
        renderExam();
      });
    });

    el.querySelector('#btn-shuffle-exam')?.addEventListener('click', () => {
      const mcqShuffled = shuffleArray(questions.filter((q) => q.type === 'MCQ')).map((q) => {
        const correctText = q.options[q.answer];
        const newOpts = shuffleArray(q.options);
        return { ...q, options: newOpts, answer: newOpts.indexOf(correctText) };
      });
      const others = questions.filter((q) => q.type !== 'MCQ');
      questions = [...mcqShuffled, ...others];
      examCode = String(Math.floor(101 + Math.random() * 890));
      showToast(`Đã đảo ngẫu nhiên câu hỏi & đáp án thành Mã đề ${examCode}!`, 'success');
      renderExam();
    });

    el.querySelector('#btn-export-exam-word')?.addEventListener('click', () => {
      const html = el.querySelector('#exam-preview-sheet').innerHTML;
      exportWordDoc(`De-kiem-tra-CV7991-Ma-${examCode}.doc`, `Đề kiểm tra Mã ${examCode}`, html);
      store.recordDownload();
      showToast('Đã xuất Đề kiểm tra + Ma trận + Hướng dẫn chấm ra tệp Word (.doc)!', 'success');
    });
  }

  renderExam();
}

/* ==================== C. THIẾT KẾ BÀI GIẢNG ĐIỆN TỬ ==================== */
function mountSlidesTab(el) {
  let ratio = '16-9';
  let theme = 'orange';
  let slideIdx = 0;
  let slides = [
    { title: 'BÀI GIẢNG ĐIỆN TỬ TƯƠNG TÁC', bullets: ['Chủ đề: Ứng dụng Trí tuệ nhân tạo trong học tập', 'Thiết kế trên Hệ sinh thái AI MASTER 360', 'Font chuẩn Times New Roman – Rõ nét trên máy chiếu'], note: 'Slide bìa giới thiệu bài học.' },
    { title: '1. MỤC TIÊU BÀI HỌC', bullets: ['Hiểu khái niệm cơ bản và ứng dụng thực tiễn', 'Biết cách đặt câu hỏi hiệu quả và kiểm chứng thông tin', 'Rèn kỹ năng làm việc nhóm và thuyết trình tự tin'], note: 'Mời 1 học sinh đọc to mục tiêu.' },
    { title: '2. NỘI DUNG TRỌNG TÂM', bullets: ['Phân tích tình huống thực tế gần gũi học sinh', 'Thực hành xây dựng sản phẩm học tập số', 'Tổng kết sơ đồ tư duy kiến thức cốt lõi'], note: 'Tổ chức thảo luận nhóm 4 trong 5 phút.' },
    { title: '3. CỦNG CỐ & VẬN DỤNG', bullets: ['Tham gia trò chơi Rung chuông vàng ôn tập', 'Hoàn thành phiếu học tập về nhà', 'Chuẩn bị bài học tiếp theo'], note: 'Chuyển nhanh sang mục Trò chơi giáo dục.' }
  ];

  const themes = {
    orange: 'background:linear-gradient(135deg,#FFF7ED,#FFEDD5);color:#7C2D12;',
    gold: 'background:linear-gradient(135deg,#9A3412,#EA580C,#F59E0B);color:#FFFFFF;',
    clean: 'background:#FFFFFF;color:#1F1610;'
  };

  function renderSlides() {
    const cur = slides[slideIdx] || slides[0];
    el.innerHTML = `
      <div class="card-soft mb-3">
        <h3 style="color:var(--orange-700);margin-bottom:8px;">13 Công cụ Thiết kế Bài giảng Điện tử</h3>
        <div class="flex flex-wrap gap-1">
          ${SLIDE_TOOLS.map((s) => `<span class="badge badge-featured">${s.icon} ${escapeHtml(s.name)}</span>`).join('')}
        </div>
      </div>

      <div class="grid-2" style="grid-template-columns: 380px 1fr;align-items:start;">
        <div class="card">
          <h3 style="color:var(--orange-700);">Tạo bộ Slide tự động từ văn bản</h3>
          <div class="form-group">
            <label class="form-label">Chủ đề bài giảng</label>
            <input type="text" id="sl-topic" class="form-control" value="Khám phá Hệ Mặt Trời" />
          </div>
          <div class="grid-2">
            <div class="form-group">
              <label class="form-label">Tỷ lệ trình chiếu</label>
              <select id="sl-ratio" class="form-select">
                <option value="16-9" ${ratio === '16-9' ? 'selected' : ''}>16:9 (Màn hình rộng)</option>
                <option value="4-3" ${ratio === '4-3' ? 'selected' : ''}>4:3 (Máy chiếu truyền thống)</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Phong cách màu</label>
              <select id="sl-theme" class="form-select">
                <option value="orange" ${theme === 'orange' ? 'selected' : ''}>Kem Cam thanh lịch</option>
                <option value="gold" ${theme === 'gold' ? 'selected' : ''}>Cam Vàng nổi bật</option>
                <option value="clean" ${theme === 'clean' ? 'selected' : ''}>Trắng tối giản</option>
              </select>
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Nhập dàn ý (mỗi đoạn phân cách bởi dòng trống = 1 slide)</label>
            <textarea id="sl-raw" class="form-textarea" style="min-height:130px;" placeholder="Tiêu đề slide 1&#10;- Ý chính 1&#10;- Ý chính 2&#10;&#10;Tiêu đề slide 2&#10;- Ý chính A"></textarea>
          </div>
          <div class="flex flex-wrap gap-2">
            <button type="button" class="btn btn-primary btn-sm" id="btn-gen-slides">✨ Tạo bộ Slide</button>
            <button type="button" class="btn btn-gold btn-sm" id="btn-export-slides-html">📥 Tải Bài giảng HTML</button>
          </div>
        </div>

        <div class="card" id="slide-presenter-wrap">
          <div class="flex justify-between items-center flex-wrap gap-2 mb-2">
            <h3 style="margin:0;color:var(--orange-700);">Trình chiếu Slide (${slideIdx + 1} / ${slides.length})</h3>
            <div class="flex gap-1">
              <button type="button" class="btn btn-secondary btn-sm" id="sl-prev">⬅ Trước</button>
              <button type="button" class="btn btn-secondary btn-sm" id="sl-next">Sau ➡</button>
              <button type="button" class="btn btn-primary btn-sm" id="sl-full">⛶ Toàn màn hình</button>
            </div>
          </div>

          <div class="slide-stage ratio-${ratio}" style="${themes[theme]}">
            <h2 style="font-size:clamp(26px,3vw,36px);color:inherit;margin-bottom:18px;border-bottom:2px solid currentColor;padding-bottom:10px;">
              ${escapeHtml(cur.title)}
            </h2>
            <ul style="font-size:clamp(20px,2vw,24px);line-height:1.7;padding-left:26px;">
              ${cur.bullets.map((b) => `<li style="margin-bottom:10px;">${escapeHtml(b)}</li>`).join('')}
            </ul>
            <div style="margin-top:auto;font-size:15px;opacity:0.8;">AI MASTER 360 · Slide ${slideIdx + 1}/${slides.length}</div>
          </div>
          <p class="text-muted mt-2"><strong>Ghi chú giáo viên:</strong> ${escapeHtml(cur.note || '')}</p>
        </div>
      </div>
    `;

    el.querySelector('#sl-ratio')?.addEventListener('change', (e) => { ratio = e.target.value; renderSlides(); });
    el.querySelector('#sl-theme')?.addEventListener('change', (e) => { theme = e.target.value; renderSlides(); });
    el.querySelector('#sl-prev')?.addEventListener('click', () => { slideIdx = (slideIdx - 1 + slides.length) % slides.length; renderSlides(); });
    el.querySelector('#sl-next')?.addEventListener('click', () => { slideIdx = (slideIdx + 1) % slides.length; renderSlides(); });
    el.querySelector('#sl-full')?.addEventListener('click', () => toggleFullscreen(el.querySelector('#slide-presenter-wrap')));

    el.querySelector('#btn-gen-slides')?.addEventListener('click', () => {
      const topic = el.querySelector('#sl-topic').value.trim() || 'Bài giảng mới';
      const raw = el.querySelector('#sl-raw').value.trim();
      if (raw) {
        slides = raw.split(/\n\s*\n/).map((block, i) => {
          const lines = block.split('\n').map((l) => l.replace(/^[-•*]\s*/, '').trim()).filter(Boolean);
          return { title: lines[0] || `Slide ${i + 1}`, bullets: lines.slice(1).length ? lines.slice(1) : ['Nội dung trình bày chính'], note: 'Tạo từ dàn ý giáo viên nhập.' };
        });
      } else {
        slides = [
          { title: topic.toUpperCase(), bullets: ['Bài giảng điện tử thiết kế trực tiếp trên AI MASTER 360', 'Đối tượng: Học sinh phổ thông', 'Chuẩn trình chiếu font Times New Roman'], note: 'Slide bìa mở đầu.' },
          { title: 'KHỞI ĐỘNG & MỤC TIÊU', bullets: [`Giới thiệu vấn đề trung tâm về ${topic}`, 'Nêu câu hỏi gợi mở kích thích tư duy', 'Xác định 3 mục tiêu cần đạt sau tiết học'], note: 'Thời gian dự kiến: 5 phút.' },
          { title: 'KHÁM PHÁ KIẾN THỨC MỚI', bullets: [`Đặc điểm cốt lõi của ${topic}`, 'Phân tích ví dụ minh họa trực quan', 'Thảo luận nhóm rút ra kết luận'], note: 'Kết hợp bảng viết điện tử nếu cần.' },
          { title: 'LUYỆN TẬP & TỔNG KẾT', bullets: ['Trả lời nhanh câu hỏi củng cố', 'Vận dụng vào tình huống đời sống', 'Dặn dò chuẩn bị bài tiếp theo'], note: 'Kết thúc bài giảng.' }
        ];
      }
      slideIdx = 0;
      showToast(`Đã tạo thành công bộ ${slides.length} slide!`, 'success');
      renderSlides();
    });

    el.querySelector('#btn-export-slides-html')?.addEventListener('click', () => {
      const html = `<!DOCTYPE html><html lang="vi"><head><meta charset="UTF-8"><title>Bài giảng HTML – AI MASTER 360</title><style>*{font-family:"Times New Roman",serif;box-sizing:border-box}body{margin:0;background:#1F1610;display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:100vh;color:#FFF}.s{width:min(960px,95vw);aspect-ratio:16/9;padding:42px;border-radius:18px;border:3px solid #F59E0B;${themes[theme]}display:flex;flex-direction:column;justify-content:center}button{padding:10px 22px;margin:10px;font-size:18px;font-weight:700;border-radius:10px;border:2px solid #F59E0B;background:#EA580C;color:#FFF;cursor:pointer}</style></head><body><div class="s" id="s"></div><div><button onclick="go(-1)">⬅ Trước</button><button onclick="go(1)">Sau ➡</button><button onclick="document.documentElement.requestFullscreen?.()">⛶ Toàn màn hình</button></div><script>const d=${JSON.stringify(slides)};let i=0;function r(){const c=d[i];document.getElementById('s').innerHTML='<h1>'+c.title+'</h1><ul style="font-size:24px;line-height:1.7">'+c.bullets.map(b=>'<li>'+b+'</li>').join('')+'</ul>';}function go(k){i=(i+k+d.length)%d.length;r();}r();</script></body></html>`;
      exportTextFile('bai-giang-edu-ai-pro.html', html, 'text/html;charset=utf-8');
      store.recordDownload();
      showToast('Đã tải xuống bài giảng HTML trình chiếu ngoại tuyến!', 'success');
    });
  }
  renderSlides();
}

/* ==================== D. GÓC MẦM NON ==================== */
function mountPreschoolTab(el) {
  let ageFilter = 'Tất cả';
  function renderPreschool() {
    const filtered = ageFilter === 'Tất cả' ? PRESCHOOL_ITEMS : PRESCHOOL_ITEMS.filter((it) => it.ages.includes(ageFilter));
    el.innerHTML = `
      <div class="filter-bar">
        <strong>Lọc theo độ tuổi trẻ Mầm non:</strong>
        ${['Tất cả', '3–4 tuổi', '4–5 tuổi', '5–6 tuổi'].map((a) => `
          <button type="button" class="btn ${ageFilter === a ? 'btn-primary' : 'btn-secondary'} btn-sm age-btn" data-age="${a}">${a}</button>
        `).join('')}
      </div>
      <div class="grid-3">
        ${filtered.map((it) => `
          <article class="card card-hover">
            <div class="flex justify-between items-center mb-1">
              <span style="font-size:32px;">${it.icon}</span>
              <span class="badge badge-free">${it.ages.join(' · ')}</span>
            </div>
            <h3 style="margin:6px 0;">${escapeHtml(it.name)}</h3>
            <p style="color:var(--text-secondary);font-size:17px;">${escapeHtml(it.desc)}</p>
            <button type="button" class="btn btn-primary btn-sm mt-1 pre-plan-btn" data-name="${escapeHtml(it.name)}">✨ Tạo giáo án hoạt động này</button>
          </article>
        `).join('')}
      </div>
    `;
    el.querySelectorAll('.age-btn').forEach((b) => b.addEventListener('click', () => { ageFilter = b.dataset.age; renderPreschool(); }));
    el.querySelectorAll('.pre-plan-btn').forEach((b) => {
      b.addEventListener('click', () => {
        const name = b.dataset.name;
        const html = `
          <h3 style="text-align:center;">KẾ HOẠCH TỔ CHỨC HOẠT ĐỘNG MẦM NON</h3>
          <p><strong>Lĩnh vực:</strong> ${escapeHtml(name)} | <strong>Độ tuổi:</strong> ${ageFilter === 'Tất cả' ? '4–5 tuổi' : ageFilter}</p>
          <p><strong>1. Mục đích – Yêu cầu:</strong> Trẻ hứng thú tham gia, phát triển kỹ năng ngôn ngữ, vận động và giao tiếp phù hợp độ tuổi.</p>
          <p><strong>2. Chuẩn bị:</strong> Tranh ảnh minh họa sắc nét, đồ dùng an toàn, nhạc nền vui tươi.</p>
          <p><strong>3. Tiến hành:</strong> (1) Gây hứng thú – (2) Hoạt động trọng tâm – (3) Trò chơi củng cố – (4) Nhận xét, tuyên dương trẻ.</p>
        `;
        exportWordDoc(`Giao-an-Mam-non-${name.replace(/\s+/g, '-')}.doc`, name, html);
        showToast(`Đã tạo và tải mẫu Word cho "${name}"!`, 'success');
      });
    });
  }
  renderPreschool();
}

/* ==================== E. GIÁO VIÊN CHỦ NHIỆM ==================== */
function mountHomeroomTab(el) {
  function renderHomeroom() {
    const hr = store.getState().homeroom;
    const students = hr.students || [];
    const presentCount = students.filter((s) => s.attendance === 'Có mặt').length;

    el.innerHTML = `
      <div class="notice notice-warning">
        🔒 <strong>Bảo mật dữ liệu học sinh:</strong> Toàn bộ danh sách, điểm danh, thi đua và nhận xét được lưu <strong>cục bộ trên trình duyệt của bạn</strong>, không công khai và không tự động gửi sang bất kỳ dịch vụ AI nào. Bạn có thể xuất Excel hoặc xóa sạch dữ liệu bất cứ lúc nào.
      </div>

      <div class="grid-4 mb-3">
        <div class="card-soft text-center"><div style="font-size:28px;font-weight:700;color:var(--orange-700);">${students.length}</div><div>Sĩ số lớp</div></div>
        <div class="card-soft text-center"><div style="font-size:28px;font-weight:700;color:var(--success);">${presentCount}</div><div>Có mặt hôm nay</div></div>
        <div class="card-soft text-center"><div style="font-size:28px;font-weight:700;color:var(--warning);">${students.length - presentCount}</div><div>Vắng / Có phép</div></div>
        <div class="card-soft text-center"><div style="font-size:28px;font-weight:700;color:var(--info);">${students.reduce((s, x) => s + (x.stars || 0), 0)} ⭐</div><div>Tổng sao thi đua</div></div>
      </div>

      <div class="card mb-3">
        <div class="flex justify-between items-center flex-wrap gap-2 mb-2">
          <h3 style="margin:0;color:var(--orange-700);">Danh sách Học sinh · Điểm danh · Bảng điểm thưởng (${escapeHtml(hr.className)})</h3>
          <div class="flex flex-wrap gap-2">
            <button type="button" class="btn btn-gold btn-sm" id="hr-export-csv">📥 Xuất Excel (.csv UTF-8)</button>
            <button type="button" class="btn btn-secondary btn-sm" id="hr-export-report">📄 Xuất Báo cáo chủ nhiệm (Word)</button>
          </div>
        </div>

        <form id="hr-add-student" class="flex flex-wrap gap-2 mb-3">
          <input type="text" id="hr-s-name" class="form-control" style="flex:2;min-width:200px;" placeholder="Nhập họ và tên học sinh..." required />
          <select id="hr-s-gender" class="form-select" style="width:120px;"><option>Nam</option><option>Nữ</option></select>
          <input type="text" id="hr-s-note" class="form-control" style="flex:2;min-width:200px;" placeholder="Nhận xét / ghi chú nhanh..." />
          <button type="submit" class="btn btn-primary">➕ Thêm học sinh</button>
        </form>

        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr><th>STT</th><th>Họ và tên</th><th>Giới tính</th><th>Điểm danh</th><th>Sao thưởng</th><th>Điểm thi đua</th><th>Nhận xét</th><th>Thao tác</th></tr>
            </thead>
            <tbody>
              ${students.map((st, idx) => `
                <tr>
                  <td>${idx + 1}</td>
                  <td><strong>${escapeHtml(st.name)}</strong></td>
                  <td>${escapeHtml(st.gender)}</td>
                  <td>
                    <select class="form-select hr-att-sel" data-id="${st.id}" style="padding:4px 8px;font-size:15px;">
                      <option ${st.attendance === 'Có mặt' ? 'selected' : ''}>Có mặt</option>
                      <option ${st.attendance === 'Nghỉ có phép' ? 'selected' : ''}>Nghỉ có phép</option>
                      <option ${st.attendance === 'Nghỉ không phép' ? 'selected' : ''}>Nghỉ không phép</option>
                    </select>
                  </td>
                  <td>
                    <button type="button" class="btn btn-ghost btn-sm hr-star-dec" data-id="${st.id}">−</button>
                    <strong style="margin:0 6px;">${st.stars} ⭐</strong>
                    <button type="button" class="btn btn-gold btn-sm hr-star-inc" data-id="${st.id}">+</button>
                  </td>
                  <td><strong>${st.points}</strong></td>
                  <td>${escapeHtml(st.note || '')}</td>
                  <td><button type="button" class="btn btn-danger btn-sm hr-del" data-id="${st.id}">Xóa</button></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <div class="grid-2">
        <div class="card">
          <h3 style="color:var(--orange-700);">🪑 Sơ đồ chỗ ngồi lớp học (Bục giảng ở phía trên)</h3>
          <div style="background:var(--gradient-brand);color:#FFF;text-align:center;padding:8px;border-radius:10px;font-weight:700;margin-bottom:14px;">BẢNG ĐEN · BÀN GIÁO VIÊN</div>
          <div class="seating-grid">
            ${students.map((st, idx) => `
              <div class="seat-desk">
                <small class="text-muted">Bàn ${Math.floor(idx / 2) + 1} · Ghế ${(idx % 2) + 1}</small>
                <strong>${escapeHtml(st.name)}</strong>
                <small style="color:var(--orange-700);">${st.stars} ⭐ · ${st.attendance}</small>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="card">
          <h3 style="color:var(--orange-700);">📋 Phân công trực nhật & Thông báo phụ huynh</h3>
          <div class="form-group">
            <label class="form-label">Lịch trực nhật tuần</label>
            <input type="text" id="hr-duty" class="form-control" value="${escapeHtml(hr.dutyRoster || '')}" />
          </div>
          <div class="form-group">
            <label class="form-label">Nhật ký chủ nhiệm / Nội dung họp phụ huynh</label>
            <textarea id="hr-journal-text" class="form-textarea" placeholder="Ghi nhận tình hình tuần học, nhắc nhở phụ huynh..."></textarea>
          </div>
          <div class="flex flex-wrap gap-2">
            <button type="button" class="btn btn-primary btn-sm" id="hr-save-duty">💾 Lưu lịch & Nhật ký</button>
            <button type="button" class="btn btn-secondary btn-sm" id="hr-parent-notice">📨 Xuất Thông báo phụ huynh (Word)</button>
          </div>
          ${(hr.journal || []).length ? `
            <div class="mt-2">
              <strong>Nhật ký gần đây:</strong>
              <ul style="padding-left:18px;font-size:16px;">
                ${hr.journal.slice(0, 4).map((j) => `<li><em>${escapeHtml(j.date)}:</em> ${escapeHtml(j.text)}</li>`).join('')}
              </ul>
            </div>
          ` : ''}
        </div>
      </div>
    `;

    el.querySelector('#hr-add-student')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = el.querySelector('#hr-s-name').value.trim();
      if (!name) return;
      store.update((s) => {
        s.homeroom.students.push({
          id: 'hs-' + Date.now(),
          name,
          gender: el.querySelector('#hr-s-gender').value,
          seat: s.homeroom.students.length + 1,
          attendance: 'Có mặt',
          stars: 0,
          points: 80,
          note: el.querySelector('#hr-s-note').value.trim()
        });
      });
      showToast(`Đã thêm học sinh "${name}" vào sổ lớp.`, 'success');
      renderHomeroom();
    });

    el.querySelectorAll('.hr-att-sel').forEach((sel) => {
      sel.addEventListener('change', () => {
        store.update((s) => {
          const st = s.homeroom.students.find((x) => x.id === sel.dataset.id);
          if (st) st.attendance = sel.value;
        });
        renderHomeroom();
      });
    });

    el.querySelectorAll('.hr-star-inc').forEach((b) => {
      b.addEventListener('click', () => {
        store.update((s) => {
          const st = s.homeroom.students.find((x) => x.id === b.dataset.id);
          if (st) { st.stars += 1; st.points += 2; }
        });
        renderHomeroom();
      });
    });

    el.querySelectorAll('.hr-star-dec').forEach((b) => {
      b.addEventListener('click', () => {
        store.update((s) => {
          const st = s.homeroom.students.find((x) => x.id === b.dataset.id);
          if (st && st.stars > 0) { st.stars -= 1; st.points = Math.max(0, st.points - 2); }
        });
        renderHomeroom();
      });
    });

    el.querySelectorAll('.hr-del').forEach((b) => {
      b.addEventListener('click', () => {
        store.update((s) => {
          s.homeroom.students = s.homeroom.students.filter((x) => x.id !== b.dataset.id);
        });
        renderHomeroom();
      });
    });

    el.querySelector('#hr-save-duty')?.addEventListener('click', () => {
      const duty = el.querySelector('#hr-duty').value.trim();
      const jText = el.querySelector('#hr-journal-text').value.trim();
      store.update((s) => {
        s.homeroom.dutyRoster = duty;
        if (jText) s.homeroom.journal.unshift({ date: new Date().toLocaleDateString('vi-VN'), text: jText });
      });
      showToast('Đã lưu lịch trực nhật và nhật ký chủ nhiệm!', 'success');
      renderHomeroom();
    });

    el.querySelector('#hr-export-csv')?.addEventListener('click', () => {
      exportCSV(
        'Danh-sach-lop-chu-nhiem.csv',
        ['STT', 'Họ và tên', 'Giới tính', 'Điểm danh', 'Sao thưởng', 'Điểm thi đua', 'Nhận xét'],
        students.map((st, i) => [i + 1, st.name, st.gender, st.attendance, st.stars, st.points, st.note])
      );
      store.recordDownload();
      showToast('Đã xuất danh sách lớp ra file Excel (.csv UTF-8)!', 'success');
    });

    el.querySelector('#hr-export-report')?.addEventListener('click', () => {
      const html = `
        <h3 style="text-align:center;">BÁO CÁO CÔNG TÁC CHỦ NHIỆM LỚP</h3>
        <p><strong>Lớp:</strong> ${escapeHtml(hr.className)} | <strong>Sĩ số:</strong> ${students.length} (Có mặt: ${presentCount})</p>
        <p><strong>Lịch trực nhật:</strong> ${escapeHtml(hr.dutyRoster)}</p>
        <table border="1" cellpadding="6" style="width:100%;border-collapse:collapse;">
          <tr><th>STT</th><th>Họ và tên</th><th>Chuyên cần</th><th>Sao</th><th>Điểm</th><th>Nhận xét</th></tr>
          ${students.map((st, i) => `<tr><td>${i + 1}</td><td>${escapeHtml(st.name)}</td><td>${escapeHtml(st.attendance)}</td><td>${st.stars}</td><td>${st.points}</td><td>${escapeHtml(st.note)}</td></tr>`).join('')}
        </table>
      `;
      exportWordDoc('Bao-cao-chu-nhiem.doc', 'Báo cáo chủ nhiệm', html);
      showToast('Đã xuất Báo cáo chủ nhiệm ra tệp Word!', 'success');
    });

    el.querySelector('#hr-parent-notice')?.addEventListener('click', () => {
      const note = el.querySelector('#hr-journal-text').value.trim() || 'Thông báo tình hình học tập và rèn luyện của lớp trong tuần.';
      const html = `
        <h3 style="text-align:center;">THÔNG BÁO GỬI QUÝ PHỤ HUYNH HỌC SINH</h3>
        <p><strong>Kính gửi:</strong> Quý cha mẹ học sinh ${escapeHtml(hr.className)},</p>
        <p>${escapeHtml(note)}</p>
        <p>Rất mong nhận được sự quan tâm, phối hợp của Quý phụ huynh để các em học tập và rèn luyện ngày càng tiến bộ.</p>
        <p style="text-align:right;"><em>Trân trọng, Giáo viên chủ nhiệm</em></p>
      `;
      exportWordDoc('Thong-bao-phu-huynh.doc', 'Thông báo phụ huynh', html);
      showToast('Đã xuất Thông báo phụ huynh ra tệp Word!', 'success');
    });
  }
  renderHomeroom();
}
