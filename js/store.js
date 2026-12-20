/**
 * AI MASTER 360 - Persistent Client Store
 * Stores non-sensitive preferences, CMS customizations, favorites, history, analytics,
 * classroom data, and custom tools in localStorage with full JSON Backup/Restore & Wipe.
 *
 * SECURITY NOTE:
 * - No hardcoded public admin passwords.
 * - No API keys embedded in client source code.
 * - Production multi-user RBAC & payment verification must be enforced on a backend server.
 */

import {
  DEFAULT_RESOURCES,
  DEFAULT_PROMPTS,
  DEFAULT_COURSES,
  DEFAULT_PRODUCTS,
  DEFAULT_ANNOUNCEMENTS
} from './data/catalog.js';
import { DEFAULT_RESOURCE_TAXONOMY } from './data/resourceTaxonomy.js';

const STORAGE_KEY = 'edu_ai_pro_state_v1';

export const DEFAULT_MENU_ITEMS = [
  {
    id: 'education',
    label: 'Giáo dục số',
    route: '#giao-duc-so',
    order: 1,
    visible: true,
    columns: [
      {
        title: 'Giảng dạy & Kiểm tra',
        items: [
          { label: 'Trợ lý giáo viên AI (15 công cụ)', route: '#giao-duc-so?tab=assistant' },
          { label: 'Tạo đề thi, Ma trận & CV 7991', route: '#giao-duc-so?tab=exam' },
          { label: 'Thiết kế bài giảng điện tử', route: '#giao-duc-so?tab=slides' },
          { label: 'Góc Mầm non (3–6 tuổi)', route: '#giao-duc-so?tab=preschool' }
        ]
      },
      {
        title: 'Lớp học & Tương tác',
        items: [
          { label: 'KHO HỌC LIỆU SỐ (Mầm non → THPT)', route: '#kho-hoc-lieu' },
          { label: 'Giáo viên chủ nhiệm & Sơ đồ lớp', route: '#giao-duc-so?tab=homeroom' },
          { label: 'Thư viện 40 Trò chơi giáo dục', route: '#tro-choi' },
          { label: '21+ Tiện ích lớp học mở là dùng', route: '#tien-ich-lop-hoc' }
        ]
      }
    ]
  },
  {
    id: 'admin-office',
    label: 'Hành chính',
    route: '#hanh-chinh',
    order: 2,
    visible: true,
    columns: [
      {
        title: 'Văn bản chuẩn NĐ 30/2020',
        items: [
          { label: 'Trình soạn thảo A4 hai cột (22 loại)', route: '#hanh-chinh?tab=editor' },
          { label: '22 Trợ lý hành chính chuyên sâu', route: '#hanh-chinh?tab=assistants' },
          { label: 'Xử lý Văn bản đến & Tổng hợp BC', route: '#hanh-chinh?tab=workflow' }
        ]
      },
      {
        title: 'Cuộc họp & Pháp lý',
        items: [
          { label: 'Thư ký cuộc họp & Biên bản A4', route: '#hanh-chinh?tab=meeting' },
          { label: 'Kho văn bản pháp luật chính thức', route: '#hanh-chinh?tab=legal' }
        ]
      }
    ]
  },
  {
    id: 'office-ai',
    label: 'Trợ lý Văn phòng AI',
    route: '#tro-ly-van-phong-ai',
    order: 3,
    visible: true,
    columns: [
      {
        title: 'Soạn thảo · Rà soát · Chuyển đổi',
        items: [
          { label: 'Tổng quan 10 Công cụ Văn phòng AI', route: '#tro-ly-van-phong-ai?sec=overview' },
          { label: '1. Tham mưu văn bản (7 bước)', route: '#tro-ly-van-phong-ai?sec=advisory' },
          { label: '2. Đánh giá & Hoàn thiện văn bản (/100)', route: '#tro-ly-van-phong-ai?sec=scorer' },
          { label: '3. Xử lý Văn bản đến → Hồ sơ phản hồi', route: '#tro-ly-van-phong-ai?sec=incoming' },
          { label: '4. Tổng hợp Bảng số liệu (CSV/Excel)', route: '#tro-ly-van-phong-ai?sec=table-merge' },
          { label: '5. Chuyển PDF / Scan / Ảnh sang Word', route: '#tro-ly-van-phong-ai?sec=pdf-word' }
        ]
      },
      {
        title: 'Kho mẫu · Báo cáo · Pháp lý · Cuộc họp',
        items: [
          { label: '6. Kho Mẫu văn bản (Đơn vị & Hệ thống)', route: '#tro-ly-van-phong-ai?sec=templates' },
          { label: '7. Tổng hợp Báo cáo đa đơn vị', route: '#tro-ly-van-phong-ai?sec=aggregator' },
          { label: '8. Trợ lý Excel chỉ tiêu theo công văn', route: '#tro-ly-van-phong-ai?sec=excel' },
          { label: '9. Hồ sơ Pháp lý Dân sự & Tố tụng', route: '#tro-ly-van-phong-ai?sec=legal-case' },
          { label: '10. Trợ lý Cuộc họp (Mốc giờ & Biên bản)', route: '#tro-ly-van-phong-ai?sec=meeting-ai' },
          { label: 'Hướng dẫn vận hành 5 bước', route: '#tro-ly-van-phong-ai?sec=guide5' }
        ]
      }
    ]
  },
  {
    id: 'school-admin',
    label: 'Quản trị nhà trường',
    route: '#quan-tri-nha-truong',
    order: 4,
    visible: true,
    columns: [
      {
        title: 'Điều hành Ban Giám hiệu',
        items: [
          { label: 'Kế hoạch & Lịch công tác tuần', route: '#quan-tri-nha-truong?sec=schedule' },
          { label: 'Phân công nhiệm vụ Tổ chuyên môn', route: '#quan-tri-nha-truong?sec=tasks' },
          { label: 'Sổ Văn thư Công văn đi – đến', route: '#quan-tri-nha-truong?sec=dispatch' }
        ]
      },
      {
        title: 'Chuyên môn · Nhân sự · CSVC',
        items: [
          { label: 'Kiểm định chất lượng & Minh chứng', route: '#quan-tri-nha-truong?sec=quality' },
          { label: 'Quản lý Chuyên môn & Dự giờ', route: '#quan-tri-nha-truong?sec=observation' },
          { label: 'Quản lý Nhân sự (CBGVNV)', route: '#quan-tri-nha-truong?sec=staff' },
          { label: 'Thi đua, Khen thưởng', route: '#quan-tri-nha-truong?sec=awards' },
          { label: 'Quản lý Cơ sở vật chất', route: '#quan-tri-nha-truong?sec=facilities' }
        ]
      }
    ]
  },
  {
    id: 'ai-tools',
    label: 'Công cụ AI',
    route: '#cong-cu-ai',
    order: 5,
    visible: true,
    children: [
      { label: 'Tạo hình ảnh AI (25 phong cách)', route: '#cong-cu-ai?tab=image' },
      { label: 'Tạo Video AI & Storyboard nhất quán', route: '#cong-cu-ai?tab=video' },
      { label: 'Công cụ âm thanh trình duyệt (WAV/TTS)', route: '#cong-cu-ai?tab=audio' },
      { label: 'Chuyển đổi Tài liệu & Tối ưu Ảnh', route: '#cong-cu-ai?tab=convert' }
    ]
  },
  {
    id: 'resources-hub',
    label: 'Kho tài nguyên',
    route: '#kho-hoc-lieu',
    order: 6,
    visible: true,
    alignRight: true,
    columns: [
      {
        title: 'Học liệu & Prompt',
        items: [
          { label: 'Kho học liệu đa cấp học', route: '#kho-hoc-lieu' },
          { label: 'Kho Prompt & Skill AI chuyên nghiệp', route: '#kho-prompt-skill' },
          { label: 'Khóa học & Video hướng dẫn', route: '#khoa-hoc' }
        ]
      },
      {
        title: 'Hỗ trợ & Quản trị',
        items: [
          { label: 'Hướng dẫn sử dụng & Chính sách', route: '#huong-dan' },
          { label: 'Tài khoản, Yêu thích & Bảo mật', route: '#tai-khoan' },
          { label: 'Trang Quản trị Website (CMS)', route: '#quan-tri' }
        ]
      }
    ]
  },
  {
    id: 'shop',
    label: 'Cửa hàng',
    route: '#cua-hang',
    order: 7,
    visible: true
  }
];

