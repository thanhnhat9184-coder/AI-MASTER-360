/**
 * AI MASTER 360 - Vietnamese Administrative Document Templates
 * Follows distinct layout structures per Nghị định 30/2020/NĐ-CP.
 * IMPORTANT: Never fabricates official document numbers, legal bases, or signatures.
 */

export const DOC_TYPES = [
  { id: 'cong-van', name: 'Công văn', code: 'CV', layout: 'cong-van', hasDocNameTitle: false },
  { id: 'quyet-dinh', name: 'Quyết định', code: 'QĐ', layout: 'quyet-dinh', hasDocNameTitle: true },
  { id: 'thong-bao', name: 'Thông báo', code: 'TB', layout: 'standard', hasDocNameTitle: true },
  { id: 'ke-hoach', name: 'Kế hoạch', code: 'KH', layout: 'standard', hasDocNameTitle: true },
  { id: 'bao-cao', name: 'Báo cáo', code: 'BC', layout: 'standard', hasDocNameTitle: true },
  { id: 'to-trinh', name: 'Tờ trình', code: 'TTr', layout: 'to-trinh', hasDocNameTitle: true },
  { id: 'bien-ban', name: 'Biên bản', code: 'BB', layout: 'bien-ban', hasDocNameTitle: true },
  { id: 'giay-moi', name: 'Giấy mời', code: 'GM', layout: 'giay-moi', hasDocNameTitle: true },
  { id: 'giay-gioi-thieu', name: 'Giấy giới thiệu', code: 'GGT', layout: 'standard', hasDocNameTitle: true },
  { id: 'nghi-quyet', name: 'Nghị quyết', code: 'NQ', layout: 'quyet-dinh', hasDocNameTitle: true },
  { id: 'chi-thi', name: 'Chỉ thị', code: 'CT', layout: 'standard', hasDocNameTitle: true },
  { id: 'chuong-trinh', name: 'Chương trình', code: 'CTr', layout: 'standard', hasDocNameTitle: true },
  { id: 'huong-dan', name: 'Hướng dẫn', code: 'HD', layout: 'standard', hasDocNameTitle: true },
  { id: 'quy-che', name: 'Quy chế', code: 'QC', layout: 'standard', hasDocNameTitle: true },
  { id: 'quy-dinh', name: 'Quy định', code: 'QyĐ', layout: 'standard', hasDocNameTitle: true },
  { id: 'noi-quy', name: 'Nội quy', code: 'NQ', layout: 'standard', hasDocNameTitle: true },
  { id: 'phuong-an', name: 'Phương án', code: 'PA', layout: 'standard', hasDocNameTitle: true },
  { id: 'de-an', name: 'Đề án', code: 'ĐA', layout: 'standard', hasDocNameTitle: true },
  { id: 'thong-cao', name: 'Thông cáo', code: 'TC', layout: 'standard', hasDocNameTitle: true },
  { id: 'ban-ghi-nho', name: 'Bản ghi nhớ', code: 'BGN', layout: 'bien-ban', hasDocNameTitle: true },
  { id: 'hop-dong', name: 'Hợp đồng', code: 'HĐ', layout: 'hop-dong', hasDocNameTitle: true },
  { id: 'bieu-mau-khac', name: 'Biểu mẫu hành chính khác', code: 'BM', layout: 'standard', hasDocNameTitle: true }
];

