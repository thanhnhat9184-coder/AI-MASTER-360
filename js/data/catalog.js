/**
 * AI MASTER 360 - Comprehensive Ecosystem Catalog Data
 * Covers all 9 domains + Classroom Utilities + Legal Portals + Announcements.
 * Honest execution mode labels: 'browser' (Miễn phí - Trình duyệt), 'manual-ai' (Mẫu & Prompt / Tùy chọn API), 'server-needed' (Cần cấu hình máy chủ/API).
 */

export const TEACHER_AI_TOOLS = [
  { id: 'ga-mam-non', name: 'Soạn giáo án Mầm non', icon: '🧸', color: '#FEF3C7', level: 'Mầm non', desc: 'Kế hoạch giáo dục theo độ tuổi 3–4, 4–5, 5–6 tuổi, tích hợp hoạt động vui chơi.' },
  { id: 'ga-tieu-hoc', name: 'Soạn giáo án Tiểu học', icon: '📘', color: '#DBEAFE', level: 'Tiểu học', desc: 'Kế hoạch bài dạy chuẩn Công văn 2345 cho các bộ sách GDPT 2018.' },
  { id: 'ga-thcs', name: 'Soạn giáo án THCS', icon: '📗', color: '#DCFCE7', level: 'THCS', desc: 'Thiết kế KHBD 4 hoạt động chuẩn Công văn 5512 phát triển phẩm chất, năng lực.' },
  { id: 'ga-thpt', name: 'Soạn giáo án THPT', icon: '📙', color: '#FFEDD5', level: 'THPT', desc: 'Kế hoạch bài dạy môn học và chuyên đề học tập THPT theo GDPT 2018.' },
  { id: 'ga-khdh', name: 'Soạn giáo án từ KHDH', icon: '🗂️', color: '#F3E8FF', level: 'Tất cả', desc: 'Chuyển hóa nhanh phân phối chương trình/kế hoạch dạy học thành giáo án chi tiết.' },
  { id: 'ga-tang-cuong', name: 'Soạn giáo án tăng cường', icon: '🚀', color: '#FCE7F3', level: 'Tất cả', desc: 'Xây dựng bài ôn tập, phụ đạo học sinh chưa đạt và bồi dưỡng học sinh giỏi.' },
  { id: 'ga-hai-cot', name: 'Soạn giáo án hai cột', icon: '📑', color: '#E0F2FE', level: 'Tất cả', desc: 'Định dạng chuẩn bảng 2 cột: Hoạt động của GV – Hoạt động của HS / Sản phẩm.' },
  { id: 'hd-trai-nghiem', name: 'Thiết kế Hoạt động trải nghiệm', icon: '🧭', color: '#FEF9C3', level: 'Tất cả', desc: 'Kịch bản sinh hoạt dưới cờ, sinh hoạt lớp và hoạt động trải nghiệm, hướng nghiệp.' },
  { id: 'bai-hoc-stem', name: 'Thiết kế bài học STEM/STEAM', icon: '🔬', color: '#CCFBF1', level: 'Tất cả', desc: 'Quy trình 5E / thiết kế kỹ thuật gắn với sản phẩm thực tế và phiếu đánh giá rubric.' },
  { id: 'kh-giao-duc', name: 'Xây dựng kế hoạch giáo dục', icon: '📅', color: '#FFEDD5', level: 'Tất cả', desc: 'Lập kế hoạch giáo dục tổ chuyên môn và cá nhân theo năm học, học kỳ.' },
  { id: 'kh-chu-nhiem', name: 'Xây dựng kế hoạch chủ nhiệm', icon: '🏫', color: '#DCFCE7', level: 'Tất cả', desc: 'Kế hoạch công tác chủ nhiệm theo tháng, tuần, phối hợp gia đình – nhà trường.' },
  { id: 'viet-skkn', name: 'Viết Sáng kiến kinh nghiệm', icon: '🏅', color: '#FEF3C7', level: 'Tất cả', desc: 'Khung đề cương SKKN khoa học: Lý do, Thực trạng, Giải pháp, Hiệu quả & Minh chứng.' },
  { id: 'nhan-xet-hs', name: 'Nhận xét học sinh (TT 27 / TT 22)', icon: '💬', color: '#E0E7FF', level: 'Tất cả', tags: ['#Nhận xét HS', '#GV Chủ nhiệm'], desc: 'Soạn lời nhận xét học bạ, sổ liên lạc nhân văn, khích lệ theo Thông tư 27 (Tiểu học) & Thông tư 22 (THCS/THPT).' },
  { id: 'kh-chuyen-mon', name: 'Xây dựng kế hoạch chuyên môn', icon: '📋', color: '#FCE7F3', level: 'Tất cả', tags: ['#Tổ trưởng CM', '#Hồ sơ GV'], desc: 'Kế hoạch sinh hoạt chuyên môn theo nghiên cứu bài học, thao giảng, dự giờ.' },
  { id: 'ga-nang-luc-so', name: 'Tích hợp 6 miền Năng lực số vào Giáo án', icon: '💻', color: '#E0F2FE', level: 'Tất cả', tags: ['#Năng lực số', '#Giáo án 5512/2345'], desc: 'Lồng ghép 6 miền Năng lực số (Khai thác dữ liệu, Giao tiếp, Sáng tạo số, An toàn số, Giải quyết vấn đề, Ứng dụng AI) vào KHBD chuẩn GDPT 2018.' },
  { id: 'hs-chuan-nghe-nghiep', name: 'Hồ sơ Chuẩn Nghề nghiệp GV & Minh chứng', icon: '📂', color: '#FEF3C7', level: 'Tất cả', tags: ['#Hồ sơ GV', '#Viết SKKN'], desc: 'Gợi ý tự đánh giá 5 tiêu chuẩn – 15 tiêu chí Chuẩn nghề nghiệp giáo viên kèm danh mục minh chứng thực tế.' },
  { id: 'tra-cuu-quy-dinh', name: 'Tra cứu Quy định & Công văn Giáo dục', icon: '⚖️', color: '#FFEDD5', level: 'Tất cả', tags: ['#Tra cứu NĐ 30', '#Giáo án 5512/2345'], desc: 'Tra cứu nhanh trọng tâm CV 5512, CV 2345, CV 7991, TT 27/22, Nghị định 30 và đối chiếu cổng chính thức của Bộ GD&ĐT / vbpl.vn.' },
  { id: 'ngoai-ngu-dich-thuat', name: 'Góc Ngoại ngữ & Dịch Học liệu Đa ngôn ngữ', icon: '🌍', color: '#DCFCE7', level: 'Tất cả', tags: ['#Ngoại ngữ & Dịch', '#Công cụ AI'], desc: 'Hỗ trợ soạn bài đọc hiểu, luyện giao tiếp, tạo phiếu từ vựng và dịch thuật học liệu (Anh · Nhật · Hàn · Trung · Pháp).' },
  { id: 'tro-ly-da-nang', name: 'Trợ lý giáo viên đa năng', icon: '🤖', color: '#FFEDD5', level: 'Tất cả', tags: ['#Soạn bài AI', '#GV Chủ nhiệm'], desc: 'Hỗ trợ soạn kịch bản ngoại khóa, thư ngỏ phụ huynh, câu hỏi gợi mở và rubric.' }
];

export const CATEGORY_HASHTAGS = {
  'Tất cả': ['#Giáo án 5512/2345', '#Đề thi 7991', '#Năng lực số', '#Nhận xét HS', '#Viết SKKN', '#Hiệu trưởng', '#Công văn', '#Vòng quay', '#Ngoại ngữ & Dịch'],
  'Giáo dục số': ['#Giáo án 5512/2345', '#Đề thi 7991', '#Năng lực số', '#Viết SKKN', '#Nhận xét HS', '#Hồ sơ GV', '#STEM/STEAM', '#Mầm non'],
  'Hành chính': ['#Công văn', '#Tờ trình', '#Quyết định', '#Biên bản', '#Báo cáo', '#Tra cứu NĐ 30'],
  'Hành chính – Văn phòng': ['#Công văn', '#Tờ trình', '#Quyết định', '#Biên bản', '#Báo cáo', '#Tra cứu NĐ 30'],
  'Trợ lý Văn phòng AI': ['#Tham mưu VB', '#Tổng hợp Excel', '#Thư ký họp', '#Báo cáo', '#Tra cứu NĐ 30'],
  'Quản trị nhà trường': ['#Hiệu trưởng', '#Phó HT', '#Tổ trưởng CM', '#GV Chủ nhiệm', '#Đoàn – Đội', '#Thư viện – TB', '#Kiểm định', '#Chi bộ'],
  'Công cụ AI': ['#Soạn bài AI', '#Tạo ảnh & Video', '#Ngoại ngữ & Dịch', '#Năng lực số', '#Prompt mẫu'],
  'Trò chơi & Tiện ích': ['#Vòng quay', '#Ôn tập lớp', '#Quản lý lớp', '#HTML ngoại tuyến'],
  'Trò chơi giáo dục': ['#Vòng quay', '#Ôn tập lớp', '#HTML ngoại tuyến'],
  'Tiện ích lớp học': ['#Quản lý lớp', '#Vòng quay', '#GV Chủ nhiệm'],
  'Kho Học liệu & Video': ['#Mầm non', '#Tiểu học', '#THCS', '#THPT', '#Video bài giảng']
};