const DEFAULT_STATE = {
  theme: 'light',
  noPaidApiMode: true,
  siteConfig: {
    brandName: 'AI MASTER 360',
    slogan: 'Kết nối tri thức – Lan tỏa sáng tạo – Kiến tạo tương lai số.',
    heroTitle: 'CỔNG HỆ SINH THÁI GIÁO DỤC – HÀNH CHÍNH – AI',
    heroMessage: 'Website Bìa tập trung toàn bộ Link Học liệu, Mã QR, Video & Công cụ AI do AI MASTER 360 tuyển chọn và cập nhật mỗi ngày.',
    portalCoverMode: true,
    logoUrl: './assets/images/logo.nhat.jpg',
    heroBannerUrl: './assets/images/hero-ecosystem.jpg?v=2',
    primaryColor: '#EA580C',
    accentColor: '#F59E0B',
    // Configurable contact info
    contacts: {
      facebook: 'https://www.facebook.com/share/1DyKBuZSNZ/',
      zalo: 'Thanh Nhất (Quét mã QR Zalo)',
      zaloQrUrl: './assets/images/zalo-qr.jpg',
      tiktok: '',
      youtube: '',
      email: '',
      hotline: ''
    },
    paymentConfig: {
      enabled: true,
      bankName: 'Ngân hàng TMCP Đầu tư và Phát triển Việt Nam (BIDV)',
      bankCode: 'BIDV',
      accountNumber: '3450248876',
      accountHolder: 'LUC THI NHAT',
      qrImageUrl: './assets/images/bidv-vietqr.jpg',
      webhookUrl: '',
      webhookActive: false,
      note: 'Quét mã VietQR BIDV (LUC THI NHAT – 3450248876) và ghi đúng mã đơn chuyển khoản để đối soát kích hoạt nhanh.'
    },
    apiConfig: {
      aiMode: 'offline', // 'offline' | 'proxy' | 'byok'
      endpointProxyUrl: '',
      model: 'gemini-2.5-flash',
      lastAiVerifiedAt: '',
      providerNote: 'Chế độ mặc định: KHÔNG gọi API trả phí. Để kết nối AI (Gemini/OpenAI/Veo), cấu hình Cloudflare Worker Proxy lưu API Key ở biến môi trường máy chủ hoặc cho phép giáo viên tự dùng Key cá nhân (BYOK) trong sessionStorage.'
    },
    cloudDbConfig: {
      mode: 'supabase', // 'localStorage' | 'supabase'
      supabaseUrl: 'https://nkondnvsrnmfohirblov.supabase.co',
      supabaseAnonKey: 'sb_publishable_WQyJcKxQYCQyZSYvHJh-zw_SjLoSdgQ',
      lastSyncAt: ''
    },
    guestTrialConfig: {
      enabled: true,
      badgeText: 'Cho xem & Dùng thử miễn phí – Không cần đăng nhập',
      headline: 'Trải nghiệm trực tiếp AI MASTER 360 trong 30 giây',
      subtitle: 'Khách truy cập được xem trước 100% mẫu thực tế và dùng thử ngay trò chơi lớp học, soạn giáo án GDPT 2018, công văn A4 xuất DOCX mà không bắt buộc đăng ký.'
    },
    notifyConfig: {
      notifyOnVisit: true,
      notifyOnPayment: true,
      soundEnabled: true,
      browserPushEnabled: false,
      workerNotifyUrl: ''
    },
    resourceHubConfig: {
      allowMemberSubmissions: true,
      requireAdminApproval: true,
      storageBucketName: 'learning-resources'
    },
    membershipConfig: {
      enabled: true,
      trialLimit: 5,
      yearlyPrice: 299000,
      yearlyOriginalPrice: 499000,
      yearlyDays: 365,
      lifetimePrice: 699000,
      lifetimeOriginalPrice: 1290000,
      affiliateEnabled: true,
      defaultCommissionRate: 25,
      yearlyBenefits: [
        'Mở khóa không giới hạn 42 Trò chơi & 22 Tiện ích lớp học trong 1 năm',
        'Không giới hạn Soạn thảo A4 NĐ 30 xuất DOCX & 10 Công cụ Văn phòng AI',
        'Đầy đủ 15 Trợ lý Giáo viên, Đề thi CV 7991 & Quản trị Nhà trường',
        'Đồng bộ Yêu thích & Dữ liệu PC ↔ Điện thoại (khi đăng nhập)'
      ],
      lifetimeBenefits: [
        'Thanh toán 1 lần duy nhất – Sử dụng VĨNH VIỄN không lo gia hạn',
        'Mở khóa toàn bộ 100% công cụ hiện tại + mọi Web App cập nhật tương lai',
        'Ưu tiên kho học liệu, bộ trò chơi HTML ngoại tuyến & Prompt chuyên sâu',
        'Hỗ trợ cài đặt & hướng dẫn trực tiếp qua Zalo Thanh Nhất / Facebook'
      ]
    }
  },
  adminSecurity: {
    lockHashSha256: '', // Set by owner locally via Web Crypto SHA-256 — NEVER hardcoded
    sessionUnlocked: true
  },
  menuItems: DEFAULT_MENU_ITEMS,
  user: {
    signedIn: false,
    name: 'Khách truy cập',
    email: '',
    role: 'guest', // guest | free | ctv | pro | admin
    planType: 'trial', // 'trial' | 'yearly' | 'lifetime'
    planExpiresAt: '', // ISO timestamp for yearly plan; empty for lifetime/trial
    referralCode: '', // Own CTV invite code if granted by Admin
    referredBy: '', // Invite code used when joining
    avatarInitial: 'K'
  },
  activeReferralCode: '',
  affiliateCommissions: [],
  adminAlerts: [],
  trialUsage: {
    count: 0,
    usedTools: []
  },
  favorites: [],
  history: [],
  cart: [],
  courseProgress: {},
  customTools: [],
  toolOpenCounts: {},
  toolRequests: [],
  resourceTaxonomy: DEFAULT_RESOURCE_TAXONOMY,
  resources: DEFAULT_RESOURCES,
  prompts: DEFAULT_PROMPTS,
  courses: DEFAULT_COURSES,
  products: DEFAULT_PRODUCTS,
  announcements: DEFAULT_ANNOUNCEMENTS,
  articles: [
    { id: 'art-1', title: 'Hướng dẫn ứng dụng AI soạn giáo án chuẩn GDPT 2018 an toàn, hiệu quả', category: 'Giáo dục số', status: 'published', date: '03/12/2026', summary: 'Quy trình 4 bước kết hợp khung sư phạm chuẩn và câu lệnh tối ưu cho giáo viên phổ thông.', content: 'Nội dung bài viết hướng dẫn chi tiết cho giáo viên Việt Nam...' },
    { id: 'art-2', title: '5 điểm cần kiểm tra khi ban hành văn bản theo Nghị định 30/2020/NĐ-CP', category: 'Hành chính', status: 'published', date: '02/12/2026', summary: 'Rà soát lề trang, Quốc hiệu, trích yếu Công văn và dấu kết thúc trước khi trình ký.', content: 'Chi tiết kỹ thuật trình bày văn bản hành chính...' }
  ],
  mediaLibrary: [
    { id: 'med-1', name: 'logo.nhat.jpg', type: 'image', url: './assets/images/logo.nhat.jpg', size: 'Ảnh đại diện chuẩn', uploadedAt: '03/12/2026' },
    { id: 'med-2', name: 'hero-ecosystem.jpg', type: 'image', url: './assets/images/hero-ecosystem.jpg', size: 'Banner Trang chủ', uploadedAt: '02/12/2026' }
  ],
  members: [
    { id: 'mem-1', name: 'Chủ sở hữu hệ thống (Thanh Nhất)', email: 'admin@aimaster360.local', role: 'admin', planType: 'lifetime', planExpiresAt: '', referralCode: 'CTV-NHAT01', referredBy: '', commissionRate: 25, status: 'Hoạt động', authSource: 'local', lastLoginAt: '03/12/2026', joinedAt: '02/12/2026' }
  ],
  homeroom: {
    className: 'Lớp mẫu (Tự chỉnh sửa)',
    students: [
      { id: 'hs-1', name: 'Nguyễn Minh An', gender: 'Nam', seat: 1, attendance: 'Có mặt', stars: 5, points: 95, note: 'Tích cực phát biểu xây dựng bài.' },
      { id: 'hs-2', name: 'Trần Gia Bảo', gender: 'Nam', seat: 2, attendance: 'Có mặt', stars: 4, points: 88, note: 'Hoàn thành tốt bài tập nhóm.' },
      { id: 'hs-3', name: 'Lê Thảo Chi', gender: 'Nữ', seat: 3, attendance: 'Có mặt', stars: 6, points: 98, note: 'Gương mẫu, hỗ trợ bạn bè.' },
      { id: 'hs-4', name: 'Phạm Hoàng Dũng', gender: 'Nam', seat: 4, attendance: 'Có mặt', stars: 3, points: 82, note: 'Cần rèn thêm tính cẩn thận khi làm bài.' },
      { id: 'hs-5', name: 'Vũ Khánh Linh', gender: 'Nữ', seat: 5, attendance: 'Có mặt', stars: 5, points: 92, note: 'Sáng tạo trong hoạt động trải nghiệm.' },
      { id: 'hs-6', name: 'Đặng Quốc Huy', gender: 'Nam', seat: 6, attendance: 'Nghỉ có phép', stars: 4, points: 85, note: 'Phụ huynh đã xin phép nghỉ ốm.' }
    ],
    dutyRoster: 'Tổ 1: Thứ 2 – Thứ 3 | Tổ 2: Thứ 4 – Thứ 5 | Tổ 3: Thứ 6 – Thứ 7',
    journal: []
  },
  meetings: [],
  savedDocTemplates: [],
  savedDrafts: [],
  gameStorage: {
    students: [
      'Nguyễn Minh An', 'Trần Gia Bảo', 'Lê Thảo Chi', 'Phạm Hoàng Dũng',
      'Vũ Khánh Linh', 'Đặng Quốc Huy', 'Bùi Ngọc Hân', 'Hoàng Anh Tuấn'
    ],
    questions: [
      { question: 'Văn bản hành chính tại Việt Nam hiện nay áp dụng thể thức theo Nghị định nào?', options: ['Nghị định 30/2020/NĐ-CP', 'Nghị định 10/2015/NĐ-CP', 'Nghị định 99/2018/NĐ-CP', 'Nghị định 45/2019/NĐ-CP'], answer: 0, image: '' },
      { question: 'Hành tinh nào trong Hệ Mặt Trời được mệnh danh là Hành tinh Đỏ?', options: ['Sao Kim', 'Sao Hỏa', 'Sao Mộc', 'Sao Thủy'], answer: 1, image: '' },
      { question: 'Trong chương trình GDPT 2018, năng lực nào thuộc nhóm năng lực chung?', options: ['Tự chủ và tự học', 'Tính toán nâng cao', 'Lập trình nhúng', 'Thiết kế đồ họa'], answer: 0, image: '' },
      { question: 'Loài hoa nào là biểu tượng thanh cao thường được tôn vinh là Quốc hoa Việt Nam?', options: ['Hoa hồng', 'Hoa hướng dương', 'Hoa sen', 'Hoa cúc'], answer: 2, image: '' },
      { question: 'Đơn vị đo tốc độ chuẩn trong hệ đo lường quốc tế SI là gì?', options: ['km/h', 'm/s', 'cm/phút', 'dặm/giờ'], answer: 1, image: '' },
      { question: 'Ai là tác giả của kiệt tác "Truyện Kiều"?', options: ['Nguyễn Trãi', 'Hồ Xuân Hương', 'Nguyễn Du', 'Nguyễn Đình Chiểu'], answer: 2, image: '' }
    ],
    crossword: {
      keyword: 'TRI THỨC',
      rows: [
        { clue: 'Hành tinh xanh nơi loài người đang sinh sống (7 chữ cái, viết liền không dấu hoặc có dấu)', answer: 'TRÁI ĐẤT', keyIndex: 0 },
        { clue: 'Quá trình học hỏi và tích lũy hiểu biết suốt đời', answer: 'RÈN LUYỆN', keyIndex: 0 },
        { clue: 'Công nghệ trí tuệ nhân tạo viết tắt tiếng Anh là AI; chữ I nghĩa là gì? (Thông minh / Trí tuệ)', answer: 'INFORMATIC', keyIndex: 0 },
        { clue: 'Người trực tiếp đứng lớp giảng dạy học sinh', answer: 'THẦY CÔ', keyIndex: 0 },
        { clue: 'Nơi lưu giữ và cho mượn sách báo phục vụ học tập', answer: 'HỌC LIỆU', keyIndex: 0 },
        { clue: 'Khát vọng vươn lên làm chủ khoa học kỹ thuật', answer: 'ƯỚC MƠ', keyIndex: 0 }
      ]
    },
    revealImage: './assets/images/hero-ecosystem.jpg',
    flashcards: [
      { front: 'Photosynthesis', back: 'Quang hợp (Quá trình thực vật tổng hợp chất hữu cơ nhờ ánh sáng)' },
      { front: 'Công thức tính tốc độ', back: 'v = s / t (Quãng đường chia Thời gian)' },
      { front: 'Nghị định 30/2020/NĐ-CP', back: 'Quy định về công tác văn thư và thể thức văn bản hành chính' }
    ],
    timetable: [
      ['Toán', 'Ngữ văn', 'Tiếng Anh', 'KHTN', 'Toán'],
      ['Ngữ văn', 'Toán', 'Lịch sử & ĐL', 'Toán', 'Tiếng Anh'],
      ['Tiếng Anh', 'KHTN', 'Toán', 'GDCD', 'Tin học'],
      ['Tin học', 'Âm nhạc', 'KHTN', 'Ngữ văn', 'Mỹ thuật'],
      ['HĐTN', 'Thể dục', 'Công nghệ', 'Thể dục', 'SH Lớp']
    ],
    seatingSeats: [
      'Nguyễn Minh An', 'Trần Gia Bảo', 'Lê Thảo Chi', 'Phạm Hoàng Dũng',
      'Vũ Khánh Linh', 'Đặng Quốc Huy', 'Bùi Ngọc Hân', 'Hoàng Anh Tuấn',
      'Ngô Bảo Châu', 'Đỗ Minh Khôi', 'Phan Gia Hân', 'Lý Quang Minh'
    ]
  },
  agencyProfile: {
    coQuanChuQuan: '[TÊN CƠ QUAN CHỦ QUẢN]',
    coQuanBanHanh: '[TÊN CƠ QUAN / ĐƠN VỊ BAN HÀNH]',
    diaDanh: '[Địa danh]',
    chucVuKy: '[CHỨC VỤ NGƯỜI KÝ]',
    hoTenKy: '[Họ và tên người ký]'
  },
  schoolAdmin: {
    schoolName: '[TÊN TRƯỜNG HỌC / ĐƠN VỊ]',
    weekLabel: 'Tuần 14 (Từ 01/12/2026 đến 06/12/2026)',
    weeklySchedule: [
      { id: 'ws-1', day: 'Thứ Hai', morning: 'Chào cờ đầu tuần; Giao ban Ban Giám hiệu & Tổ trưởng CM', afternoon: 'Rà soát kế hoạch kiểm tra cuối học kỳ I (CV 7991)', lead: 'Hiệu trưởng' },
      { id: 'ws-2', day: 'Thứ Ba', morning: 'Dự giờ thao giảng Tổ Toán – Tin', afternoon: 'Cập nhật hồ sơ kiểm định chất lượng & minh chứng số', lead: 'Phó Hiệu trưởng CM' },
      { id: 'ws-3', day: 'Thứ Tư', morning: 'Kiểm tra nề nếp, vệ sinh và an toàn trường học', afternoon: 'Sinh hoạt chuyên môn theo nghiên cứu bài học', lead: 'Tổ trưởng CM' },
      { id: 'ws-4', day: 'Thứ Năm', morning: 'Tập huấn nội bộ ứng dụng AI MASTER 360 & Trợ lý Văn phòng AI', afternoon: 'Rà soát sổ văn thư công văn đi – đến tuần', lead: 'Ban Chuyển đổi số' },
      { id: 'ws-5', day: 'Thứ Sáu', morning: 'Tổng hợp báo cáo thi đua các lớp trong tuần', afternoon: 'Họp sơ kết tuần & phát hành Lịch công tác tuần tới', lead: 'Ban Giám hiệu' }
    ],
    tasks: [
      { id: 'st-1', title: 'Hoàn thiện ma trận đề kiểm tra cuối kỳ I toàn trường', dept: 'Các Tổ chuyên môn', deadline: '2026-12-10', priority: 'Cao', status: 'Đang thực hiện' },
      { id: 'st-2', title: 'Tổng hợp báo cáo chuyển đổi số gửi Phòng/Sở GD&ĐT', dept: 'Tổ Văn phòng & CNTT', deadline: '2026-12-12', priority: 'Cao', status: 'Đang thực hiện' },
      { id: 'st-3', title: 'Rà soát minh chứng Tiêu chuẩn 1–3 Kiểm định chất lượng', dept: 'Hội đồng Tự đánh giá', deadline: '2026-12-18', priority: 'Trung bình', status: 'Chưa bắt đầu' }
    ],
    dispatchLog: [
      { id: 'dp-1', direction: 'Văn bản đến', code: '[Số VB đến]', date: '02/12/2026', partner: 'Sở / Phòng GD&ĐT', summary: 'V/v hướng dẫn báo cáo kết quả chuyển đổi số học kỳ I', handler: 'Phó Hiệu trưởng', status: 'Đang xử lý' },
      { id: 'dp-2', direction: 'Văn bản đi', code: '[Số VB đi]', date: '03/12/2026', partner: 'Toàn thể CBGVNV', summary: 'Kế hoạch kiểm tra đánh giá định kỳ cuối học kỳ I', handler: 'Văn thư', status: 'Đã ban hành' }
    ],
    qualityItems: [
      { id: 'q-1', standard: 'Tiêu chuẩn 1: Tổ chức và quản lý nhà trường', note: 'Quy chế làm việc, kế hoạch năm học, hội đồng trường', done: true },
      { id: 'q-2', standard: 'Tiêu chuẩn 2: Cán bộ quản lý, giáo viên, nhân viên', note: 'Hồ sơ chuẩn nghề nghiệp, bồi dưỡng thường xuyên AI & CNTT', done: true },
      { id: 'q-3', standard: 'Tiêu chuẩn 3: Cơ sở vật chất và thiết bị dạy học', note: 'Phòng máy chiếu, hạ tầng mạng, kho học liệu số dùng chung', done: false },
      { id: 'q-4', standard: 'Tiêu chuẩn 4: Quan hệ giữa nhà trường, gia đình và xã hội', note: 'Biên bản họp phụ huynh, kênh thông tin minh bạch', done: true },
      { id: 'q-5', standard: 'Tiêu chuẩn 5: Hoạt động và kết quả giáo dục', note: 'Chất lượng đại trà, STEM/STEAM, trải nghiệm và thi đua', done: false }
    ],
    observations: [
      { id: 'ob-1', date: '02/12/2026', teacher: 'GV Tổ KHTN', subject: 'KHTN 7 – Tốc độ', observer: 'PHT Chuyên môn', rating: 'Tốt', note: 'Ứng dụng trò chơi tương tác và phiếu học tập rất hiệu quả.' }
    ],
    staff: [
      { id: 'nv-1', name: 'Nguyễn Văn Minh', role: 'Hiệu trưởng', dept: 'Ban Giám hiệu', degree: 'Thạc sĩ QLGD', status: 'Đang công tác' },
      { id: 'nv-2', name: 'Trần Thị Thu Hà', role: 'Phó Hiệu trưởng', dept: 'Ban Giám hiệu', degree: 'Thạc sĩ', status: 'Đang công tác' },
      { id: 'nv-3', name: 'Lê Hoàng Nam', role: 'Tổ trưởng CM', dept: 'Tổ Toán – Tin', degree: 'Đại học Sư phạm', status: 'Đang công tác' },
      { id: 'nv-4', name: 'Phạm Ngọc Lan', role: 'Văn thư – Kế toán', dept: 'Tổ Văn phòng', degree: 'Đại học', status: 'Đang công tác' }
    ],
    awards: [
      { id: 'aw-1', target: 'Tổ Toán – Tin', kind: 'Tập thể', title: 'Tập thể Lao động Tiên tiến', merit: 'Hoàn thành 100% chỉ tiêu chuyển đổi số và tổ chức 2 chuyên đề AI.', status: 'Đề nghị bình xét' },
      { id: 'aw-2', target: 'Cô Nguyễn Lan Anh', kind: 'Cá nhân', title: 'Chiến sĩ thi đua cơ sở', merit: 'Có sáng kiến kinh nghiệm ứng dụng trò chơi tương tác đạt hiệu quả cao.', status: 'Đã thông qua Hội đồng' }
    ],
    facilities: [
      { id: 'fc-1', name: 'Phòng máy tính số 1 (30 máy)', qty: 30, condition: 'Tốt', manager: 'Tổ Tin học', note: 'Đã cập nhật phần mềm học tập' },
      { id: 'fc-2', name: 'Hệ thống máy chiếu lớp học', qty: 18, condition: 'Cần bảo trì', manager: 'Tổ Văn phòng', note: '02 bóng chiếu cần vệ sinh, kiểm tra cáp HDMI' },
      { id: 'fc-3', name: 'Thư viện & Thiết bị thí nghiệm STEM', qty: 12, condition: 'Tốt', manager: 'Cán bộ Thư viện', note: 'Sẵn sàng phục vụ học kỳ II' }
    ]
  },
  orders: [],
  analytics: {
    pageViews: 1,
    toolLaunches: 0,
    downloads: 0,
    byRoute: {}
  }
};