export function getDefaultDocFields(typeId = 'cong-van') {
  const typeObj = DOC_TYPES.find((t) => t.id === typeId) || DOC_TYPES[0];
  const base = {
    typeId: typeObj.id,
    coQuanChuQuan: '[TÊN CƠ QUAN CHỦ QUẢN]',
    coQuanBanHanh: '[TÊN CƠ QUAN, ĐƠN VỊ BAN HÀNH]',
    maDonVi: '[MÃ ĐƠN VỊ]',
    soKyHieu: `Số: .../${typeObj.code}-[MÃ ĐƠN VỊ]`,
    diaDanh: '[Địa danh]',
    ngayThangNam: 'ngày ... tháng ... năm 20...',
    trichYeu: '',
    kinhGui: '',
    canCu: '',
    noiDung: '',
    noiNhan: '- Như trên;\n- Lưu: VT, [Bộ phận soạn thảo].',
    chucVuKy: '[QUYỀN HẠN, CHỨC VỤ NGƯỜI KÝ]',
    hoTenKy: '[Họ và tên người ký]',
    phuLuc: '',
    phongCach: 'Trang trọng, chuẩn hành chính công vụ'
  };

  switch (typeObj.id) {
    case 'cong-van':
      return {
        ...base,
        soKyHieu: 'Số: .../[MÃ ĐƠN VỊ]-[BỘ PHẬN]',
        trichYeu: 'V/v [Nhập trích yếu ngắn gọn nội dung công văn]',
        kinhGui: '[Tên cơ quan, tổ chức, cá nhân nhận công văn]',
        noiDung: 'Thực hiện [nêu văn bản chỉ đạo hoặc nhiệm vụ đã xác minh], [Tên đơn vị] báo cáo/đề nghị như sau:\n\n1. Nội dung thứ nhất: [Nhập thông tin thực tế, số liệu đã kiểm chứng].\n\n2. Nội dung thứ hai: [Nhập đề xuất, kiến nghị hoặc yêu cầu phối hợp cụ thể].\n\n[Tên đơn vị] trân trọng đề nghị [Đơn vị nhận] quan tâm phối hợp thực hiện./.'
      };
    case 'quyet-dinh':
      return {
        ...base,
        trichYeu: 'Về việc [Nhập nội dung ban hành Quyết định]',
        canCu: 'Căn cứ [Tên văn bản quy phạm pháp luật còn hiệu lực - cần kiểm tra trước khi ban hành];\nCăn cứ chức năng, nhiệm vụ, quyền hạn của [Tên cơ quan, đơn vị];\nTheo đề nghị của [Chức danh người đề nghị],',
        noiDung: 'QUYẾT ĐỊNH:\n\nĐiều 1. [Ghi rõ nội dung quyết định, đối tượng áp dụng].\n\nĐiều 2. [Ghi rõ trách nhiệm tổ chức thực hiện và quyền lợi/nghĩa vụ liên quan nếu có].\n\nĐiều 3. Quyết định này có hiệu lực kể từ ngày ký. [Các bộ phận, cá nhân liên quan] chịu trách nhiệm thi hành Quyết định này./.'
      };
    case 'thong-bao':
      return {
        ...base,
        trichYeu: 'Về việc [Nhập nội dung thông báo]',
        noiDung: '[Tên cơ quan, đơn vị] trân trọng thông báo đến [Đối tượng nhận thông báo] các nội dung sau:\n\n1. Thời gian thực hiện: [Ghi rõ giờ, ngày, tháng, năm].\n2. Địa điểm / Phạm vi áp dụng: [Ghi rõ địa điểm hoặc kênh triển khai].\n3. Nội dung cụ thể:\n- [Nội dung 1]\n- [Nội dung 2]\n\nĐề nghị các bộ phận, cá nhân nghiêm túc triển khai thực hiện./.'
      };
    case 'ke-hoach':
      return {
        ...base,
        trichYeu: 'Triển khai thực hiện [Tên nhiệm vụ/hoạt động] năm học/năm ...',
        noiDung: 'I. MỤC ĐÍCH, YÊU CẦU\n1. Mục đích: [Nêu rõ mục đích cụ thể].\n2. Yêu cầu: [Nêu rõ yêu cầu triển khai].\n\nII. NỘI DUNG VÀ TIẾN ĐỘ THỰC HIỆN\n1. Giai đoạn chuẩn bị (Từ ... đến ...): [Nội dung].\n2. Giai đoạn triển khai (Từ ... đến ...): [Nội dung].\n3. Giai đoạn sơ kết, tổng kết: [Nội dung].\n\nIII. TỔ CHỨC THỰC HIỆN\n1. [Bộ phận chủ trì]: [Nhiệm vụ cụ thể].\n2. [Bộ phận phối hợp]: [Nhiệm vụ cụ thể].\n\nTrên đây là Kế hoạch [tên kế hoạch], đề nghị các bộ phận liên quan triển khai thực hiện nghiêm túc./.'
      };
    case 'bao-cao':
      return {
        ...base,
        trichYeu: 'Kết quả thực hiện [Tên nhiệm vụ] (Từ ... đến ...)',
        kinhGui: '[Tên cơ quan cấp trên hoặc lãnh đạo nhận báo cáo]',
        noiDung: 'I. KẾT QUẢ ĐẠT ĐƯỢC\n1. Công tác chỉ đạo, triển khai: [Nhập thực tế].\n2. Kết quả cụ thể (số liệu đã đối chiếu): [Nhập số liệu thực].\n\nII. HẠN CHẾ, TỒN TẠI VÀ NGUYÊN NHÂN\n1. Hạn chế: [Nhập nội dung].\n2. Nguyên nhân: [Nhập nguyên nhân khách quan, chủ quan].\n\nIII. PHƯƠNG HƯỚNG, NHIỆM VỤ THỜI GIAN TỚI VÀ KIẾN NGHỊ\n1. Nhiệm vụ trọng tâm: [Nhập nội dung].\n2. Đề xuất, kiến nghị: [Nhập đề xuất].\n\nTrên đây là Báo cáo của [Tên đơn vị], kính trình [Cơ quan nhận] xem xét, chỉ đạo./.'
      };
    case 'to-trinh':
      return {
        ...base,
        trichYeu: 'Về việc đề nghị phê duyệt [Tên nội dung trình duyệt]',
        kinhGui: '[Tên cấp có thẩm quyền phê duyệt]',
        canCu: 'Căn cứ [Văn bản căn cứ đã xác minh hiệu lực];',
        noiDung: '[Tên cơ quan trình] kính trình [Cấp phê duyệt] xem xét, phê duyệt nội dung sau:\n\n1. Sự cần thiết: [Nêu rõ lý do đề xuất].\n2. Nội dung đề nghị phê duyệt: [Nêu chi tiết phương án/kinh phí/nhân sự].\n3. Thời gian và điều kiện thực hiện: [Chi tiết].\n\nKính mong [Cấp phê duyệt] xem xét, quyết định./.'
      };
    case 'bien-ban':
      return {
        ...base,
        trichYeu: 'Cuộc họp [Tên cuộc họp / Nội dung làm việc]',
        noiDung: '1. Thời gian: Bắt đầu lúc ... giờ ..., ngày ... tháng ... năm 20...\n2. Địa điểm: [Phòng họp / Địa chỉ].\n3. Thành phần tham dự:\n- Chủ tọa: [Họ tên, chức vụ]\n- Thư ký: [Họ tên, chức vụ]\n- Thành viên tham dự: [Số lượng / Danh sách đính kèm]\n4. Nội dung làm việc:\n- [Tóm tắt nội dung phát biểu, thảo luận]\n5. Kết luận / Nhiệm vụ phân công:\n- [Nhiệm vụ 1 – Người phụ trách – Thời hạn]\n\nCuộc họp kết thúc vào lúc ... giờ ... cùng ngày. Biên bản được thông qua trước cuộc họp./.',
        chucVuKy: 'CHỦ TỌA',
        noiNhan: 'THƯ KÝ\n\n\n\n[Họ và tên thư ký]'
      };
    case 'giay-moi':
      return {
        ...base,
        trichYeu: 'Dự [Tên hội nghị / cuộc họp / buổi lễ]',
        kinhGui: '[Họ tên, chức vụ / Tên đơn vị được mời]',
        noiDung: '[Tên cơ quan, đơn vị] trân trọng kính mời Quý đại biểu đến tham dự [Tên sự kiện]:\n\n1. Nội dung: [Nội dung chương trình chính].\n2. Thời gian: ... giờ ..., ngày ... tháng ... năm 20...\n3. Địa điểm: [Địa chỉ cụ thể].\n4. Thành phần / Tài liệu cần chuẩn bị: [Ghi chú nếu có].\n\nRất hân hạnh được đón tiếp Quý đại biểu./.'
      };
    default:
      return {
        ...base,
        trichYeu: `[Nhập trích yếu cho ${typeObj.name}]`,
        noiDung: `1. Nội dung chính của ${typeObj.name.toLowerCase()}:\n[Nhập thông tin chính xác theo thực tế đơn vị].\n\n2. Tổ chức thực hiện / Điều khoản thi hành:\n[Nhập phân công cụ thể].`
      };
  }
}