export const QUICK_PROMPT_PRESETS = {
  'Giáo dục số': [
    {
      label: 'Mẫu 1: Giáo án tích hợp 6 miền Năng lực số',
      badge: '#Năng lực số',
      build: (grade, topic) => `Bạn là chuyên gia giáo dục phổ thông Việt Nam. Hãy soạn Kế hoạch bài dạy chuẩn GDPT 2018 (CV 5512/2345) cho:\n- Lớp / Độ tuổi: ${grade}\n- Chủ đề / Tên bài học: ${topic}\nYêu cầu bắt buộc:\n1. Nêu rõ Mục tiêu kiến thức, năng lực, phẩm chất và chỉ rõ 2–3 năng lực thuộc 6 miền Năng lực số được tích hợp trong bài.\n2. Thiết kế 4 hoạt động (Khởi động – Hình thành kiến thức – Luyện tập – Vận dụng) sinh động, có sản phẩm học tập cụ thể.\n3. Kèm 01 Phiếu học tập ngắn gọn và tiêu chí đánh giá.`
    },
    {
      label: 'Mẫu 2: Nhận xét học sinh theo TT 27 / TT 22',
      badge: '#Nhận xét HS',
      build: (grade, topic) => `Đóng vai giáo viên tận tâm, chuẩn mực. Hãy viết 10 mẫu lời nhận xét học bạ / sổ liên lạc nhân văn, khích lệ, không trùng lặp cho học sinh ${grade} về nội dung: "${topic}".\nPhân thành 3 mức độ:\n- 4 mẫu cho học sinh Hoàn thành tốt / Tốt\n- 4 mẫu cho học sinh Hoàn thành / Khá – Đạt\n- 2 mẫu góp ý tích cực, hướng dẫn cải thiện cho học sinh cần cố gắng thêm.`
    }
  ],
  'Quản trị nhà trường': [
    {
      label: 'Mẫu 1: Kế hoạch công tác / Sinh hoạt chuyên môn',
      badge: '#Hiệu trưởng',
      build: (grade, topic) => `Bạn là chuyên gia Quản trị nhà trường Việt Nam. Hãy lập dự thảo Kế hoạch triển khai "${topic}" cho khối/tổ ${grade}.\nCấu trúc rõ ràng: I. Mục đích, yêu cầu; II. Nội dung và giải pháp trọng tâm; III. Bảng phân công nhiệm vụ (Đầu việc – Người phụ trách – Thời hạn – Sản phẩm); IV. Tổ chức thực hiện. Để trống [số hiệu, tên trường] để đơn vị tự điền.`
    },
    {
      label: 'Mẫu 2: Hồ sơ Chuẩn nghề nghiệp & Kiểm định',
      badge: '#Kiểm định',
      build: (grade, topic) => `Hãy lập bảng gợi ý tự đánh giá và danh mục minh chứng thực tế cho nội dung "${topic}" (áp dụng tại ${grade}), trình bày gồm 4 cột: Tiêu chí – Mức độ đạt – Minh chứng thực tế cần chuẩn bị – Gợi ý khắc phục điểm tồn tại.`
    }
  ],
  'Hành chính': [
    {
      label: 'Mẫu 1: Công văn / Tờ trình chuẩn Nghị định 30',
      badge: '#Công văn',
      build: (grade, topic) => `Đóng vai chuyên viên văn phòng hành chính công vụ Việt Nam. Hãy soạn dự thảo văn bản hành chính chuẩn Nghị định 30/2020/NĐ-CP về việc: "${topic}" (phạm vi: ${grade}).\nYêu cầu văn phong trang trọng, súc tích, không tự bịa số hiệu hay căn cứ pháp lý (đặt trong ngoặc vuông [ ] để đơn vị đối chiếu trên vbpl.vn).`
    },
    {
      label: 'Mẫu 2: Báo cáo tổng hợp & Kiến nghị',
      badge: '#Báo cáo',
      build: (grade, topic) => `Hãy dựng khung Báo cáo kết quả thực hiện "${topic}" (${grade}) gồm: 1. Đặc điểm tình hình; 2. Kết quả đạt được (để sẵn khung bảng số liệu trống); 3. Tồn tại, hạn chế và nguyên nhân; 4. Phương hướng nhiệm vụ tới và Kiến nghị.`
    }
  ],
  'Công cụ AI': [
    {
      label: 'Mẫu 1: Dịch & Chuyển thể học liệu Ngoại ngữ',
      badge: '#Ngoại ngữ & Dịch',
      build: (grade, topic) => `Bạn là giáo viên ngoại ngữ giàu kinh nghiệm. Với chủ đề "${topic}" dành cho trình độ ${grade}, hãy tạo:\n1. Đoạn hội thoại / bài đọc ngắn song ngữ (Tiếng Anh – Tiếng Việt).\n2. 10 từ vựng trọng tâm kèm phiên âm và câu ví dụ dễ nhớ.\n3. 5 câu hỏi trắc nghiệm hiểu bài kèm đáp án giải thích.`
    },
    {
      label: 'Mẫu 2: Kịch bản Slide / Video bài giảng sinh động',
      badge: '#Tạo ảnh & Video',
      build: (grade, topic) => `Hãy lập kịch bản bài giảng trực quan 6 phần cho chủ đề "${topic}" (${grade}). Mỗi phần ghi rõ: Tiêu đề ngắn (<10 từ), 3 ý chính dễ chiếu lên bảng, gợi ý hình ảnh minh họa 3D thân thiện và 1 câu hỏi tương tác với lớp.`
    }
  ]
};

export const EXAM_TOOLS = [
  'Tạo đề kiểm tra theo yêu cầu',
  'Tạo ma trận đề',
  'Tạo bảng đặc tả',
  'Tạo đề theo Công văn 7991',
  'Tạo đề trắc nghiệm nhiều lựa chọn',
  'Tạo câu hỏi Đúng – Sai',
  'Tạo câu hỏi Trả lời ngắn',
  'Tạo câu hỏi Tự luận',
  'Tạo đáp án và hướng dẫn chấm',
  'Tạo đề tương tự',
  'Tạo đề biến thể',
  'Đảo câu hỏi và đáp án (Tự động trên trình duyệt)',
  'Tạo phiếu bài tập',
  'Xây dựng ngân hàng câu hỏi',
  'Xuất Word / In PDF chuẩn khổ A4'
];

export const SLIDE_TOOLS = [
  { id: 'slide-text', name: 'Tạo slide từ văn bản', icon: '📝' },
  { id: 'slide-sgk', name: 'Tạo slide từ ảnh SGK (Tạo dàn ý + Prompt)', icon: '📖' },
  { id: 'slide-doc', name: 'Tạo slide từ Word, PDF', icon: '📄' },
  { id: 'slide-ppt', name: 'Thiết kế PowerPoint chuyên nghiệp', icon: '📊' },
  { id: 'slide-interactive', name: 'Thiết kế slide tương tác trình chiếu', icon: '🖥️' },
  { id: 'slide-topic', name: 'Tạo bài giảng theo chủ đề', icon: '🎯' },
  { id: 'slide-cover', name: 'Tạo slide bìa ấn tượng', icon: '🎨' },
  { id: 'slide-intro-outro', name: 'Tạo slide mở đầu và kết thúc', icon: '✨' },
  { id: 'mindmap', name: 'Tạo sơ đồ tư duy', icon: '🧠' },
  { id: 'infographic', name: 'Tạo Infographic tóm tắt bài học', icon: '📈' },
  { id: 'flipbook', name: 'Tạo sách lật điện tử', icon: '📚' },
  { id: 'comic', name: 'Tạo truyện tranh giáo dục', icon: '💬' },
  { id: 'video-lesson', name: 'Kịch bản video bài giảng', icon: '🎬' }
];

export const PRESCHOOL_ITEMS = [
  { id: 'mn-kham-pha', name: 'Hoạt động khám phá', icon: '🔍', ages: ['3–4 tuổi', '4–5 tuổi', '5–6 tuổi'], desc: 'Khám phá khoa học và xã hội gần gũi với thế giới xung quanh trẻ.' },
  { id: 'mn-ngon-ngu', name: 'Phát triển ngôn ngữ', icon: '🗣️', ages: ['3–4 tuổi', '4–5 tuổi', '5–6 tuổi'], desc: 'Luyện phát âm, mở rộng vốn từ, làm quen chữ cái và kể chuyện sáng tạo.' },
  { id: 'mn-nhan-thuc', name: 'Phát triển nhận thức', icon: '🧩', ages: ['3–4 tuổi', '4–5 tuổi', '5–6 tuổi'], desc: 'Làm quen với toán, hình khối, màu sắc, so sánh số lượng và quy luật.' },
  { id: 'mn-the-chat', name: 'Phát triển thể chất', icon: '🤸', ages: ['3–4 tuổi', '4–5 tuổi', '5–6 tuổi'], desc: 'Bài tập phát triển vận động cơ bản, vận động tinh và giáo dục dinh dưỡng.' },
  { id: 'mn-tao-hinh', name: 'Hoạt động tạo hình', icon: '🖍️', ages: ['3–4 tuổi', '4–5 tuổi', '5–6 tuổi'], desc: 'Vẽ, nặn, xé dán, gấp giấy và tạo sản phẩm nghệ thuật sáng tạo.' },
  { id: 'mn-am-nhac', name: 'Giáo dục âm nhạc', icon: '🎵', ages: ['3–4 tuổi', '4–5 tuổi', '5–6 tuổi'], desc: 'Dạy hát, vận động theo nhạc, nghe hát và trò chơi âm nhạc vui nhộn.' },
  { id: 'mn-truyen-tho', name: 'Truyện kể và thơ', icon: '📖', ages: ['3–4 tuổi', '4–5 tuổi', '5–6 tuổi'], desc: 'Kho gợi ý truyện kể, thơ mầm non kèm câu hỏi đàm thoại theo lứa tuổi.' },
  { id: 'mn-van-dong', name: 'Trò chơi vận động', icon: '⚽', ages: ['3–4 tuổi', '4–5 tuổi', '5–6 tuổi'], desc: 'Trò chơi dân gian và vận động ngoài trời rèn sự nhanh nhẹn, đoàn kết.' },
  { id: 'mn-ky-nang', name: 'Kỹ năng sống cho trẻ', icon: '🌱', ages: ['4–5 tuổi', '5–6 tuổi'], desc: 'Kỹ năng tự phục vụ, giao tiếp lễ phép, phòng tránh nguy hiểm cơ bản.' },
  { id: 'mn-ve-sinh', name: 'Hoạt động vệ sinh', icon: '🧼', ages: ['3–4 tuổi', '4–5 tuổi', '5–6 tuổi'], desc: 'Quy trình 6 bước rửa tay, giữ gìn vệ sinh cá nhân và môi trường lớp học.' },
  { id: 'mn-trai-nghiem', name: 'Hoạt động trải nghiệm', icon: '🌻', ages: ['4–5 tuổi', '5–6 tuổi'], desc: 'Bé tập làm nội trợ, gieo hạt, tham quan và lễ hội theo chủ đề.' },
  { id: 'mn-tranh-minh-hoa', name: 'Tạo tranh minh họa cho trẻ', icon: '🖼️', ages: ['3–4 tuổi', '4–5 tuổi', '5–6 tuổi'], desc: 'Tạo câu lệnh vẽ tranh tô màu, thẻ tranh chủ đề an toàn, thân thiện.' },
  { id: 'mn-hoc-lieu', name: 'Tạo học liệu theo chủ đề', icon: '🎁', ages: ['3–4 tuổi', '4–5 tuổi', '5–6 tuổi'], desc: 'Phiếu nối hình, đếm số, tô nét và thẻ Flashcard chủ đề mầm non.' },
  { id: 'mn-bai-hat', name: 'Kho bài hát và trò chơi mầm non', icon: '🎤', ages: ['3–4 tuổi', '4–5 tuổi', '5–6 tuổi'], desc: 'Danh mục hoạt động khởi động, chuyển tiếp tiết học sinh động.' }
];