function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return deepClone(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    const merged = {
      ...deepClone(DEFAULT_STATE),
      ...parsed,
      siteConfig: {
        ...deepClone(DEFAULT_STATE.siteConfig),
        ...(parsed.siteConfig || {}),
        contacts: { ...DEFAULT_STATE.siteConfig.contacts, ...(parsed.siteConfig?.contacts || {}) },
        paymentConfig: (() => {
          const savedPay = parsed.siteConfig?.paymentConfig || {};
          if (!String(savedPay.accountNumber || '').trim()) {
            return { ...DEFAULT_STATE.siteConfig.paymentConfig, ...savedPay, enabled: true, bankName: DEFAULT_STATE.siteConfig.paymentConfig.bankName, bankCode: DEFAULT_STATE.siteConfig.paymentConfig.bankCode, accountNumber: DEFAULT_STATE.siteConfig.paymentConfig.accountNumber, accountHolder: DEFAULT_STATE.siteConfig.paymentConfig.accountHolder, qrImageUrl: savedPay.qrImageUrl || DEFAULT_STATE.siteConfig.paymentConfig.qrImageUrl };
          }
          return {
            ...DEFAULT_STATE.siteConfig.paymentConfig,
            ...savedPay,
            qrImageUrl: savedPay.qrImageUrl || (String(savedPay.accountNumber).trim() === '3450248876' ? './assets/images/bidv-vietqr.jpg' : '')
          };
        })(),
        membershipConfig: { ...deepClone(DEFAULT_STATE.siteConfig.membershipConfig), ...(parsed.siteConfig?.membershipConfig || {}) },
        apiConfig: { ...DEFAULT_STATE.siteConfig.apiConfig, ...(parsed.siteConfig?.apiConfig || {}) }
      },
      analytics: { ...deepClone(DEFAULT_STATE.analytics), ...(parsed.analytics || {}) }
    };
    if (parsed.siteConfig?.portalCoverModeV2 === undefined) {
      merged.siteConfig.portalCoverMode = true;
    }
    // Ensure newly added default prompts & dropdown links appear for existing sessions
    const existingPromptIds = new Set((merged.prompts || []).map((p) => p.id));
    DEFAULT_PROMPTS.forEach((p) => {
      if (!existingPromptIds.has(p.id)) merged.prompts.push(deepClone(p));
    });
    // Sync upgraded 10-tool native Office AI dropdown if older menu structure is cached
    const officeMenu = (merged.menuItems || []).find((m) => m.id === 'office-ai');
    const hasOverviewLink = officeMenu?.columns?.[0]?.items?.some((it) => it.route.includes('sec=overview'));
    if (!hasOverviewLink) {
      merged.menuItems = deepClone(DEFAULT_MENU_ITEMS);
    }
    if (!merged.agencyProfile) {
      merged.agencyProfile = deepClone(DEFAULT_STATE.agencyProfile);
    }
    if (!merged.gameStorage) {
      merged.gameStorage = deepClone(DEFAULT_STATE.gameStorage);
    }
    if (!merged.savedDrafts) merged.savedDrafts = [];
    if (!merged.articles) merged.articles = deepClone(DEFAULT_STATE.articles);
    // Strip legacy static demo announcements so the bell icon only reflects genuine real data
    if (Array.isArray(merged.announcements)) {
      merged.announcements = merged.announcements.filter((a) => a && !['ann-1', 'ann-2', 'ann-3'].includes(a.id));
    } else {
      merged.announcements = [];
    }
    if (!merged.mediaLibrary) merged.mediaLibrary = deepClone(DEFAULT_STATE.mediaLibrary);
    if (!merged.members) merged.members = deepClone(DEFAULT_STATE.members);
    if (!merged.adminSecurity) merged.adminSecurity = deepClone(DEFAULT_STATE.adminSecurity);
    if (!merged.siteConfig.cloudDbConfig) merged.siteConfig.cloudDbConfig = deepClone(DEFAULT_STATE.siteConfig.cloudDbConfig);
    // Backfill default public Supabase config for existing local sessions without custom override
    if (!merged.siteConfig.cloudDbConfig.supabaseUrl && DEFAULT_STATE.siteConfig.cloudDbConfig.supabaseUrl) {
      merged.siteConfig.cloudDbConfig.mode = 'supabase';
      merged.siteConfig.cloudDbConfig.supabaseUrl = DEFAULT_STATE.siteConfig.cloudDbConfig.supabaseUrl;
      merged.siteConfig.cloudDbConfig.supabaseAnonKey = DEFAULT_STATE.siteConfig.cloudDbConfig.supabaseAnonKey;
    }
    if (!merged.siteConfig.guestTrialConfig) merged.siteConfig.guestTrialConfig = deepClone(DEFAULT_STATE.siteConfig.guestTrialConfig);
    if (!merged.siteConfig.notifyConfig) merged.siteConfig.notifyConfig = deepClone(DEFAULT_STATE.siteConfig.notifyConfig);
    if (!merged.siteConfig.resourceHubConfig) merged.siteConfig.resourceHubConfig = deepClone(DEFAULT_STATE.siteConfig.resourceHubConfig);
    if (!merged.resourceTaxonomy || !Array.isArray(merged.resourceTaxonomy.levels) || !merged.resourceTaxonomy.levels.length) {
      merged.resourceTaxonomy = deepClone(DEFAULT_RESOURCE_TAXONOMY);
    }
    if (merged.siteConfig.portalCoverMode === undefined) merged.siteConfig.portalCoverMode = true;
    if (!merged.adminAlerts) merged.adminAlerts = [];
    if (!merged.siteConfig.membershipConfig) merged.siteConfig.membershipConfig = deepClone(DEFAULT_STATE.siteConfig.membershipConfig);
    if (merged.siteConfig.membershipConfig.defaultCommissionRate === undefined) merged.siteConfig.membershipConfig.defaultCommissionRate = 25;
    if (merged.siteConfig.membershipConfig.affiliateEnabled === undefined) merged.siteConfig.membershipConfig.affiliateEnabled = true;
    if (!merged.trialUsage) merged.trialUsage = deepClone(DEFAULT_STATE.trialUsage);
    if (!merged.affiliateCommissions) merged.affiliateCommissions = [];
    if (typeof merged.activeReferralCode !== 'string') merged.activeReferralCode = '';
    if (!merged.user.planType) merged.user.planType = merged.user.role === 'pro' ? 'yearly' : 'trial';
    // Ensure default owner account carries default CTV code & lifetime plan for existing sessions
    const ownerMem = (merged.members || []).find((m) => m.id === 'mem-1');
    if (ownerMem) {
      if (!ownerMem.referralCode) ownerMem.referralCode = 'CTV-NHAT01';
      if (!ownerMem.planType) ownerMem.planType = 'lifetime';
      if (!ownerMem.commissionRate) ownerMem.commissionRate = 25;
    }
    // Capture ?ref=CODE immediately on bootstrap from either search or hash
    try {
      const hashQ = (window.location.hash || '').split('?')[1] || '';
      const refVal = (new URLSearchParams(hashQ).get('ref') || new URLSearchParams(window.location.search).get('ref') || '').trim().toUpperCase();
      if (refVal && /^[A-Z0-9_-]{3,24}$/.test(refVal)) {
        merged.activeReferralCode = refVal;
      }
    } catch { /* ignore */ }
    if (!merged.schoolAdmin.staff) merged.schoolAdmin.staff = deepClone(DEFAULT_STATE.schoolAdmin.staff);
    if (!merged.schoolAdmin.awards) merged.schoolAdmin.awards = deepClone(DEFAULT_STATE.schoolAdmin.awards);
    if (!merged.schoolAdmin.facilities) merged.schoolAdmin.facilities = deepClone(DEFAULT_STATE.schoolAdmin.facilities);
    if (!merged.schoolAdmin) {
      merged.schoolAdmin = deepClone(DEFAULT_STATE.schoolAdmin);
    }
    if (!merged.siteConfig.contacts.facebook) {
      merged.siteConfig.contacts.facebook = DEFAULT_STATE.siteConfig.contacts.facebook;
    }
    if (!merged.siteConfig.contacts.zalo) {
      merged.siteConfig.contacts.zalo = DEFAULT_STATE.siteConfig.contacts.zalo;
    }
    if (!merged.siteConfig.contacts.zaloQrUrl) {
      merged.siteConfig.contacts.zaloQrUrl = DEFAULT_STATE.siteConfig.contacts.zaloQrUrl;
    }
    if (!merged.siteConfig.logoUrl) {
      merged.siteConfig.logoUrl = DEFAULT_STATE.siteConfig.logoUrl;
    }
    if (!merged.siteConfig.heroBannerUrl || merged.siteConfig.heroBannerUrl === './assets/images/hero-ecosystem.jpg') {
      merged.siteConfig.heroBannerUrl = DEFAULT_STATE.siteConfig.heroBannerUrl;
    }
    if (!merged.siteConfig.brandName || merged.siteConfig.brandName === 'EDU AI PRO') {
      merged.siteConfig.brandName = DEFAULT_STATE.siteConfig.brandName;
    }
    if (merged.siteConfig.slogan === 'QA Test Slogan 2026') {
      merged.siteConfig.slogan = DEFAULT_STATE.siteConfig.slogan;
    }
    return merged;
  } catch {
    return deepClone(DEFAULT_STATE);
  }
}

