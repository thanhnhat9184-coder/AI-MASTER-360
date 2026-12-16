/**
 * AI MASTER 360 - Dynamic Taxonomy for KHO HỌC LIỆU SỐ
 * Supports Admin No-Code CRUD for Levels, Grades/Age Groups, Subjects/Domains, and Topics.
 */

export const DEFAULT_RESOURCE_TAXONOMY = {
  levels: [
    {
      id: 'mam-non',
      name: 'Mầm non',
      fullTitle: 'KHO HỌC LIỆU MẦM NON',
      shortDesc: 'Phân loại theo 4 nhóm độ tuổi (Nhà trẻ – 3–4 – 4–5 – 5–6 tuổi) và 18 lĩnh vực, hoạt động giáo dục mầm non.',
      image: './assets/images/level-mam-non.jpg',
      gradeLabel: 'Độ tuổi',
      subjectLabel: 'Lĩnh vực / Hoạt động',
      grades: [
        'Nhà trẻ',
        'Mẫu giáo 3–4 tuổi',
        'Mẫu giáo 4–5 tuổi',
        'Mẫu giáo 5–6 tuổi'
      ],
      subjects: [
        'Phát triển thể chất',
        'Phát triển nhận thức',
        'Phát triển ngôn ngữ',
        'Phát triển tình cảm và kỹ năng xã hội',
        'Phát triển thẩm mỹ',
        'Khám phá khoa học',
        'Khám phá xã hội',
        'Làm quen với toán',
        'Làm quen chữ cái',
        'Văn học',
        'Âm nhạc',
        'Tạo hình',
        'Kỹ năng sống',
        'Hoạt động trải nghiệm',
        'Hoạt động vệ sinh',
        'STEM/STEAM',
        'Trò chơi giáo dục',
        'Các chủ đề giáo dục mầm non'
      ]
    },
    {
      id: 'tieu-hoc',
      name: 'Tiểu học',
      fullTitle: 'KHO HỌC LIỆU TIỂU HỌC',
      shortDesc: '5 thư mục độc lập từ Lớp 1 đến Lớp 5, phân loại chi tiết 16 môn học, bộ sách giáo khoa, học kỳ và tuần học.',
      image: './assets/images/level-tieu-hoc.jpg',
      gradeLabel: 'Lớp học',
      subjectLabel: 'Môn học',
      grades: ['Lớp 1', 'Lớp 2', 'Lớp 3', 'Lớp 4', 'Lớp 5'],
      subjects: [
        'Toán',
        'Tiếng Việt',
        'Tiếng Anh',
        'Đạo đức',
        'Tự nhiên và Xã hội',
        'Khoa học',
        'Lịch sử và Địa lí',
        'Tin học',
        'Công nghệ',
        'Âm nhạc',
        'Mĩ thuật',
        'Giáo dục thể chất',
        'Hoạt động trải nghiệm',
        'Giáo dục địa phương',
        'Học liệu tăng cường',
        'Học liệu giáo dục hòa nhập'
      ]
    },
    {
      id: 'thcs',
      name: 'THCS',
      fullTitle: 'KHO HỌC LIỆU TRUNG HỌC CƠ SỞ',
      shortDesc: '4 thư mục độc lập (Lớp 6 – Lớp 7 – Lớp 8 – Lớp 9) với 15 môn học, STEM/STEAM và học liệu ôn tập – bồi dưỡng.',
      image: './assets/images/level-thcs.jpg',
      gradeLabel: 'Lớp học',
      subjectLabel: 'Môn học',
      grades: ['Lớp 6', 'Lớp 7', 'Lớp 8', 'Lớp 9'],
      subjects: [
        'Toán',
        'Ngữ văn',
        'Tiếng Anh',
        'Khoa học tự nhiên',
        'Lịch sử và Địa lí',
        'Giáo dục công dân',
        'Tin học',
        'Công nghệ',
        'Âm nhạc',
        'Mĩ thuật',
        'Giáo dục thể chất',
        'Hoạt động trải nghiệm, hướng nghiệp',
        'Nội dung giáo dục địa phương',
        'STEM/STEAM',
        'Học liệu ôn tập và bồi dưỡng'
      ]
    },
    {
      id: 'thpt',
      name: 'THPT',
      fullTitle: 'KHO HỌC LIỆU TRUNG HỌC PHỔ THÔNG',
      shortDesc: '3 thư mục độc lập (Lớp 10 – Lớp 11 – Lớp 12), đầy đủ 20 môn học, ôn thi tốt nghiệp THPT và bồi dưỡng HSG.',
      image: './assets/images/level-thpt.jpg',
      gradeLabel: 'Lớp học',
      subjectLabel: 'Môn học',
      grades: ['Lớp 10', 'Lớp 11', 'Lớp 12'],
      subjects: [
        'Toán',
        'Ngữ văn',
        'Tiếng Anh',
        'Vật lí',
        'Hóa học',
        'Sinh học',
        'Lịch sử',
        'Địa lí',
        'Giáo dục kinh tế và pháp luật',
        'Tin học',
        'Công nghệ',
        'Âm nhạc',
        'Mĩ thuật',
        'Giáo dục thể chất',
        'Giáo dục quốc phòng và an ninh',
        'Hoạt động trải nghiệm, hướng nghiệp',
        'Nội dung giáo dục địa phương',
        'STEM/STEAM',
        'Ôn thi tốt nghiệp THPT',
        'Bồi dưỡng học sinh giỏi'
      ]
    }
  ],
  topics: [
    'Chủ đề Trường mầm non & Bản thân',
    'Chủ đề Gia đình & Thế giới động vật',
    'Chủ đề Thực vật & Giao thông',
    'Chủ đề Nước – Hiện tượng tự nhiên',
    'Giảng dạy theo Chương trình GDPT 2018',
    'Kiểm tra đánh giá theo Công văn 7991',
    'Chuyên đề STEM / STEAM thực hành',
    'Ứng dụng AI & Chuyển đổi số giáo dục',
    'Ôn tập giữa kỳ – cuối kỳ',
    'Ôn thi tuyển sinh & Tốt nghiệp THPT',
    'Bồi dưỡng Học sinh giỏi',
    'Hoạt động trải nghiệm & Kỹ năng sống'
  ]
};