export const RANDOM_GAMES = [
  { id: 'vong-quay', name: 'Vòng quay may mắn', icon: '🎡', engine: 'wheel', featured14: true, desc: 'Quay chọn ngẫu nhiên học sinh/câu hỏi, hiệu ứng âm thanh, tải về chơi ngoại tuyến.' },
  { id: 'dua-vit', name: 'Đua vịt', icon: '🦆', engine: 'race-duck', featured14: true, desc: 'Đường đua vịt vàng siêu vui nhộn tìm ra học sinh về đích đầu tiên.' },
  { id: 'goi-ten-ngau-nhien', name: 'Gọi tên ngẫu nhiên', icon: '🎯', engine: 'spotlight', featured14: true, desc: 'Quay chữ tốc độ chọn ngẫu nhiên học sinh không trùng lặp kèm pháo hoa chúc mừng.' },
  { id: 'dua-xe', name: 'Đua xe', icon: '🏎️', engine: 'race-car', desc: 'Cuộc đua siêu xe tốc độ cao tạo không khí hào hứng đầu giờ.' },
  { id: 'dua-ngua', name: 'Đua ngựa', icon: '🐎', engine: 'race-horse', desc: 'Đường đua chiến mã gay cấn gọi tên học sinh ngẫu nhiên.' },
  { id: 'dua-thuyen', name: 'Đua thuyền', icon: '⛵', engine: 'race-boat', desc: 'Đua thuyền vượt sóng sinh động trên màn hình trình chiếu.' },
  { id: 'dua-bi', name: 'Đua bi', icon: '🔮', engine: 'race-marble', desc: 'Các viên bi sắc màu tăng tốc về đích đầy bất ngờ.' },
  { id: 'bat-vit-3d', name: 'Bắt vịt 3D', icon: '🐤', engine: 'box', desc: 'Chọn chú vịt bất ngờ để gọi tên học sinh may mắn.' },
  { id: 'bong-bay', name: 'Bóng bay truyền tay', icon: '🎈', engine: 'box', desc: 'Bấm làm nổ bóng bay tìm tên học sinh ẩn bên trong.' },
  { id: 'nguoi-lai-do', name: 'Người lái đò', icon: '🛶', engine: 'race-boat', desc: 'Chuyến đò tri thức đưa học sinh ngẫu nhiên sang sông.' },
  { id: 'chiec-hop-bi-mat', name: 'Chiếc hộp bí mật', icon: '🎁', engine: 'box', desc: 'Mở hộp quà bí ẩn chọn ngẫu nhiên học sinh hoặc phần thưởng.' },
  { id: 'goi-ten-hinh-anh', name: 'Gọi tên bằng hình ảnh', icon: '🖼️', engine: 'box', desc: 'Chọn biểu tượng sinh động gắn liền với từng học sinh.' },
  { id: 'ghep-cap', name: 'Ghép cặp ngẫu nhiên', icon: '🤝', engine: 'pair', desc: 'Tự động ghép đôi học sinh làm việc nhóm công bằng, nhanh chóng.' },
  { id: 'boc-tham', name: 'Bốc thăm học sinh', icon: '🎟️', engine: 'box', desc: 'Rút phiếu thăm may mắn không trùng lặp cho tiết học.' },
  { id: 'xuc-xac-may-man', name: 'Xúc xắc may mắn', icon: '🎲', engine: 'dice', desc: 'Tung xúc xắc chọn số thứ tự học sinh hoặc nhóm trả lời.' }
];

export const REVIEW_GAMES = [
  { id: 'rung-chuong-vang', name: 'Rung chuông vàng', icon: '🔔', engine: 'bell-quiz', featured14: true, desc: 'Sàn đấu Rung chuông vàng với bảng đếm thí sinh, đồng hồ 5–60s, không tự mở đáp án khi hết giờ.' },
  { id: 'ai-la-trieu-phu', name: 'Ai là triệu phú', icon: '💎', engine: 'millionaire', featured14: true, desc: 'Thang 10 mốc điểm thưởng kèm 3 quyền trợ giúp thật (50:50, Hỏi ý kiến lớp, Đổi câu hỏi).' },
  { id: 'keo-co', name: 'Kéo co kiến thức', icon: '🪢', engine: 'tug-of-war', featured14: true, desc: 'Sàn kéo co trực quan giữa Đội Cam & Đội Xanh: trả lời đúng để kéo dây về phía đội mình!' },
  { id: 'o-chu-bi-mat', name: 'Ô chữ bí mật', icon: '🔤', engine: 'crossword', featured14: true, desc: 'Bảng ô chữ hàng ngang với cột Từ khóa bí mật; chỉ mở hàng ngang khi trả lời đúng hoặc GV mở.' },
  { id: 'manh-ghep-ky-dieu', name: 'Mảnh ghép kỳ diệu', icon: '🧩', engine: 'puzzle', featured14: true, desc: 'Lật mở 6 mảnh ghép khám phá tranh bí ẩn (tự tải tranh riêng, không tự mở khi hết giờ).' },
  { id: 'buc-tranh-sau-tam-man', name: 'Bức tranh sau tấm màn', icon: '🎭', engine: 'curtain', featured14: true, desc: 'Sân khấu vén từng tấm màn nhung đỏ–cam theo quyền điều khiển của giáo viên.' },
  { id: 'hop-qua-bat-ngo', name: 'Hộp quà bất ngờ', icon: '🎀', engine: 'gift-box', featured14: true, desc: 'Chọn 6 hộp quà rực rỡ ẩn chứa câu hỏi thử thách hoặc ngôi sao may mắn bất ngờ.' },
  { id: 'cuoc-dua-ngoi-sao', name: 'Cuộc đua ngôi sao', icon: '⭐', engine: 'star-race', featured14: true, desc: 'Đường đua vũ trụ 3 đội tích lũy ngôi sao vàng tiến tới cúp vô địch.' },
  { id: 'mo-cua-hang', name: 'Mở cửa hang bí mật', icon: '🗝️', engine: 'cave-doors', featured14: true, desc: 'Giải mã từng câu hỏi để mở khóa 6 cánh cửa kho báu trong hang bí mật.' },
  { id: 'hai-hoa-dan-chu', name: 'Hái hoa dân chủ', icon: '🌸', engine: 'flower-pick', featured14: true, desc: 'Vườn hoa sinh động: chọn bông hoa nở câu hỏi ôn tập cho tiết học hoặc sinh hoạt lớp.' },
  { id: 'dua-xe-kien-thuc', name: 'Đua xe kiến thức', icon: '🏎️', engine: 'car-quiz', featured14: true, desc: 'Đường đua 3 siêu xe tri thức: đội trả lời đúng giúp xe tăng tốc vượt chặng về đích!' },
  { id: 'olympia', name: 'Đường lên đỉnh Olympia', icon: '⛰️', engine: 'bell-quiz', desc: 'Khởi động – Vượt chướng ngại vật – Tăng tốc – Về đích theo đội.' },
  { id: 'dua-thuyen-kt', name: 'Đua thuyền kiến thức', icon: '🚣', engine: 'car-quiz', desc: 'Mỗi câu trả lời đúng đẩy thuyền của đội tiến nhanh về đích.' },
  { id: 'buc-tranh-bi-an', name: 'Bức tranh bí ẩn', icon: '🖼️', engine: 'puzzle', desc: 'Khám phá hình ảnh chủ đề ẩn sau 6 ô số thử thách.' },
  { id: 'giai-cuu-nhan-vat', name: 'Giải cứu nhân vật', icon: '🦸', engine: 'cave-doors', desc: 'Trả lời chính xác để vượt ải giải cứu nhân vật cổ tích.' },
  { id: 'do-min-kien-thuc', name: 'Dò mìn kiến thức', icon: '💣', engine: 'minesweeper', desc: 'Chọn ô an toàn trong lưới 16 ô, tránh mìn và giải mã câu hỏi để ghi điểm.' },
  { id: 'chinh-phuc-dinh-nui', name: 'Chinh phục đỉnh núi', icon: '🏔️', engine: 'star-race', desc: 'Leo từng chặng đường lên đỉnh tri thức qua các câu hỏi phân bậc.' },
  { id: 'vuot-chuong-ngai-vat', name: 'Vượt chướng ngại vật', icon: '🚧', engine: 'crossword', desc: 'Vượt qua từng chướng ngại vật bằng kiến thức chắc chắn.' },
  { id: 'chem-hoa-qua', name: 'Chém hoa quả', icon: '🍉', engine: 'fruit-slice', desc: 'Chém nhanh trái cây mang đáp án đúng trước khi hết thời gian.' },
  { id: 'bat-bong-bong', name: 'Bắt bong bóng', icon: '🫧', engine: 'balloon-pop', desc: 'Bấm làm vỡ quả bóng bay mang đáp án chính xác nhất.' },
  { id: 'noi-cap-kien-thuc', name: 'Nối cặp kiến thức', icon: '🔗', engine: 'memory', desc: 'Ghép nối chính xác khái niệm – định nghĩa hoặc phép tính – kết quả.' },
  { id: 'lat-the-ghi-nho', name: 'Lật thẻ ghi nhớ', icon: '🃏', engine: 'memory', desc: 'Lật mở các cặp thẻ tương ứng rèn trí nhớ và củng cố từ vựng.' },
  { id: 'tim-hinh-giong-nhau', name: 'Tìm hình giống nhau', icon: '👀', engine: 'memory', desc: 'Quan sát nhanh và tìm cặp biểu tượng/kiến thức giống nhau.' },
  { id: 'chon-dap-an-dung', name: 'Chọn đáp án đúng', icon: '✅', engine: 'bell-quiz', desc: 'Trắc nghiệm tương tác chuẩn lớp học, tùy chỉnh câu hỏi dễ dàng.' },
  { id: 'dien-tu-con-thieu', name: 'Điền từ còn thiếu', icon: '✍️', engine: 'fill-blank', desc: 'Nhập từ/số còn thiếu vào chỗ trống kèm gợi ý, chấm điểm tức thì.' },
  { id: 'sap-xep-cau', name: 'Sắp xếp câu', icon: '🔡', engine: 'sentence-order', desc: 'Bấm chọn các mảnh từ rời để ghép thành câu hoặc quy trình đúng logic.' },
  { id: 'phan-loai-doi-tuong', name: 'Phân loại đối tượng', icon: '📦', engine: 'classify', desc: 'Phân loại nhanh thẻ kiến thức vào đúng 2 giỏ chuyên đề.' }
];