class AppStore {
  constructor() {
    this.state = loadState();
    this.listeners = new Set();
    this.applyThemeAndBrand();
  }

  getState() {
    return this.state;
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  _persistAndNotify() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch (err) {
      console.warn('Không thể lưu vào localStorage:', err);
    }
    this.applyThemeAndBrand();
    this.listeners.forEach((fn) => {
      try { fn(this.state); } catch (e) { console.error(e); }
    });
  }

  applyThemeAndBrand() {
    document.documentElement.setAttribute('data-theme', this.state.theme || 'light');
    if (this.state.siteConfig?.primaryColor) {
      document.documentElement.style.setProperty('--orange-600', this.state.siteConfig.primaryColor);
    }
    if (this.state.siteConfig?.brandName) {
      document.title = `${this.state.siteConfig.brandName} – Hệ Sinh Thái Giáo Dục – Hành Chính – AI`;
    }
  }

  update(mutator) {
    mutator(this.state);
    this._persistAndNotify();
  }

  toggleTheme() {
    this.update((s) => {
      s.theme = s.theme === 'dark' ? 'light' : 'dark';
    });
  }

  toggleFavorite(item) {
    let added = false;
    this.update((s) => {
      const idx = s.favorites.findIndex((f) => f.id === item.id);
      if (idx >= 0) {
        s.favorites.splice(idx, 1);
        added = false;
      } else {
        s.favorites.unshift({ ...item, savedAt: new Date().toISOString() });
        added = true;
      }
    });
    return added;
  }

