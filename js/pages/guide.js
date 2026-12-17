/**
 * AI MASTER 360 - Hướng dẫn sử dụng, Chính sách & Tài liệu Cấu hình Vận hành
 */
import { store } from '../store.js';
import { escapeHtml } from '../utils/ui.js';
import { isAppLinkAdmin } from '../components/domainAppHub.js';

export function renderGuidePage(container) {
  const { siteConfig } = store.getState();
  const isAdmin = isAppLinkAdmin();

  container.innerHTML = `
    <div class="container">
      <section class="page-banner">
        <div>
          <h1>📖 HƯỚNG DẪN SỬ DỤNG, CHÍNH SÁCH & CẤU HÌNH VẬN HÀNH</h1>
          <p>Tài liệu toàn diện giúp giáo viên, cán bộ hành chính và chủ website vận hành ${escapeHtml(siteConfig.brandName)} an toàn, miễn phí và bền vững.</p>
        </div>
        ${isAdmin ? `<a href="#quan-tri" class="btn btn-gold btn-sm">⚙️ Mở Trang Quản trị (Admin)</a>` : ''}
      </section>

      <div class="grid-2" style="align-items:start;">
        <article class="card" id="usage">
          <h2 style="color:var(--orange-700);">1. Hướng dẫn sử dụng nhanh cho Giáo viên & Công chức</h2>
          <ul style="padding-left:20px;line-height:1.75;">
            <li><strong>Tìm kiếm toàn hệ thống:</strong> Nhấn nút kính lúp 🔍 trên thanh menu hoặc phím tắt <code>Ctrl + K</code> để tìm nhanh công cụ, trò chơi, mẫu văn bản, học liệu.</li>
            <li><strong>Giáo dục số:</strong> Chọn 1 trong 15 Trợ lý soạn giáo án, tạo ma trận & đảo đề Công văn 7991, thiết kế Slide 16:9/4:3 hoặc quản lý lớp chủ nhiệm xuất Excel.</li>
            <li><strong>Trò chơi giáo dục:</strong> Tự nhập danh sách học sinh, câu hỏi trắc nghiệm, chọn đồng hồ 5–60s kèm nút <em>Bắt đầu</em>. Khi hết giờ hệ thống không tự mở đáp án/mảnh ghép. Có nút tải tệp <code>.html</code> chạy ngoại tuyến.</li>
            <li><strong>Hành chính – Văn phòng:</strong> Chọn 1 trong 22 loại văn bản chuẩn Nghị định 30/2020/NĐ-CP ở cột phải, xem khổ A4 cập nhật tức thời bên trái, kiểm tra thể thức và xuất Word/In PDF.</li>
          </ul>
        </article>

        <article class="card" id="privacy">
          <h2 style="color:var(--orange-700);">2. Chính sách Bảo mật & Quyền riêng tư</h2>
          <ul style="padding-left:20px;line-height:1.75;">
            <li><strong>Lưu trữ cục bộ an toàn:</strong> Dữ liệu học sinh (Sổ chủ nhiệm), văn bản hành chính đang soạn, mục yêu thích và lịch sử chỉ lưu trên trình duyệt của người dùng (<code>localStorage</code>), không tự động tải lên máy chủ ngoài.</li>
            <li><strong>Không gửi dữ liệu riêng tư sang AI:</strong> Hệ thống mặc định chạy ở chế độ <em>Không gọi API trả phí</em> và không tự ý gửi dữ liệu học sinh hay công văn sang dịch vụ AI bên thứ ba.</li>
            <li><strong>Micro & Camera:</strong> Chỉ kích hoạt khi người dùng chủ động nhấn cấp quyền (Đo tiếng ồn, Chuyển giọng nói cuộc họp) và không tự động lưu tệp ghi âm/hình ảnh.</li>
            <li><strong>Quyền xóa dữ liệu:</strong> Người dùng có thể xóa toàn bộ dữ liệu cá nhân ngay tại <a href="#tai-khoan">Trang Tài khoản</a>.</li>
          </ul>
        </article>

        <article class="card" id="terms">
          <h2 style="color:var(--orange-700);">3. Điều khoản sử dụng & Chính sách thanh toán</h2>
          <ul style="padding-left:20px;line-height:1.75;">
            <li><strong>Trách nhiệm kiểm chứng:</strong> Khi soạn văn bản hành chính hoặc căn cứ pháp lý, người dùng cần tự đối chiếu số hiệu, ngày ban hành và hiệu lực tại Cổng Thông tin điện tử Chính phủ hoặc <code>vbpl.vn</code>.</li>
            <li><strong>Minh bạch chi phí:</strong> Mọi công cụ đều gắn nhãn rõ (<em>Miễn phí · Trình duyệt</em>, <em>Mẫu & Prompt · Tùy chọn API</em>, <em>Cần máy chủ</em>). Không tự động kích hoạt dịch vụ trả phí.</li>
            <li><strong>Chính sách thanh toán:</strong> Cửa hàng sản phẩm số chỉ tiếp nhận đơn ở trạng thái <em>Chờ đối soát</em> và chỉ hiển thị thông tin QR khi chủ website cấu hình. Không tự động xác nhận đã thanh toán khi chưa có dữ liệu đối soát hợp lệ.</li>
          </ul>
        </article>

        <article class="card" id="support">
          <h2 style="color:var(--orange-700);">4. Kiến trúc Mở rộng (Firebase / Supabase / API Proxy)</h2>
          <p>Mã nguồn website được tổ chức sạch sẽ theo chuẩn ES Modules (HTML5 + CSS3 + JavaScript thuần), có thể triển khai miễn phí ngay lên <strong>GitHub Pages</strong> hoặc <strong>Cloudflare Pages</strong>:</p>
          <ol style="padding-left:20px;line-height:1.75;">
            <li><strong>Cơ sở dữ liệu & Phân quyền máy chủ:</strong> Khi triển khai đa người dùng, kết nối Supabase (Auth + PostgreSQL RLS) hoặc Firebase Auth + Firestore (gói miễn phí) để xác thực quyền Quản trị viên trên máy chủ.</li>
            <li><strong>Kết nối AI (Gemini / Veo / OpenAI):</strong> Tạo 1 Cloudflare Worker hoặc Serverless Function lưu <code>GEMINI_API_KEY</code> trong biến môi trường máy chủ (tuyệt đối không đặt API Key vào mã nguồn trình duyệt), sau đó dán URL proxy vào ${isAdmin ? '<a href="#quan-tri">Trang Quản trị</a>' : '<strong>Trang Quản trị (dành cho Admin)</strong>'}.</li>
            <li><strong>Sao lưu dữ liệu:</strong> ${isAdmin ? 'Vào <a href="#quan-tri">Trang Quản trị → Sao lưu & Khôi phục</a>' : 'Quản trị viên có thể sao lưu định kỳ'} để tải tệp JSON an toàn.</li>
            ${siteConfig.contacts?.facebook ? `<li><strong>Kênh Facebook hỗ trợ:</strong> <a href="${escapeHtml(siteConfig.contacts.facebook)}" target="_blank" rel="noopener noreferrer">${escapeHtml(siteConfig.contacts.facebook)}</a></li>` : ''}
            ${siteConfig.contacts?.zalo ? `<li><strong>Zalo hỗ trợ:</strong> ${escapeHtml(siteConfig.contacts.zalo)}</li>` : ''}
          </ol>
          ${siteConfig.contacts?.zaloQrUrl ? `
            <div style="margin-top:12px;display:flex;align-items:center;gap:14px;background:#FFF7ED;border:1.5px solid var(--border-orange);border-radius:14px;padding:12px;">
              <img src="${escapeHtml(siteConfig.contacts.zaloQrUrl)}" alt="Danh thiếp QR Zalo Thanh Nhất" style="width:110px;height:auto;border-radius:10px;border:1.5px solid var(--orange-400);" />
              <div>
                <strong style="color:var(--orange-700);font-size:18px;">Danh thiếp Zalo – Thanh Nhất</strong>
                <p class="text-muted" style="margin:4px 0 0;font-size:15.5px;">Quét mã QR bằng ứng dụng Zalo trên điện thoại để nhắn tin hỗ trợ cài đặt &amp; vận hành AI MASTER 360.</p>
              </div>
            </div>
          ` : ''}
        </article>
      </div>
    </div>
  `;
}