export const CLASSROOM_UTILITIES = [
  { id: 'countdown', name: 'Đồng hồ đếm ngược', icon: '⏳', group: 'Thời gian', desc: 'Đếm ngược tùy chọn phút/giây, chuông báo rõ ràng, phóng toàn màn hình.' },
  { id: 'stopwatch', name: 'Đồng hồ bấm giờ', icon: '⏱️', group: 'Thời gian', desc: 'Bấm giờ hoạt động nhóm, ghi nhận mốc vòng chạy chính xác.' },
  { id: 'analog-clock', name: 'Đồng hồ kim', icon: '🕒', group: 'Thời gian', desc: 'Hiển thị giờ thực tế và chế độ giáo viên xoay kim dạy xem giờ.' },
  { id: 'wheel-quick', name: 'Vòng quay ngẫu nhiên', icon: '🎡', group: 'Tương tác', desc: 'Mở nhanh vòng quay chọn tên hoặc nhiệm vụ ngay trên lớp.' },
  { id: 'group-split', name: 'Chia nhóm tự động', icon: '👥', group: 'Tương tác', desc: 'Chia danh sách lớp thành N nhóm ngẫu nhiên công bằng trong 1 giây.' },
  { id: 'random-name', name: 'Gọi tên ngẫu nhiên', icon: '🎯', group: 'Tương tác', desc: 'Rút nhanh 1 học sinh không trùng lặp từ danh sách lớp.' },
  { id: 'scoreboard', name: 'Bảng điểm thi đua', icon: '🏆', group: 'Thi đua', desc: 'Cộng/trừ điểm trực tiếp cho các tổ/đội kèm hiệu ứng âm thanh.' },
  { id: 'star-board', name: 'Bảng thưởng ngôi sao', icon: '🌟', group: 'Thi đua', desc: 'Ghi nhận sao chăm ngoan, phát biểu hay cho từng nhóm.' },
  { id: 'dice-tool', name: 'Xúc xắc điện tử', icon: '🎲', group: 'Tương tác', desc: 'Tung 1 đến 3 viên xúc xắc sinh động ngay trên màn hình lớn.' },
  { id: 'traffic-light', name: 'Đèn giao thông lớp học', icon: '🚦', group: 'Quản lý lớp', desc: 'Đỏ (Im lặng) – Vàng (Thảo luận nhỏ) – Xanh (Hoạt động tự do).' },
  { id: 'bell-drum', name: 'Chuông báo & Trống lớp học', icon: '🔔', group: 'Quản lý lớp', desc: 'Âm thanh chuông vào lớp, tiếng trống trường, vỗ tay khen ngợi.' },
  { id: 'class-commands', name: 'Hiệu lệnh lớp học', icon: '📣', group: 'Quản lý lớp', desc: 'Hiển thị bảng hiệu lệnh chữ lớn toàn màn hình (Trật tự, Thảo luận, Nộp bài...).' },
  { id: 'noise-meter', name: 'Công cụ đo tiếng ồn', icon: '🎙️', group: 'Quản lý lớp', desc: 'Đo mức âm lượng lớp học cục bộ (chỉ hoạt động khi cấp quyền micro, không lưu âm).' },
  { id: 'whiteboard', name: 'Bảng viết điện tử', icon: '🖌️', group: 'Trình chiếu', desc: 'Bảng vẽ cảm ứng/chuột nhiều màu, xóa nhanh và tải ảnh PNG.' },
  { id: 'seating-chart', name: 'Sơ đồ chỗ ngồi lớp học', icon: '🪑', group: 'Quản lý lớp', desc: 'Bố trí bàn ghế theo dãy/hàng, đổi chỗ ngẫu nhiên, lưu tự động và in sơ đồ lớp.' },
  { id: 'calculator', name: 'Máy tính khoa học', icon: '🧮', group: 'Học tập', desc: 'Tính toán nhanh ngay trên trình chiếu không cần chuyển cửa sổ.' },
  { id: 'geometry', name: 'Thước kẻ, Compa & Đo góc ảo', icon: '📐', group: 'Học tập', desc: 'Mô phỏng góc, hình tròn, thước đo góc trực quan trên bảng số.' },
  { id: 'qr-gen', name: 'Công cụ tạo mã QR', icon: '📱', group: 'Tiện ích', desc: 'Tạo mã QR chuẩn quét được ngay trên trình duyệt, tải về SVG/PNG.' },
  { id: 'flashcard', name: 'Tạo Flashcard & Thẻ học tập', icon: '🗂️', group: 'Học tập', desc: 'Tạo bộ thẻ lật 2 mặt ôn tập từ vựng, công thức, lịch sử.' },
  { id: 'mindmap-quick', name: 'Tạo sơ đồ tư duy nhanh', icon: '🧠', group: 'Học tập', desc: 'Tạo nhanh nhánh ý chính – ý phụ trực quan từ danh sách.' },
  { id: 'timetable', name: 'Tạo thời khóa biểu & Lịch tuần', icon: '🗓️', group: 'Quản lý lớp', desc: 'Soạn thời khóa biểu lớp học rõ nét, lưu tự động và in khổ ngang.' },
  { id: 'certificate', name: 'Tạo phiếu khen & Giấy chứng nhận', icon: '🎖️', group: 'Thi đua', desc: 'Thiết kế phiếu khen thưởng học sinh viền vàng sang trọng, in ngay.' }
];

export const ADMIN_ASSISTANTS = [
  { id: 'adm-cv', name: 'Trợ lý soạn thảo Công văn', docType: 'cong-van', icon: '📨', desc: 'Khung công văn trao đổi, đề nghị, báo cáo chuẩn thể thức NĐ 30.' },
  { id: 'adm-bc', name: 'Trợ lý viết Báo cáo', docType: 'bao-cao', icon: '📊', desc: 'Báo cáo tuần, tháng, học kỳ, tổng kết năm học có cấu trúc rõ ràng.' },
  { id: 'adm-kh', name: 'Trợ lý viết Kế hoạch', docType: 'ke-hoach', icon: '🗓️', desc: 'Kế hoạch công tác, tổ chức sự kiện, phong trào thi đua.' },
  { id: 'adm-pb', name: 'Trợ lý viết Bài phát biểu', docType: 'bieu-mau-khac', icon: '🎤', desc: 'Bài phát biểu khai giảng, 20/11, sơ kết, hội nghị cán bộ viên chức.' },
  { id: 'adm-dv', name: 'Trợ lý viết Diễn văn', docType: 'bieu-mau-khac', icon: '📜', desc: 'Diễn văn kỷ niệm trang trọng, súc tích, giàu cảm xúc.' },
  { id: 'adm-tm', name: 'Trợ lý viết Thư mời / Giấy mời', docType: 'giay-moi', icon: '✉️', desc: 'Giấy mời họp, mời dự lễ trang trọng, đầy đủ thông tin.' },
  { id: 'adm-sl', name: 'Trợ lý tổng hợp số liệu', docType: 'bao-cao', icon: '📈', desc: 'Gợi ý khung tổng hợp bảng biểu, nhận xét biến động số liệu.' },
  { id: 'adm-rs', name: 'Trợ lý rà soát văn bản', docType: 'cong-van', icon: '🔎', desc: 'Kiểm tra danh mục thể thức, căn cứ, dấu câu và nhất quán văn bản.' },
  { id: 'adm-vp', name: 'Trợ lý chỉnh sửa văn phong', docType: 'cong-van', icon: '✒️', desc: 'Chuyển đổi diễn đạt sang văn phong hành chính công vụ chuẩn mực.' },
  { id: 'adm-ct', name: 'Trợ lý kiểm tra chính tả', docType: 'cong-van', icon: '✅', desc: 'Rà lỗi lặp từ, viết hoa sai quy tắc NĐ 30 và khoảng trắng thừa.' },
  { id: 'adm-tt', name: 'Trợ lý tóm tắt tài liệu', docType: 'bao-cao', icon: '📑', desc: 'Tóm lược ý chính, mốc thời gian và đầu việc cần thực hiện.' },
  { id: 'adm-pt', name: 'Trợ lý phân tích văn bản', docType: 'huong-dan', icon: '⚖️', desc: 'Bóc tách đối tượng áp dụng, trách nhiệm thực hiện từ văn bản gửi đến.' },
  { id: 'adm-qc', name: 'Trợ lý xây dựng Quy chế', docType: 'quy-che', icon: '📘', desc: 'Khung quy chế làm việc, quy chế dân chủ, chi tiêu nội bộ.' },
  { id: 'adm-qd', name: 'Trợ lý xây dựng Quyết định', docType: 'quyet-dinh', icon: '🏛️', desc: 'Quyết định thành lập ban, phân công nhiệm vụ, khen thưởng.' },
  { id: 'adm-td', name: 'Trợ lý Thi đua, Khen thưởng', docType: 'to-trinh', icon: '🏅', desc: 'Tờ trình, biên bản bình xét, báo cáo thành tích thi đua.' },
  { id: 'adm-cviec', name: 'Trợ lý quản lý công việc', docType: 'ke-hoach', icon: '📌', desc: 'Phân rã nhiệm vụ theo đầu mối, thời hạn và sản phẩm đầu ra.' },
  { id: 'adm-ld', name: 'Trợ lý Lãnh đạo & Quản lý nhà trường', docType: 'chuong-trinh', icon: '🎓', desc: 'Chương trình công tác tuần/tháng của Ban Giám hiệu và nhà trường.' },
  { id: 'adm-vbden', name: 'Xử lý Văn bản đến & Tham mưu phản hồi', docType: 'cong-van', tabTarget: 'workflow', icon: '📥', desc: 'Đọc bóc tách yêu cầu từ văn bản đến, tạo bộ dự thảo công văn/kế hoạch phản hồi nhanh.' },
  { id: 'adm-chamdiem', name: 'Đánh giá, Chấm điểm & Hoàn thiện văn bản', docType: 'cong-van', tabTarget: 'workflow', icon: '🏆', desc: 'Rà soát thể thức NĐ 30, chấm điểm bố cục/diễn đạt và gợi ý hoàn thiện câu chữ.' },
  { id: 'adm-tonghopbc', name: 'Tổng hợp Báo cáo đa đơn vị (Có nguồn đối chiếu)', docType: 'bao-cao', tabTarget: 'workflow', icon: '📚', desc: 'Gộp nhiều báo cáo nguồn từ tổ/phòng/đơn vị, giữ nguyên trích nguồn số liệu, khó khăn, kiến nghị.' },
  { id: 'adm-excel', name: 'Trợ lý Excel & Rà soát chỉ tiêu số liệu', docType: 'bao-cao', tabTarget: 'workflow', icon: '📗', desc: 'Lập bảng chỉ tiêu, tự tính tổng & tỷ lệ hoàn thành, phát hiện ô thiếu và xuất Excel UTF-8.' },
  { id: 'adm-phaply', name: 'Khung rà soát Hồ sơ chuyên ngành (Dân sự / Tố tụng)', docType: 'to-trinh', tabTarget: 'workflow', icon: '⚖️', desc: 'Kiểm tra các trường dữ liệu bắt buộc và chuẩn bị khung dự thảo hồ sơ (cần cán bộ chuyên môn xác minh).' }
];