  isFavorite(id) {
    return this.state.favorites.some((f) => f.id === id);
  }

  recordHistory(title, route, category = 'Chung', toolId = '') {
    this.update((s) => {
      s.analytics.toolLaunches = (s.analytics.toolLaunches || 0) + 1;
      if (toolId) {
        if (!s.toolOpenCounts || typeof s.toolOpenCounts !== 'object') s.toolOpenCounts = {};
        s.toolOpenCounts[toolId] = Number(s.toolOpenCounts[toolId] || 0) + 1;
      }
      s.history.unshift({
        id: 'h-' + Date.now(),
        title,
        route,
        category,
        at: new Date().toLocaleString('vi-VN')
      });
      if (s.history.length > 40) s.history.length = 40;
    });
  }

  getToolOpenCount(toolId) {
    if (!toolId) return 0;
    return Number(this.state.toolOpenCounts?.[toolId] || 0);
  }

  addToolRequest(req) {
    const entry = {
      id: 'req-' + Date.now(),
      title: String(req.title || '').trim(),
      category: String(req.category || 'Giáo dục số').trim(),
      level: String(req.level || 'Tất cả cấp học').trim(),
      detail: String(req.detail || '').trim(),
      requester: String(req.requester || this.state.user?.name || 'Giáo viên / Khách').trim(),
      contact: String(req.contact || this.state.user?.email || '').trim(),
      status: 'Mới gửi',
      createdAt: new Date().toLocaleString('vi-VN')
    };
    this.update((s) => {
      if (!Array.isArray(s.toolRequests)) s.toolRequests = [];
      s.toolRequests.unshift(entry);
      if (s.toolRequests.length > 100) s.toolRequests.length = 100;
    });
    return entry;
  }