export function renderDecree30Html(doc) {
  const typeObj = DOC_TYPES.find((t) => t.id === doc.typeId) || DOC_TYPES[0];
  const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const paragraphs = (doc.noiDung || '')
    .split(/\n+/)
    .filter((l) => l.trim().length > 0)
    .map((line) => `<p>${esc(line)}</p>`)
    .join('');

  const canCuHtml = doc.canCu
    ? doc.canCu
        .split(/\n+/)
        .filter((l) => l.trim())
        .map((l) => `<div class="a4-can-cu">${esc(l)}</div>`)
        .join('')
    : '';

  const noiNhanHtml = esc(doc.noiNhan || '').replace(/\n/g, '<br/>');

  const isCongVan = typeObj.layout === 'cong-van';
  const isBienBan = typeObj.layout === 'bien-ban';

  return `
    <table class="a4-header-table">
      <tr>
        <td style="width: 44%;">
          <div class="a4-coquan-chuquan">${esc(doc.coQuanChuQuan)}</div>
          <div class="a4-coquan-banhanh">${esc(doc.coQuanBanHanh)}</div>
          <div class="a4-line-short"></div>
          <div class="a4-so-kyhieu">${esc(doc.soKyHieu)}</div>
          ${isCongVan ? `<div class="a4-trich-yeu-congvan">${esc(doc.trichYeu)}</div>` : ''}
        </td>
        <td style="width: 56%;">
          <div class="a4-quochhieu">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</div>
          <div class="a4-tieungu">Độc lập - Tự do - Hạnh phúc</div>
          <div class="a4-line-tieungu"></div>
          <div class="a4-diadanh-ngay">${esc(doc.diaDanh)}, ${esc(doc.ngayThangNam)}</div>
        </td>
      </tr>
    </table>

    ${!isCongVan ? `
      <div class="a4-ten-loai">${esc(typeObj.name)}</div>
      <div class="a4-trich-yeu">${esc(doc.trichYeu)}</div>
      <div class="a4-line-short" style="width: 28%; margin-bottom: 12pt;"></div>
    ` : ''}

    ${doc.kinhGui ? `<div class="a4-kinh-gui">Kính gửi: ${esc(doc.kinhGui)}</div>` : ''}
    ${canCuHtml}

    <div class="a4-body-content">
      ${paragraphs || '<p style="color:#666 !important;font-style:italic;">[Nhập nội dung văn bản ở cột bên phải...]</p>'}
    </div>

    ${doc.phuLuc ? `
      <div style="margin-top:16pt;border-top:1px dashed #666;padding-top:10pt;">
        <div style="text-align:center;font-weight:700;text-transform:uppercase;">PHỤ LỤC ĐÍNH KÈM</div>
        <div style="white-space:pre-wrap;font-size:13pt;margin-top:6pt;">${esc(doc.phuLuc)}</div>
      </div>
    ` : ''}

    <table class="a4-footer-table">
      <tr>
        <td class="a4-noi-nhan">
          ${isBienBan ? `<div style="text-align:center;font-weight:700;font-size:13pt;">${noiNhanHtml}</div>` : `
            <div class="a4-noi-nhan-title">Nơi nhận:</div>
            <div>${noiNhanHtml}</div>
          `}
        </td>
        <td class="a4-ky-ten">
          <div class="a4-chuc-vu">${esc(doc.chucVuKy)}</div>
          <div style="font-style:italic;font-size:12pt;">(Ký, ghi rõ họ tên và đóng dấu nếu có)</div>
          <div class="a4-ten-nguoi-ky">${esc(doc.hoTenKy)}</div>
        </td>
      </tr>
    </table>
  `;
}