export const AI_IMAGE_STYLES = [
  'Hoạt hình 2D', 'Hoạt hình 3D', 'Chibi', 'Phong cách hoạt hình điện ảnh 3D',
  'Phong cách 6D giả lập chiều sâu', 'Điện ảnh chân thực', 'Tranh màu nước',
  'Tranh sơn dầu', 'Tranh chì', 'Tranh giấy cắt', 'Tranh len thêu', 'Người que',
  'Anime', 'Comic', 'Manga', 'LEGO', 'Đất nặn', 'Hình ảnh giáo dục',
  'Tranh dân gian Việt Nam', 'Tranh ghép hạt', 'Infographic', 'Poster chuyên nghiệp',
  'Chân dung doanh nhân', 'Nàng thơ Luxury', 'Ảnh sinh nhật'
];

export const LEGAL_PORTALS = [
  {
    id: 'lp-1',
    code: 'Nghị định 30/2020/NĐ-CP',
    title: 'Nghị định về công tác văn thư (Thể thức và kỹ thuật trình bày văn bản hành chính)',
    field: 'Hành chính',
    issuer: 'Chính phủ',
    date: '05/03/2020',
    sourceUrl: 'https://vanban.chinhphu.vn/',
    note: 'Cần tra cứu và kiểm tra tình trạng hiệu lực trực tiếp trên Cổng Thông tin điện tử Chính phủ hoặc Cơ sở dữ liệu quốc gia về văn bản pháp luật (vbpl.vn).'
  },
  {
    id: 'lp-2',
    code: 'Tra cứu VBPL Giáo dục',
    title: 'Hệ thống văn bản quy phạm pháp luật ngành Giáo dục và Đào tạo (Chương trình GDPT 2018, kiểm tra đánh giá, điều lệ trường học)',
    field: 'Giáo dục',
    issuer: 'Bộ Giáo dục và Đào tạo',
    date: 'Cập nhật thường xuyên',
    sourceUrl: 'https://moet.gov.vn/van-ban/vanban/Pages/default.aspx',
    note: 'Nguồn chính thức của Bộ Giáo dục và Đào tạo.'
  },
  {
    id: 'lp-3',
    code: 'Cơ sở dữ liệu Quốc gia VBPL',
    title: 'Tra cứu toàn văn Luật, Nghị định, Thông tư về Viên chức, Thi đua – Khen thưởng, Chế độ chính sách',
    field: 'Viên chức',
    issuer: 'Bộ Tư pháp',
    date: 'Cập nhật liên tục',
    sourceUrl: 'https://vbpl.vn/',
    note: 'Kiểm tra tình trạng còn hiệu lực, hết hiệu lực một phần hoặc toàn bộ tại cổng chính thức.'
  },
  {
    id: 'lp-4',
    code: 'Văn bản Tài chính – Kế toán',
    title: 'Hệ thống văn bản chế độ tài chính, ngân sách và chi tiêu nội bộ đơn vị sự nghiệp công lập',
    field: 'Tài chính',
    issuer: 'Bộ Tài chính',
    date: 'Cập nhật thường xuyên',
    sourceUrl: 'https://mof.gov.vn/',
    note: 'Nguồn chính thức của Bộ Tài chính.'
  },
  {
    id: 'lp-5',
    code: 'Văn bản Nội vụ & Thi đua Khen thưởng',
    title: 'Văn bản quản lý công chức, viên chức, cải cách hành chính và thi đua – khen thưởng',
    field: 'Thi đua, khen thưởng',
    issuer: 'Bộ Nội vụ',
    date: 'Cập nhật thường xuyên',
    sourceUrl: 'https://moha.gov.vn/',
    note: 'Nguồn chính thức của Bộ Nội vụ.'
  },
  {
    id: 'lp-6',
    code: 'Chế độ chính sách công chức, viên chức',
    title: 'Cổng tra cứu văn bản điều hành và chế độ chính sách của Chính phủ',
    field: 'Chế độ chính sách',
    issuer: 'Cổng TTĐT Chính phủ',
    date: 'Cập nhật liên tục',
    sourceUrl: 'https://chinhphu.vn/',
    note: 'Luôn đối chiếu văn bản hợp nhất mới nhất trước khi trích dẫn căn cứ pháp lý.'
  }
];

export const DEFAULT_RESOURCES = [
  {
    id: 'res-1',
    title: 'Mẫu kế hoạch bài dạy chuẩn Công văn 5512 (Khung Word)',
    desc: 'Bố cục 4 hoạt động rõ ràng, có mục tiêu phẩm chất, năng lực và phụ lục phiếu học tập.',
    level: 'THCS',
    grade: 'Lớp 6–9',
    subject: 'Dùng chung',
    bookSeries: 'Kết nối tri thức',
    format: 'Giáo án Word',
    size: '45 KB (Mẫu tạo trực tiếp)',
    updatedAt: '02/12/2026',
    isPaid: false,
    sourceType: 'template',
    url: '#giao-duc-so'
  },
  {
    id: 'res-2',
    title: 'Khung ma trận, bảng đặc tả và đề kiểm tra định kỳ theo Công văn 7991',
    desc: 'Bộ cấu trúc 4 dạng thức câu hỏi: Nhiều lựa chọn, Đúng–Sai, Trả lời ngắn và Tự luận.',
    level: 'THCS',
    grade: 'Lớp 6–9',
    subject: 'Toán học / Khoa học',
    bookSeries: 'Chân trời sáng tạo',
    format: 'Đề kiểm tra',
    size: 'Mở trực tiếp',
    updatedAt: '02/12/2026',
    isPaid: false,
    sourceType: 'internal',
    url: '#giao-duc-so?tab=exam'
  },
  {
    id: 'res-3',
    title: 'Bộ trò chơi HTML ngoại tuyến: Vòng quay may mắn & Rung chuông vàng',
    desc: 'Tự nhập danh sách học sinh, câu hỏi và tải file HTML chạy không cần mạng trên máy chiếu.',
    level: 'Tiểu học',
    grade: 'Lớp 1–5',
    subject: 'Đa môn',
    bookSeries: 'Dùng chung',
    format: 'Trò chơi HTML',
    size: 'Xuất tự động ~12 KB',
    updatedAt: '01/12/2026',
    isPaid: false,
    sourceType: 'internal',
    url: '#tro-choi'
  },
  {
    id: 'res-4',
    title: 'Bộ hoạt động Khám phá & Tạo hình Mầm non chủ đề Thiên nhiên (3–6 tuổi)',
    desc: 'Gợi ý mục tiêu, chuẩn bị đồ dùng, tiến trình tổ chức và tiêu chí đánh giá trẻ.',
    level: 'Mầm non',
    grade: '3–6 tuổi',
    subject: 'Khám phá & Tạo hình',
    bookSeries: 'Chương trình GDMN',
    format: 'Giáo án Word',
    size: 'Mở trực tiếp',
    updatedAt: '30/11/2026',
    isPaid: false,
    sourceType: 'internal',
    url: '#giao-duc-so?tab=preschool'
  },
  {
    id: 'res-5',
    title: 'Bộ mẫu Công văn, Quyết định, Kế hoạch, Biên bản chuẩn NĐ 30/2020/NĐ-CP',
    desc: 'Chỉnh sửa trực tiếp trên khổ giấy A4 font Times New Roman chuẩn, xuất Word và in ngay.',
    level: 'THPT',
    grade: 'Quản lý / Hành chính',
    subject: 'Hành chính nhà trường',
    bookSeries: 'Dùng chung',
    format: 'Tài liệu PDF',
    size: 'Trình soạn A4',
    updatedAt: '02/12/2026',
    isPaid: false,
    sourceType: 'internal',
    url: '#hanh-chinh'
  },
  {
    id: 'res-6',
    title: 'Bộ mẫu bài học STEM/STEAM liên môn kèm Rubric đánh giá sản phẩm',
    desc: 'Gồm 5 bước tiến trình STEM, phiếu giao nhiệm vụ nhóm và tiêu chí chấm điểm minh bạch.',
    level: 'THPT',
    grade: 'Lớp 10–12',
    subject: 'Khoa học tự nhiên',
    bookSeries: 'Cánh diều',
    format: 'Sản phẩm STEM/STEAM',
    size: 'Mở trực tiếp',
    updatedAt: '29/11/2026',
    isPaid: true,
    sourceType: 'internal',
    url: '#cua-hang'
  }
];