  recordPageView(route) {
    this.update((s) => {
      s.analytics.pageViews = (s.analytics.pageViews || 0) + 1;
      s.analytics.byRoute[route] = (s.analytics.byRoute[route] || 0) + 1;
    });
  }

  recordDownload() {
    this.update((s) => {
      s.analytics.downloads = (s.analytics.downloads || 0) + 1;
    });
  }

  incrementResourceView(resourceId) {
    this.update((s) => {
      const r = (s.resources || []).find((x) => x.id === resourceId);
      if (r) r.views = Number(r.views || 0) + 1;
    });
  }

  incrementResourceDownload(resourceId) {
    this.update((s) => {
      s.analytics.downloads = (s.analytics.downloads || 0) + 1;
      const r = (s.resources || []).find((x) => x.id === resourceId);
      if (r) r.downloads = Number(r.downloads || 0) + 1;
    });
  }

  getMembershipStatus() {
    const s = this.state;
    const cfg = s.siteConfig?.membershipConfig || DEFAULT_STATE.siteConfig.membershipConfig;
    const limit = Math.max(1, Number(cfg.trialLimit || 5));
    const used = Number(s.trialUsage?.count || 0);
    const user = s.user || {};

    if (user.role === 'admin') {
      return { tier: 'admin', isUnlimited: true, used, limit, remaining: Infinity, expiresAt: '', label: 'Quản trị viên (Không giới hạn)' };
    }
    if (user.planType === 'lifetime') {
      return { tier: 'lifetime', isUnlimited: true, used, limit, remaining: Infinity, expiresAt: '', label: 'Thành viên Vĩnh viễn' };
    }
    if (user.planType === 'yearly' || user.role === 'pro') {
      const exp = user.planExpiresAt ? new Date(user.planExpiresAt) : null;
      const valid = !exp || exp.getTime() > Date.now();
      if (valid) {
        return {
          tier: 'yearly',
          isUnlimited: true,
          used,
          limit,
          remaining: Infinity,
          expiresAt: exp ? exp.toLocaleDateString('vi-VN') : '365 ngày',
          label: `Gói Theo Năm${exp ? ` (HSD: ${exp.toLocaleDateString('vi-VN')})` : ''}`
        };
      }
      return {
        tier: 'expired',
        isUnlimited: false,
        used: limit,
        limit,
        remaining: 0,
        expiresAt: exp ? exp.toLocaleDateString('vi-VN') : '',
        label: 'Gói Theo Năm đã hết hạn'
      };
    }

    if (cfg.enabled === false) {
      return { tier: 'trial', isUnlimited: true, used, limit, remaining: Infinity, expiresAt: '', label: 'Trải nghiệm mở (Không giới hạn)' };
    }
    const remaining = Math.max(0, limit - used);
    return {
      tier: 'trial',
      isUnlimited: false,
      used,
      limit,
      remaining,
      expiresAt: '',
      label: remaining > 0 ? `Trải nghiệm miễn phí (còn ${remaining}/${limit} lượt)` : `Đã hết ${limit}/${limit} lượt trải nghiệm`
    };
  }

