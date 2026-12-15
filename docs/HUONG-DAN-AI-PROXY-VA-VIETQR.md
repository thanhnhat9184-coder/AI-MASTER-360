# HƯỚNG DẪN KÍCH HOẠT AI GEMINI TRỰC TIẾP (CLOUDFLARE PROXY / BYOK) & THANH TOÁN VIETQR TỰ ĐỘNG

Tài liệu này hướng dẫn từng bước để hoàn thiện **Bước 3** cho hệ thống **AI MASTER 360** — giúp website sinh giáo án, đề thi, công văn trực tiếp bằng **Gemini AI** ngay trong trang và đối soát **VietQR tự động mở khóa tài khoản Pro**, hoàn toàn tận dụng **hạn mức miễn phí (Free Tier)** và **giấu tuyệt đối khóa bí mật trên máy chủ**.

---

## PHẦN A: KÍCH HOẠT AI GEMINI TRỰC TIẾP (CHỌN 1 TRONG 2 CÁCH MIỄN PHÍ)

### Cách 1 (Nhanh trong 2 phút – Dành cho cá nhân / dùng thử ngay): Chế độ BYOK (Bring Your Own Key)
1. Truy cập [https://aistudio.google.com/apikey](https://aistudio.google.com/apikey) bằng tài khoản Google của bạn → nhấn **Create API key** *(Gói miễn phí của Google AI Studio hỗ trợ `gemini-2.5-flash` không cần thẻ tín dụng)*.
2. Mở **AI MASTER 360** → vào **Công cụ AI (`#cong-cu-ai`)** → tab **✨ Trợ lý AI Trực tiếp (Gemini)**.
3. Chọn chế độ **BYOK – Tự nhập Gemini API Key miễn phí**, dán khóa vào ô mật khẩu → nhấn **Lưu cấu hình AI** → nhấn **Kiểm tra kết nối AI thực tế**.
4. Khóa cá nhân chỉ lưu tạm trong `sessionStorage` của tab trình duyệt hiện tại, **tự xóa khi đóng trình duyệt** và **không bao giờ xuất vào tệp backup hay mã nguồn**.
5. Sau khi kiểm thử thành công, bạn có thể bấm trực tiếp:
   - **🤖 Soạn chi tiết bằng AI Trực tiếp (Gemini)** trong **Giáo dục số (`#giao-duc-so`)**
   - **🤖 Viết dự thảo bằng AI Trực tiếp (Gemini)** trong **Trợ lý Văn phòng AI (`#tro-ly-van-phong-ai`)**
   - **✨ Gửi yêu cầu & Sinh nội dung bằng AI** trong **Công cụ AI (`#cong-cu-ai`)**

### Cách 2 (Khuyên dùng khi phát hành cho hàng nghìn giáo viên): Triển khai Cloudflare Worker Proxy Miễn phí (100.000 lượt/ngày)
Ưu điểm: **Giáo viên không cần tự tạo API Key**, còn `GEMINI_API_KEY` của bạn được giấu tuyệt đối trên máy chủ Cloudflare (trình duyệt không bao giờ nhìn thấy khóa).

1. Đăng ký tài khoản miễn phí tại [https://dash.cloudflare.com/](https://dash.cloudflare.com/).
2. Vào **Workers & Pages → Create → Create Worker** → đặt tên `ai-master-360-proxy` → nhấn **Deploy**.
3. Nhấn **Edit code**, dán toàn bộ nội dung tệp `cloudflare-worker/ai-proxy-worker.js` vào trình soạn thảo Cloudflare → nhấn **Deploy**.
4. Vào **Settings → Variables and Secrets → Add**:
   - **Type:** Chọn **Secret** *(được mã hóa ẩn)*
   - **Variable name:** `GEMINI_API_KEY`
   - **Value:** Dán Gemini API Key lấy từ Google AI Studio → nhấn **Deploy**.
5. Sao chép địa chỉ Worker của bạn (dạng `https://ai-master-360-proxy.<tên-tài-khoản>.workers.dev`).
6. Mở **Trang Quản trị (`#quan-tri`) → Mục 8. CSDL Trực tuyến, Bảo mật & Sao lưu**:
   - Chọn chế độ **Cloudflare Worker Proxy**.
   - Dán URL Worker vào ô **URL Cloudflare Worker Proxy** → nhấn **Lưu cấu hình AI Proxy** → nhấn **Kiểm tra kết nối AI thực tế**.

---

## PHẦN B: KÍCH HOẠT THANH TOÁN VIETQR & WEBHOOK TỰ ĐỘNG MỞ KHÓA GÓI PRO

*(Chỉ thực hiện khi bạn đã kết nối Supabase ở Bước 2 và muốn mở bán sản phẩm số / gói thành viên tự động.)*

### Bước 1: Cấu hình mã VietQR chuẩn trong Trang Quản trị
1. Vào **Trang Quản trị (`#quan-tri`) → Mục 6. Sản phẩm số & Đơn hàng**.
2. Tích chọn **Hiển thị mã VietQR chuyển khoản trong Cửa hàng**, điền:
   - **Tên ngân hàng:** VD `MB Bank`
   - **Mã VietQR:** VD `MB`, `VCB`, `TCB`, `BIDV`, `ACB`, `VPB`, `ICB`
   - **Số tài khoản & Chủ tài khoản** → nhấn **Lưu cấu hình VietQR & Webhook**.
3. Trong **Cửa hàng (`#cua-hang`)**, mỗi đơn hàng sẽ tự sinh mã QR VietQR chuẩn có sẵn số tiền và nội dung chuyển khoản định danh **`AM360-XXXXXX`**.

### Bước 2: Triển khai Supabase Edge Function nhận Webhook Ngân hàng
1. Mã nguồn máy chủ đã chuẩn bị sẵn tại: `supabase/functions/payment-webhook/index.ts`.
2. Trên dự án Supabase của bạn, triển khai Edge Function tên `payment-webhook` và cài 3 biến bí mật trong **Edge Functions → Secrets**:
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY` *(chỉ đặt trong bí mật phía máy chủ Supabase)*
   - `PAYMENT_WEBHOOK_SECRET` *(chuỗi ngẫu nhiên bí mật do bạn tự tạo)*
3. Kết nối dịch vụ Webhook biến động số dư ngân hàng Việt Nam (như **SePay**, **Casso** hoặc **PayOS** — đều có gói miễn phí khởi đầu):
   - Trỏ **Webhook URL** về: `https://<project-ref>.supabase.co/functions/v1/payment-webhook`
   - Gắn Header `Authorization: Bearer <PAYMENT_WEBHOOK_SECRET>`.
4. Khi khách hàng quét mã VietQR chuyển khoản đúng nội dung `AM360-XXXXXX` và đủ số tiền, Edge Function sẽ tự động:
   - Xác thực `PAYMENT_WEBHOOK_SECRET`
   - Cập nhật bảng `public.orders` → `status = 'paid'`
   - Tự động nâng cấp tài khoản khách hàng trong `public.profiles` → `role = 'pro'` trong vài giây!