export const DEFAULT_PROMPTS = [
  {
    id: 'pr-1',
    name: 'Skill soạn giáo án chuẩn GDPT 2018 (CV 5512 / 2345)',
    category: 'Skill Giáo dục',
    version: 'v2.1',
    isPaid: false,
    desc: 'Tạo kế hoạch bài dạy đầy đủ mục tiêu, thiết bị, 4 hoạt động học và phiếu học tập.',
    guide: 'Thay các nội dung trong dấu ngoặc vuông [ ] bằng thông tin bài dạy thực tế của thầy/cô.',
    prompt: 'Bạn là chuyên gia giáo dục phổ thông Việt Nam. Hãy soạn Kế hoạch bài dạy (giáo án) theo Công văn [5512/2345] cho:\n- Cấp học & Lớp: [Nhập lớp]\n- Môn học & Bộ sách: [Nhập môn, bộ sách]\n- Tên bài học: [Nhập tên bài]\n- Thời lượng: [Số tiết]\nYêu cầu:\n1. Trình bày rõ Mục tiêu (Kiến thức, Năng lực chung, Năng lực đặc thù, Phẩm chất).\n2. Thiết bị dạy học và học liệu.\n3. Tiến trình dạy học gồm 4 hoạt động: Khởi động, Hình thành kiến thức, Luyện tập, Vận dụng (mỗi hoạt động nêu rõ Mục tiêu, Nội dung, Sản phẩm, Tổ chức thực hiện).\n4. Kèm 01 Phiếu học tập ngắn gọn và tiêu chí đánh giá.'
  },
  {
    id: 'pr-2',
    name: 'Skill thiết kế Slide bài giảng chuyên nghiệp',
    category: 'Skill Slide',
    version: 'v2.0',
    isPaid: false,
    desc: 'Lập dàn ý từng slide súc tích, gợi ý bố cục hình ảnh, màu sắc và câu hỏi tương tác.',
    guide: 'Dán nội dung bài học vào cuối câu lệnh để nhận cấu trúc slide hoàn chỉnh.',
    prompt: 'Hãy đóng vai chuyên gia thiết kế bài giảng điện tử. Tạo dàn ý gồm [10–12] slide tỷ lệ 16:9 cho bài “[Tên bài học]” dành cho học sinh [Lớp].\nVới mỗi slide, ghi rõ:\n- Tiêu đề ngắn gọn (dưới 10 từ)\n- 3–4 gạch đầu dòng trọng tâm (không viết đoạn văn dài)\n- Gợi ý hình ảnh/biểu đồ minh họa\n- Câu hỏi tương tác hoặc hoạt động nhanh cho học sinh\n- Ghi chú lời giảng cho giáo viên.'
  },
  {
    id: 'pr-3',
    name: 'Skill tạo đề thi theo Công văn 7991',
    category: 'Skill Đề thi',
    version: 'v1.8',
    isPaid: false,
    desc: 'Tạo đồng bộ Ma trận đề, Bảng đặc tả, Đề kiểm tra 4 dạng thức và Hướng dẫn chấm.',
    guide: 'Nhập rõ phạm vi kiến thức, tỷ lệ nhận biết – thông hiểu – vận dụng và tổng điểm.',
    prompt: 'Hãy xây dựng bộ đề kiểm tra [Giữa kỳ / Cuối kỳ] môn [Tên môn], lớp [Lớp], thời gian [45/60/90] phút theo tinh thần Công văn 7991:\n1. Ma trận đề kiểm tra theo 3 mức độ: Nhận biết (40%), Thông hiểu (30%), Vận dụng (30%).\n2. Bảng đặc tả tương ứng.\n3. Đề kiểm tra gồm 4 phần: Trắc nghiệm nhiều lựa chọn, Trắc nghiệm Đúng–Sai, Trả lời ngắn, Tự luận (tổng điểm đúng 10,0 điểm).\n4. Đáp án chi tiết và biểu điểm chấm. Kiểm tra kỹ tính khớp giữa ma trận, đặc tả và số câu.'
  },
  {
    id: 'pr-4',
    name: 'Skill viết Sáng kiến kinh nghiệm (SKKN)',
    category: 'Skill Giáo dục',
    version: 'v2.0',
    isPaid: false,
    desc: 'Lập đề cương chi tiết, cấu trúc giải pháp thực tiễn và kế hoạch thu thập minh chứng.',
    guide: 'Cung cấp bối cảnh thực tế của lớp/trường; không để AI tự bịa số liệu khảo sát.',
    prompt: 'Hãy hỗ trợ tôi lập đề cương chi tiết Sáng kiến kinh nghiệm với đề tài: “[Tên đề tài]” áp dụng tại [Cấp học/Môn học].\nCấu trúc gồm: Đặt vấn đề; Cơ sở lý luận & thực tiễn; 3–4 Giải pháp cụ thể có tính mới, khả thi; Gợi ý mẫu phiếu khảo sát và cách trình bày bảng hiệu quả (để trống ô số liệu để tôi tự điền dữ liệu thực tế); Kết luận và kiến nghị.'
  },
  {
    id: 'pr-5',
    name: 'Skill soạn thảo Văn bản hành chính chuẩn NĐ 30',
    category: 'Skill Hành chính',
    version: 'v1.9',
    isPaid: false,
    desc: 'Soạn thảo Công văn, Kế hoạch, Báo cáo, Tờ trình đúng văn phong công vụ Việt Nam.',
    guide: 'Luôn tự điền và xác minh số hiệu văn bản, căn cứ pháp lý và chữ ký thực tế.',
    prompt: 'Đóng vai chuyên viên văn phòng hành chính Việt Nam. Hãy soạn dự thảo [Công văn / Kế hoạch / Báo cáo / Tờ trình] về việc “[Nội dung chính]”.\nYêu cầu:\n- Văn phong hành chính công vụ chuẩn mực, ngắn gọn, rõ trách nhiệm.\n- Đúng bố cục theo Nghị định 30/2020/NĐ-CP.\n- KHÔNG tự bịa số hiệu văn bản, căn cứ pháp lý hay số liệu; hãy đặt trong ngoặc vuông [ ] để tôi tự điền thông tin chính thức.'
  },
  {
    id: 'pr-6',
    name: 'Skill biên tập Video giáo dục & Storyboard nhất quán',
    category: 'Skill Video',
    version: 'v1.5',
    isPaid: false,
    desc: 'Chia cảnh tự động, khóa ngoại hình nhân vật và tạo prompt ảnh/video từng cảnh.',
    guide: 'Có thể dùng trực tiếp tại mục Công cụ AI -> Tạo video AI & Storyboard.',
    prompt: 'Hãy chia chủ đề “[Chủ đề video]” thành [6] cảnh (mỗi cảnh [6] giây), tỷ lệ [16:9], phong cách [Hoạt hình 3D giáo dục].\nTrước tiên tạo Hồ sơ nhân vật cố định (tuổi, trang phục, màu sắc, bối cảnh). Sau đó, với từng cảnh xuất: Lời thoại tiếng Việt, Prompt hình ảnh chi tiết, Prompt chuyển động camera (Video Prompt), và Gợi ý chuyển cảnh mượt.'
  },
  {
    id: 'pr-7',
    name: 'Skill tạo ảnh Chân dung Doanh nhân / Nhà giáo chuyên nghiệp',
    category: 'Skill Hình ảnh',
    version: 'v1.4',
    isPaid: false,
    desc: 'Câu lệnh tạo ảnh chân dung ánh sáng studio sang trọng, giữ nét tự nhiên.',
    guide: 'Dán vào công cụ tạo ảnh AI kèm ảnh tham chiếu gương mặt.',
    prompt: 'Ultra-sharp editorial studio portrait of a confident Vietnamese educator/executive in smart modern blazer, warm golden-orange subtle rim lighting, clean neutral architectural studio background, soft depth of field, natural skin texture, DSLR 85mm lens, dignified friendly expression, high detail, no text, no watermark.'
  },
  {
    id: 'pr-8',
    name: 'Skill tạo ảnh Nàng thơ Luxury & Ảnh Sinh nhật nghệ thuật',
    category: 'Skill Hình ảnh',
    version: 'v1.3',
    isPaid: false,
    desc: 'Phong cách ánh nắng chiều ấm áp, sang trọng, phù hợp làm ảnh kỷ niệm và thiệp chúc mừng.',
    guide: 'Tùy chỉnh trang phục, hoa và không gian trong dấu ngoặc vuông.',
    prompt: 'Dreamy luxury editorial portrait in warm golden hour sunlight, [áo dài lụa kem / váy dạ hội nhẹ], soft bokeh floral garden background, delicate warm amber and champagne tones, cinematic composition, graceful natural pose, ultra detailed, no text.'
  },
  {
    id: 'pr-9',
    name: 'Prompt tạo Trò chơi HTML & Web App giáo dục',
    category: 'Prompt Lập trình',
    version: 'v2.2',
    isPaid: false,
    desc: 'Tạo mini-game học tập chạy ngoại tuyến 1 file HTML duy nhất với font Times New Roman.',
    guide: 'Dùng với Gemini / Google AI Studio để tạo thêm trò chơi rồi tải lên Trang Quản trị AI MASTER 360.',
    prompt: 'Hãy viết 01 tệp HTML độc lập duy nhất (không dùng thư viện ngoài) tạo trò chơi ôn tập “[Tên trò chơi]” môn [Tên môn].\nYêu cầu bắt buộc:\n- Font Times New Roman toàn bộ, giao diện màu cam–vàng–trắng sang trọng.\n- Cho phép giáo viên nhập câu hỏi, chọn thời gian 5–60 giây, có nút Bắt đầu.\n- Khi hết giờ KHÔNG tự mở đáp án.\n- Có nút bật/tắt âm thanh (Web Audio API) và chế độ Toàn màn hình.'
  },
  {
    id: 'pr-10',
    name: 'Prompt tạo Truyện tranh giáo dục & Sách lật điện tử',
    category: 'Prompt Sáng tạo',
    version: 'v1.6',
    isPaid: false,
    desc: 'Biến bài học lịch sử, kỹ năng sống thành truyện tranh nhiều khung sinh động.',
    guide: 'Phù hợp cho giáo viên mầm non, tiểu học và THCS.',
    prompt: 'Chuyển nội dung bài học “[Tên bài học]” thành kịch bản truyện tranh giáo dục gồm [6] trang cho học sinh [Lớp]. Mỗi trang ghi rõ: Bối cảnh, Lời thoại ngắn gọn dễ hiểu, Mô tả minh họa từng khung tranh giữ nhất quán nhân vật chính.'
  },
  {
    id: 'pr-11',
    name: 'Skill Xử lý Văn bản đến & Tham mưu Hồ sơ phản hồi',
    category: 'Skill Hành chính',
    version: 'v2.0',
    isPaid: false,
    desc: 'Bóc tách đầu việc, thời hạn, đơn vị chủ trì từ văn bản đến và dựng dự thảo Công văn/Kế hoạch triển khai.',
    guide: 'Dán toàn văn văn bản đến (đã che thông tin mật nếu có) vào cuối câu lệnh.',
    prompt: 'Bạn là chuyên viên tham mưu tổng hợp hành chính công vụ Việt Nam. Hãy đọc văn bản đến dưới đây và thực hiện:\n1. Tóm tắt 5 mục: Cơ quan gửi – Trích yếu – Yêu cầu cốt lõi – Thời hạn hoàn thành – Bộ phận cần phối hợp.\n2. Đề xuất phương án tham mưu triển khai.\n3. Soạn dự thảo [Công văn phản hồi / Kế hoạch triển khai] đúng thể thức Nghị định 30/2020/NĐ-CP. Không tự bịa số hiệu, ngày ban hành hay số liệu chưa có trong văn bản nguồn.\n\n[Dán nội dung văn bản đến tại đây]'
  },
  {
    id: 'pr-12',
    name: 'Skill Tổng hợp Báo cáo đa nguồn & Đối chiếu số liệu',
    category: 'Skill Hành chính',
    version: 'v2.0',
    isPaid: false,
    desc: 'Tổng hợp nhiều báo cáo đơn vị thành 1 báo cáo chung có gắn nhãn nguồn kiểm tra, tách rõ khó khăn & kiến nghị.',
    guide: 'Dán lần lượt từng báo cáo kèm tên đơn vị rõ ràng.',
    prompt: 'Hãy tổng hợp các báo cáo nguồn dưới đây thành 01 Báo cáo tổng hợp chung gồm 4 phần: (I) Kết quả nổi bật, (II) Bảng tổng hợp số liệu (ghi rõ [Nguồn: Tên đơn vị] bên cạnh từng chỉ tiêu, không tự suy đoán số thiếu), (III) Khó khăn, vướng mắc theo nhóm vấn đề, (IV) Đề xuất, kiến nghị phân theo thẩm quyền giải quyết.\n\n[Dán các báo cáo đơn vị tại đây]'
  },
  {
    id: 'pr-13',
    name: 'Skill Tích hợp 6 miền Năng lực số vào Kế hoạch bài dạy',
    category: 'Skill Giáo dục',
    version: 'v1.0',
    isPaid: false,
    desc: 'Bổ sung mục tiêu & hoạt động phát triển 6 miền Năng lực số cho học sinh ngay trong giáo án GDPT 2018.',
    guide: 'Nhập cấp học, môn học và tên bài học vào dấu ngoặc vuông.',
    prompt: 'Bạn là chuyên gia Chuyển đổi số Giáo dục. Hãy tích hợp khung 6 miền Năng lực số (1. Khai thác dữ liệu & thông tin; 2. Giao tiếp & hợp tác số; 3. Sáng tạo nội dung số; 4. An toàn số; 5. Giải quyết vấn đề; 6. Ứng dụng AI có trách nhiệm) vào Kế hoạch bài dạy môn [Môn học], lớp [Lớp], bài “[Tên bài học]”.\nXuất rõ: (a) Các biểu hiện năng lực số phù hợp lứa tuổi; (b) 2 hoạt động học tập có ứng dụng công cụ số miễn phí; (c) Tiêu chí đánh giá sản phẩm số của học sinh.'
  },
  {
    id: 'pr-14',
    name: 'Skill Nhận xét Học sinh tự động (Chuẩn TT 27 & TT 22)',
    category: 'Skill Giáo dục',
    version: 'v1.0',
    isPaid: false,
    desc: 'Viết lời nhận xét học bạ, sổ liên lạc nhân văn, phân hóa theo mức độ hoàn thành và phẩm chất.',
    guide: 'Nhập cấp học, môn học/năng lực và số lượng mẫu cần tạo.',
    prompt: 'Hãy viết [15] câu nhận xét học bạ chuẩn Thông tư [27 (Tiểu học) / 22 (THCS–THPT)] cho môn [Tên môn / Công tác chủ nhiệm], lớp [Lớp].\nYêu cầu: Giọng văn sư phạm ấm áp, cụ thể, không sáo rỗng, chia đều cho 3 nhóm (Hoàn thành tốt/Tốt – Hoàn thành/Khá Đạt – Cần cố gắng kèm lời động viên thiết thực).'
  },
  {
    id: 'pr-15',
    name: 'Skill Hồ sơ Chuẩn Nghề nghiệp Giáo viên & Trợ lý Chức danh',
    category: 'Skill Quản lý',
    version: 'v1.0',
    isPaid: false,
    desc: 'Hỗ trợ tự đánh giá Chuẩn nghề nghiệp GV và soạn hồ sơ Hiệu trưởng, Tổ trưởng CM, Đoàn–Đội, Chi bộ.',
    guide: 'Chọn đúng vai trò và tiêu chuẩn cần xây dựng hồ sơ.',
    prompt: 'Đóng vai chuyên gia quản lý giáo dục. Hãy lập khung hồ sơ và danh mục minh chứng thực tế cho vai trò [Giáo viên bộ môn / GV Chủ nhiệm / Tổ trưởng CM / Hiệu trưởng / Tổng phụ trách Đội / Bí thư Chi bộ] về nội dung “[Tên tiêu chuẩn / nhiệm vụ]”. Trình bày rõ: Mục tiêu – Công việc triển khai – Minh chứng lưu hồ sơ – Cách tự đánh giá khách quan.'
  },
  {
    id: 'pr-16',
    name: 'Skill Ngoại ngữ & Dịch Học liệu Đa ngôn ngữ (Anh · Nhật · Hàn · Trung · Pháp)',
    category: 'Skill Ngoại ngữ',
    version: 'v1.0',
    isPaid: false,
    desc: 'Biên soạn bài đọc song ngữ, luyện phát âm/giao tiếp và dịch thuật học liệu giữ đúng thuật ngữ sư phạm.',
    guide: 'Nhập ngôn ngữ đích, trình độ học sinh và chủ đề bài học.',
    prompt: 'Bạn là giảng viên ngôn ngữ [Tiếng Anh / Nhật / Hàn / Trung / Pháp]. Với chủ đề “[Chủ đề]” cho học sinh trình độ [A1/A2/B1/Lớp...], hãy biên soạn:\n1. Đoạn hội thoại hoặc bài đọc ngắn song ngữ kèm bản dịch tự nhiên.\n2. Bảng 12 từ vựng/mẫu câu trọng tâm (Từ – Phiên âm – Nghĩa – Ví dụ).\n3. 5 câu luyện tập giao tiếp & trắc nghiệm kèm đáp án.'
  }
];