export const RESOURCE_TYPES = [
  'Giáo án Word',
  'Giáo án điện tử',
  'Kế hoạch bài dạy',
  'Kế hoạch giáo dục',
  'Bài giảng PowerPoint',
  'Slide tương tác',
  'Đề kiểm tra',
  'Ma trận đề',
  'Bảng đặc tả',
  'Đáp án và hướng dẫn chấm',
  'Phiếu học tập',
  'Bài tập thực hành',
  'Ngân hàng câu hỏi',
  'Trò chơi HTML',
  'Trò chơi PowerPoint',
  'Video bài giảng',
  'Video hoạt hình',
  'Hình ảnh minh họa',
  'File âm thanh',
  'Sơ đồ tư duy',
  'Infographic',
  'Sách điện tử',
  'Truyện tranh giáo dục',
  'Sáng kiến kinh nghiệm',
  'Hồ sơ giáo viên',
  'Học liệu STEM/STEAM',
  'Prompt và Skill AI giáo dục',
  'Học liệu khác'
];

export const BOOK_SERIES_OPTIONS = [
  'Kết nối tri thức với cuộc sống',
  'Chân trời sáng tạo',
  'Cánh Diều',
  'Chương trình GDMN',
  'Dùng chung'
];

export const SEMESTER_OPTIONS = [
  'Cả năm',
  'Học kỳ I',
  'Học kỳ II',
  'Ôn tập hè'
];

export const WEEK_OPTIONS = [
  'Tất cả tuần',
  ...Array.from({ length: 35 }, (_, i) => `Tuần ${i + 1}`)
];

export const ALLOWED_RESOURCE_EXTENSIONS = [
  'doc', 'docx',
  'ppt', 'pptx',
  'xls', 'xlsx',
  'pdf',
  'html', 'htm',
  'zip',
  'txt', 'csv', 'json',
  'png', 'jpg', 'jpeg', 'webp',
  'mp3', 'wav',
  'mp4', 'webm'
];

export const EXTERNAL_LINK_PLATFORMS = [
  { id: 'google-drive', label: 'Google Drive', hint: 'Mở Chia sẻ → chọn "Bất kỳ ai có đường liên kết đều có thể xem"' },
  { id: 'google-docs', label: 'Google Docs', hint: 'Bật quyền "Người xem" để giáo viên xem trước trực tiếp & tải bản Word' },
  { id: 'google-slides', label: 'Google Slides', hint: 'Bật quyền "Người xem" hoặc Xuất bản lên web để trình chiếu trực tiếp' },
  { id: 'google-sheets', label: 'Google Sheets', hint: 'Bật quyền "Người xem" để xem bảng tính & tạo bản sao' },
  { id: 'canva', label: 'Canva', hint: 'Dùng "Liên kết chỉ xem" hoặc "Liên kết mẫu" (Template link)' },
  { id: 'youtube', label: 'YouTube', hint: 'Đặt chế độ Công khai (Public) hoặc Không công khai (Unlisted)' },
  { id: 'tiktok', label: 'TikTok', hint: 'Dán link video TikTok đầy đủ (tiktok.com/@ten/video/...) để phát trực tiếp hoặc link vt.tiktok.com' },
  { id: 'facebook', label: 'Facebook Video / Reels', hint: 'Đặt bài đăng Video / Reels ở chế độ Công khai (Public) để mọi người xem được' },
  { id: 'website', label: 'Website', hint: 'Đường dẫn https:// hợp lệ, mở công khai không yêu cầu đăng nhập nội bộ' },
  { id: 'html-game', label: 'Trò chơi HTML trực tuyến', hint: 'Link trò chơi HTML, Wordwall, Quizizz, Kahoot, Blooket...' },
  { id: 'ai-studio', label: 'Google AI Studio', hint: 'Link ứng dụng / Prompt / Gemini Gem chia sẻ công khai' },
  { id: 'other', label: 'Nguồn học liệu hợp lệ khác', hint: 'Đảm bảo nguồn học liệu tôn trọng bản quyền & không chứa dữ liệu nhạy cảm' }
];

export function normalizeLevelName(raw) {
  const s = String(raw || '').trim().toLowerCase();
  if (s.includes('mầm non') || s === 'mam-non') return 'Mầm non';
  if (s.includes('tiểu học') || s === 'tieu-hoc') return 'Tiểu học';
  if (s.includes('thcs') || s.includes('trung học cơ sở')) return 'THCS';
  if (s.includes('thpt') || s.includes('trung học phổ thông')) return 'THPT';
  return raw || 'THCS';
}

export function getLevelMeta(taxonomy, levelNameOrId) {
  const list = taxonomy?.levels || DEFAULT_RESOURCE_TAXONOMY.levels;
  const target = String(levelNameOrId || '').trim().toLowerCase();
  return list.find((l) => l.id.toLowerCase() === target || l.name.toLowerCase() === target) || list[0];
}