  consumeTrialTurn(toolId, toolName) {
    const st = this.getMembershipStatus();
    if (st.isUnlimited) return { allowed: true, status: st };
    if (st.remaining <= 0) return { allowed: false, status: st };

    this.update((s) => {
      if (!s.trialUsage) s.trialUsage = { count: 0, usedTools: [] };
      s.trialUsage.count = Number(s.trialUsage.count || 0) + 1;
      s.trialUsage.usedTools.unshift({ id: toolId, name: toolName, at: new Date().toLocaleString('vi-VN') });
      if (s.trialUsage.usedTools.length > 20) s.trialUsage.usedTools.length = 20;
    });
    return { allowed: true, status: this.getMembershipStatus() };
  }

  /**
   * Track every logged-in account into store.members so Admin can view & grant roles/plans/CTV codes
   */
  recordMemberLogin({ name, email, role = 'free', authSource = 'local', referredBy = '' }) {
    const cleanEmail = (email || '').trim().toLowerCase();
    const nowStr = new Date().toLocaleString('vi-VN');
    this.update((s) => {
      if (!Array.isArray(s.members)) s.members = [];
      const refCode = (referredBy || s.activeReferralCode || '').trim().toUpperCase();
      let existing = cleanEmail ? s.members.find((m) => (m.email || '').toLowerCase() === cleanEmail) : null;
      if (existing) {
        existing.name = name || existing.name;
        existing.lastLoginAt = nowStr;
        existing.authSource = authSource || existing.authSource || 'local';
        if (!existing.referredBy && refCode && refCode !== existing.referralCode) existing.referredBy = refCode;
      } else {
        s.members.unshift({
          id: 'mem-' + Date.now(),
          name: name || 'Thành viên mới',
          email: email || '(Chưa nhập email)',
          role,
          planType: role === 'admin' ? 'lifetime' : (role === 'pro' ? 'yearly' : 'trial'),
          planExpiresAt: '',
          referralCode: '',
          referredBy: refCode,
          commissionRate: Number(s.siteConfig?.membershipConfig?.defaultCommissionRate || 25),
          status: 'Hoạt động',
          authSource,
          lastLoginAt: nowStr,
          joinedAt: new Date().toLocaleDateString('vi-VN')
        });
      }
    });
  }

  addToCart(product) {
    this.update((s) => {
      const existing = s.cart.find((c) => c.id === product.id);
      if (existing) existing.qty += 1;
      else s.cart.push({ ...product, qty: 1 });
    });
  }

  removeFromCart(productId) {
    this.update((s) => {
      s.cart = s.cart.filter((c) => c.id !== productId);
    });
  }

  exportBackupJson() {
    return JSON.stringify(this.state, null, 2);
  }

  importBackupJson(jsonText) {
    const parsed = JSON.parse(jsonText);
    if (!parsed || typeof parsed !== 'object' || !parsed.siteConfig) {
      throw new Error('Tệp sao lưu không đúng định dạng dữ liệu AI MASTER 360.');
    }
    this.state = { ...deepClone(DEFAULT_STATE), ...parsed };
    this._persistAndNotify();
  }

  wipePersonalData() {
    localStorage.removeItem(STORAGE_KEY);
    this.state = deepClone(DEFAULT_STATE);
    this._persistAndNotify();
  }
}

export const store = new AppStore();