export const DEFAULT_COURSES = [
  { id: 'cr-1', title: 'Ứng dụng AI toàn diện trong Giáo dục 4.0', category: 'Giáo dục số', lessonsCount: 8, isPaid: false, duration: '4 giờ', desc: 'Lộ trình làm chủ AI soạn giáo án, đề thi, bài giảng và trò chơi lớp học an toàn, hiệu quả.', lessons: ['Tổng quan hệ sinh thái AI cho giáo viên', 'Kỹ thuật viết Prompt giáo dục chuẩn GDPT 2018', 'Soạn giáo án & phiếu học tập nhanh', 'Thiết kế bộ đề theo Công văn 7991', 'Kiểm chứng nội dung và đạo đức học thuật'] },
  { id: 'cr-2', title: 'Làm chủ ChatGPT & Gemini trong dạy học', category: 'Trợ lý AI', lessonsCount: 6, isPaid: false, duration: '3 giờ', desc: 'So sánh thế mạnh và phối hợp ChatGPT, Gemini để tối ưu thời gian chuẩn bị bài giảng.', lessons: ['Thiết lập ngữ cảnh vai trò giáo viên', 'Phân tích tài liệu PDF và sách giáo khoa', 'Tạo bộ câu hỏi phân hóa năng lực', 'Chuẩn hóa nhận xét học sinh nhân văn'] },
  { id: 'cr-3', title: 'Thực hành Google AI Studio xây dựng công cụ dạy học', category: 'Công nghệ AI', lessonsCount: 6, isPaid: false, duration: '3,5 giờ', desc: 'Tự tạo ứng dụng trợ lý môn học và xuất sang website AI MASTER 360.', lessons: ['Giới thiệu Google AI Studio', 'Tạo System Instruction chuẩn mực', 'Kiểm thử và tối ưu đầu ra tiếng Việt', 'Nhúng đường dẫn công cụ vào Trang Quản trị'] },
  { id: 'cr-4', title: 'Thiết kế PowerPoint & Canva giáo dục đỉnh cao', category: 'Thiết kế', lessonsCount: 8, isPaid: false, duration: '4 giờ', desc: 'Nguyên tắc bố cục, phối màu, chữ lớn rõ nét trên máy chiếu và hiệu ứng tương tác.', lessons: ['Tư duy bố cục slide giáo dục hiện đại', 'Thiết kế mẫu slide chuẩn tỷ lệ 16:9', 'Kết hợp Canva tạo Infographic bài học', 'Xuất bản và trình chiếu không lỗi font'] },
  { id: 'cr-5', title: 'Tạo ảnh AI & Video AI minh họa bài giảng', category: 'Đa phương tiện', lessonsCount: 7, isPaid: true, duration: '4,5 giờ', desc: 'Kỹ thuật giữ nhất quán nhân vật, tạo truyện tranh giáo dục và storyboard video.', lessons: ['Cấu trúc câu lệnh ảnh giáo dục', 'Giữ đồng nhất nhân vật xuyên suốt cảnh', 'Lập Storyboard video bài giảng', 'Ghép giọng đọc và phụ đề tiếng Việt'] },
  { id: 'cr-6', title: 'Tự tạo Trò chơi HTML & Web App giáo dục bằng AI', category: 'Lập trình không cần code', lessonsCount: 7, isPaid: true, duration: '5 giờ', desc: 'Hướng dẫn giáo viên không chuyên CNTT tự tạo game HTML chạy ngoại tuyến trên lớp.', lessons: ['Nguyên lý file HTML độc lập', 'Prompt tạo game chuẩn quy tắc lớp học', 'Thêm âm thanh Web Audio & chế độ toàn màn hình', 'Tải game lên kho quản trị AI MASTER 360'] },
  { id: 'cr-7', title: 'Soạn thảo Văn bản Hành chính chuẩn NĐ 30/2020/NĐ-CP', category: 'Hành chính', lessonsCount: 6, isPaid: false, duration: '3 giờ', desc: 'Nắm vững thể thức, kỹ thuật trình bày 22 loại văn bản và ứng dụng AI rà soát văn phong.', lessons: ['Quy chuẩn lề trang, font chữ, quốc hiệu NĐ 30', 'Phân biệt thể thức Công văn, Quyết định, Báo cáo', 'Thực hành trình soạn thảo 2 cột trên AI MASTER 360', 'Quy trình kiểm tra căn cứ pháp lý và lưu trữ'] },
  { id: 'cr-8', title: 'Chuyển đổi số toàn diện trong Nhà trường', category: 'Quản lý giáo dục', lessonsCount: 6, isPaid: false, duration: '3 giờ', desc: 'Xây dựng kho học liệu số dùng chung, số hóa công tác chủ nhiệm và bảo mật dữ liệu học sinh.', lessons: ['Khung năng lực số cho giáo viên & quản lý', 'Xây dựng kho học liệu chia sẻ nội bộ', 'An toàn thông tin và bảo vệ dữ liệu học sinh', 'Lộ trình triển khai miễn phí, bền vững'] }
];

export const DEFAULT_PRODUCTS = [
  { id: 'sp-1', name: 'Bộ Giáo án & Kế hoạch bài dạy mẫu GDPT 2018 (Đa cấp học)', category: 'Bộ giáo án', price: 290000, salePrice: 149000, desc: 'Bộ khung giáo án Word chuẩn 5512/2345 có thể tùy biến linh hoạt theo từng bộ sách.', preview: 'Gồm 120+ mẫu cấu trúc bài dạy, phiếu học tập và bảng kiểm đánh giá.' },
  { id: 'sp-2', name: 'Bộ Template PowerPoint & Canva Giáo dục tông Cam – Vàng', category: 'Template PowerPoint', price: 250000, salePrice: 129000, desc: '60+ bố cục slide 16:9 sang trọng, font Times New Roman chuẩn tiếng Việt, dễ chỉnh sửa.', preview: 'Bao gồm slide bìa, mục tiêu, sơ đồ tư duy, trò chơi ôn tập và kết thúc.' },
  { id: 'sp-3', name: 'Trọn bộ 25 Trò chơi HTML ngoại tuyến cho lớp học', category: 'Bộ trò chơi', price: 390000, salePrice: 199000, desc: 'Chạy trực tiếp trên mọi trình duyệt không cần Internet, tự thay câu hỏi và danh sách học sinh.', preview: 'Vòng quay, Đua vịt, Rung chuông vàng, Bức tranh bí ẩn, Lật thẻ, Kéo co...' },
  { id: 'sp-4', name: 'Bộ 100+ Prompt & Skill AI chuyên sâu Giáo dục – Hành chính', category: 'Bộ Prompt & Skill', price: 199000, salePrice: 99000, desc: 'Kho câu lệnh đã kiểm chứng thực tế giúp tiết kiệm 70% thời gian soạn bài và soạn văn bản.', preview: 'Phân nhóm rõ ràng kèm hướng dẫn sử dụng chi tiết cho người mới.' },
  { id: 'sp-5', name: 'Bộ Mẫu Văn bản Hành chính & Sổ Chủ nhiệm chuyên nghiệp', category: 'Bộ học liệu', price: 240000, salePrice: 119000, desc: 'Chuẩn thể thức NĐ 30/2020/NĐ-CP và mẫu theo dõi lớp chủ nhiệm xuất Excel.', preview: 'Tối ưu cho Ban Giám hiệu, văn thư và giáo viên chủ nhiệm.' },
  { id: 'sp-6', name: 'Gói Website Mẫu & Web App Giáo dục AI MASTER 360 (Bản triển khai)', category: 'Website mẫu', price: 0, salePrice: 0, desc: 'Liên hệ cấu hình triển khai riêng theo tên miền và thương hiệu trường học/cá nhân.', preview: 'Hỗ trợ hướng dẫn gắn Firebase/Supabase, Google Drive và tên miền riêng.' }
];

// Không đặt thông báo mẫu tĩnh để nút chuông luôn phản ánh 100% dữ liệu thực tế
export const DEFAULT_ANNOUNCEMENTS = [];

export const FEATURED_ECOSYSTEM_TOOLS = [
  { id: 'ft-lesson', name: 'Trợ lý Soạn Giáo án AI', category: 'Giáo dục số', icon: '📘', color: '#FFEDD5', tags: ['#Giáo án 5512/2345', '#Mầm non', '#STEM/STEAM'], desc: 'Soạn giáo án Mầm non, Tiểu học, THCS, THPT, STEM và giáo án 2 cột, xuất Word ngay.', badges: ['Miễn phí', 'Nổi bật'], mode: 'browser', route: '#giao-duc-so?tab=assistant' },
  { id: 'ft-digital-comp', name: 'Tích hợp 6 miền Năng lực số vào Giáo án', category: 'Giáo dục số', icon: '💻', color: '#E0F2FE', tags: ['#Năng lực số', '#Giáo án 5512/2345'], desc: 'Lồng ghép 6 miền Năng lực số & khung ứng dụng AI an toàn trực tiếp vào Kế hoạch bài dạy GDPT 2018.', badges: ['Miễn phí', 'Mới'], mode: 'browser', route: '#giao-duc-so?tab=assistant&tool=ga-nang-luc-so' },
  { id: 'ft-student-eval', name: 'Nhận xét Học sinh tự động (TT 27 / TT 22)', category: 'Giáo dục số', icon: '💬', color: '#E0E7FF', tags: ['#Nhận xét HS', '#GV Chủ nhiệm'], desc: 'Soạn lời nhận xét học bạ & sổ liên lạc nhân văn, phân hóa theo mức độ hoàn thành chuẩn Thông tư 27 & 22.', badges: ['Miễn phí', 'Mới'], mode: 'browser', route: '#giao-duc-so?tab=assistant&tool=nhan-xet-hs' },
  { id: 'ft-exam', name: 'Tạo Đề thi CV 7991 & Đảo đề', category: 'Giáo dục số', icon: '📝', color: '#DBEAFE', tags: ['#Đề thi 7991', '#Giáo án 5512/2345'], desc: 'Lập ma trận, bảng đặc tả, kiểm tra tổng điểm 10, đảo câu hỏi & đáp án chuẩn xác.', badges: ['Miễn phí', 'Mới'], mode: 'browser', route: '#giao-duc-so?tab=exam' },
  { id: 'ft-teacher-std', name: 'Hồ sơ Chuẩn Nghề nghiệp GV & SKKN', category: 'Giáo dục số', icon: '📂', color: '#FEF3C7', tags: ['#Hồ sơ GV', '#Viết SKKN'], desc: 'Xây dựng đề cương SKKN thực tiễn và bảng minh chứng 15 tiêu chí Chuẩn nghề nghiệp giáo viên.', badges: ['Miễn phí', 'Mới'], mode: 'browser', route: '#giao-duc-so?tab=assistant&tool=hs-chuan-nghe-nghiep' },
  { id: 'ft-nd30', name: 'Soạn Văn bản chuẩn NĐ 30 (2 cột A4)', category: 'Hành chính – Văn phòng', icon: '🏛️', color: '#FEF3C7', tags: ['#Công văn', '#Tờ trình', '#Quyết định', '#Tra cứu NĐ 30'], desc: '22 loại văn bản hành chính xem trước khổ A4 thời gian thực, xuất Word & In chuẩn.', badges: ['Miễn phí', 'Nổi bật'], mode: 'browser', route: '#hanh-chinh?tab=editor' },
  { id: 'ft-policy-lookup', name: 'Tra cứu Quy định & Công văn Giáo dục', category: 'Hành chính – Văn phòng', icon: '⚖️', color: '#FFEDD5', tags: ['#Tra cứu NĐ 30', '#Giáo án 5512/2345'], desc: 'Tra cứu nhanh CV 5512, CV 2345, CV 7991, TT 27/22, NĐ 30 và cổng văn bản chính thức Bộ GD&ĐT / vbpl.vn.', badges: ['Miễn phí', 'Mới'], mode: 'browser', route: '#hanh-chinh?tab=legal' },
  { id: 'ft-games', name: 'Thư viện 40 Trò chơi Giáo dục', category: 'Trò chơi giáo dục', icon: '🎡', color: '#DCFCE7', tags: ['#Vòng quay', '#Ôn tập lớp', '#HTML ngoại tuyến'], desc: 'Vòng quay, Đua vịt, Rung chuông vàng, Bức tranh bí ẩn... Tải file HTML chơi ngoại tuyến.', badges: ['Miễn phí', 'Nổi bật'], mode: 'browser', route: '#tro-choi' },
  { id: 'ft-classroom', name: '21+ Tiện ích Lớp học mở là dùng', category: 'Tiện ích lớp học', icon: '⏱️', color: '#FCE7F3', tags: ['#Quản lý lớp', '#Vòng quay'], desc: 'Đồng hồ đếm ngược, chia nhóm, bảng viết, đèn giao thông, mã QR, phiếu khen thưởng.', badges: ['Miễn phí'], mode: 'browser', route: '#tien-ich-lop-hoc' },
  { id: 'ft-lang-hub', name: 'Góc Ngoại ngữ & Dịch Học liệu Đa ngôn ngữ', category: 'Công cụ AI', icon: '🌍', color: '#DCFCE7', tags: ['#Ngoại ngữ & Dịch', '#Soạn bài AI', '#Prompt mẫu'], desc: 'Biên soạn hội thoại song ngữ, từ vựng, bài đọc và dịch học liệu (Anh · Nhật · Hàn · Trung · Pháp).', badges: ['Miễn phí', 'Mới'], mode: 'manual-ai', route: '#cong-cu-ai' },
  { id: 'ft-video', name: 'Studio Kịch bản & Storyboard Video AI', category: 'Công cụ AI', icon: '🎬', color: '#F3E8FF', tags: ['#Tạo ảnh & Video', '#Soạn bài AI'], desc: 'Chia cảnh tự động, đồng nhất nhân vật, tạo prompt ảnh/video và mở Google Flow/Veo.', badges: ['Mới', 'Nâng cao'], mode: 'manual-ai', route: '#cong-cu-ai?tab=video' },
  { id: 'ft-meeting', name: 'Thư ký Cuộc họp & Biên bản A4', category: 'Hành chính – Văn phòng', icon: '🎙️', color: '#E0F2FE', tags: ['#Biên bản', '#Thư ký họp'], desc: 'Ghi chú nội dung, giao việc có hạn chót, hỗ trợ giọng nói trình duyệt và xuất Biên bản.', badges: ['Miễn phí'], mode: 'browser', route: '#hanh-chinh?tab=meeting' },
  { id: 'ft-office-pro', name: 'Trợ lý Văn phòng AI (10 công cụ nội bộ)', category: 'Trợ lý Văn phòng AI', icon: '🎯', color: '#FEF3C7', tags: ['#Tham mưu VB', '#Tổng hợp Excel', '#Báo cáo'], desc: 'Tham mưu văn bản 7 bước, chấm điểm & hoàn thiện (/100), gộp bảng Excel/CSV, PDF/Scan sang Word, kho mẫu & hồ sơ pháp lý.', badges: ['Miễn phí', 'Nổi bật'], mode: 'browser', route: '#tro-ly-van-phong-ai' },
  { id: 'ft-school-admin', name: 'Quản trị Nhà trường theo Chức danh (BGH · CM · Đoàn · Chi bộ)', category: 'Quản trị nhà trường', icon: '🏫', color: '#DCFCE7', tags: ['#Hiệu trưởng', '#Phó HT', '#Tổ trưởng CM', '#Đoàn – Đội', '#Thư viện – TB', '#Kiểm định', '#Chi bộ'], desc: 'Lịch công tác tuần, phân công nhiệm vụ tổ chuyên môn, sổ công văn đi–đến, hồ sơ kiểm định, dự giờ & thi đua.', badges: ['Miễn phí', 'Nổi bật'], mode: 'browser', route: '#quan-tri-nha-truong' },
  { id: 'ft-homeroom', name: 'Sổ Giáo viên Chủ nhiệm & Sơ đồ lớp', category: 'Giáo dục số', icon: '🏫', color: '#CCFBF1', tags: ['#GV Chủ nhiệm', '#Nhận xét HS'], desc: 'Quản lý học sinh bảo mật cục bộ, điểm danh, thi đua, sơ đồ chỗ ngồi và xuất Excel.', badges: ['Miễn phí', 'Mới'], mode: 'browser', route: '#giao-duc-so?tab=homeroom' }
];
