# HƯỚNG DẪN TỪNG BƯỚC KẾT NỐI CƠ SỞ DỮ LIỆU & XÁC THỰC SUPABASE (GÓI MIỄN PHÍ) CHO AI MASTER 360

Tài liệu này hướng dẫn chủ website **AI MASTER 360** tự tạo tài khoản **Supabase (hạn mức miễn phí, không cần thẻ tín dụng, không tự tính phí)** và kết nối để:
- Đăng ký / đăng nhập bằng Email và Google OAuth.
- Phân quyền thực tế trên máy chủ (`Khách`, `Thành viên`, `Quản trị viên`) bằng **PostgreSQL Row-Level Security (RLS)**.
- Đồng bộ công cụ, học liệu, sản phẩm, bài viết tới **tất cả người truy cập** trên máy tính và điện thoại.
- Đồng bộ **Công cụ yêu thích, Lịch sử sử dụng, Sổ chủ nhiệm và Bản nháp NĐ 30** riêng tư theo từng tài khoản mà **không làm mất dữ liệu LocalStorage đang có**.

---

## Bước 1: Sao lưu dữ liệu LocalStorage hiện có (BẮT BUỘC trước khi chuyển đổi)
1. Mở website AI MASTER 360 tại `http://localhost:8080/#quan-tri`.
2. Nhấn nút **Sao lưu JSON** ở góc trên bên phải (hoặc vào mục **8. CSDL Trực tuyến, Bảo mật & Sao lưu → Tải tệp Sao lưu (.json)**).
3. Lưu tệp `edu-ai-pro-backup-YYYY-MM-DD.json` vào nơi an toàn. Quá trình kết nối Supabase giữ nguyên dữ liệu LocalStorage hiện có và chỉ đồng bộ bổ sung.

## Bước 2: Tạo tài khoản & dự án Supabase miễn phí
1. Truy cập https://supabase.com/ → chọn **Start your project** → đăng nhập bằng GitHub hoặc Email.
2. Nhấn **New Project**:
   - **Organization:** Tạo mới (chọn gói **Free – $0/month**).
   - **Project Name:** `edu-ai-pro`
   - **Database Password:** Đặt mật khẩu mạnh (ghi nhớ riêng, không dán vào mã nguồn web).
   - **Region:** Chọn **Southeast Asia (Singapore)** để tốc độ truy cập tại Việt Nam nhanh nhất.
3. Nhấn **Create new project** và chờ 1–2 phút để hệ thống khởi tạo.

## Bước 3: Khởi tạo toàn bộ bảng & Chính sách bảo mật (RLS)
1. Trong bảng điều khiển Supabase, chọn menu **SQL Editor** → **New query**.
2. Mở tệp `supabase/schema.sql` trong thư mục dự án AI MASTER 360, sao chép toàn bộ nội dung dán vào SQL Editor.
3. Nhấn **Run** (góc phải dưới). Hệ thống sẽ tạo đủ 11 bảng (`profiles`, `site_settings`, `categories`, `tools`, `resources`, `prompts`, `products`, `courses`, `articles`, `user_favorites`, `user_history`, `user_private_data`, `orders`) kèm toàn bộ chính sách bảo mật **Row-Level Security (RLS)**.

## Bước 4: Bật đăng nhập bắt buộc bằng Tài khoản Google (Google OAuth 2.0)

AI MASTER 360 đã được cấu hình **bắt buộc người dùng đăng nhập duy nhất bằng Tài khoản Google** (không cho phép tạo mật khẩu tự do hay đăng nhập giả lập cục bộ):

1. Vào **Supabase Dashboard → Authentication → Providers**:
   - **Tắt** `Email` (để máy chủ chỉ chấp nhận duy nhất đăng nhập bằng Google).
   - **Bật** công tắc **Google** và sao chép dòng **Callback URL** (dạng `https://<project-id>.supabase.co/auth/v1/callback`).
2. Vào [Google Cloud Console → APIs & Services → Credentials](https://console.cloud.google.com/apis/credentials):
   - Tạo **OAuth client ID** loại **Web application** (miễn phí).
   - Dán **Callback URL** của Supabase vào mục **Authorized redirect URIs**.
   - Sao chép **Client ID** và **Client Secret** dán vào cấu hình Google trên Supabase → nhấn **Save**.
3. Vào **Authentication → URL Configuration**:
   - **Site URL:** `https://thanhnhat9184-coder.github.io/edu-ai-pro/` (hoặc `http://localhost:8080` khi thử nghiệm cục bộ).
   - **Redirect URLs:** Thêm cả `https://thanhnhat9184-coder.github.io/edu-ai-pro/**` và `http://localhost:8080/**`.

## Bước 5: Lấy thông số kết nối an toàn (Chỉ dùng khóa công khai `anon`)
1. Vào **Project Settings → API**:
   - Sao chép **Project URL** (dạng `https://xxxx.supabase.co`).
   - Sao chép **Project API keys → `anon` `public`**.
   - **CẢNH BÁO BẢO MẬT:** **TUYỆT ĐỐI KHÔNG** sao chép hoặc dán khóa `service_role` (`secret`) vào mã nguồn hay trình duyệt!

## Bước 6: Kết nối vào AI MASTER 360 & Kiểm thử kết nối
1. Mở AI MASTER 360 → vào **Trang Quản trị (`#quan-tri`) → mục 8. CSDL Trực tuyến, Bảo mật & Sao lưu**.
2. Dán **Supabase Project URL** và **Supabase Anon Public Key** → nhấn **Lưu thông số kết nối CSDL**.
3. Nhấn **Kiểm tra kết nối Supabase thực tế**. Chỉ khi hệ thống báo xanh *"Kết nối Supabase thành công!"* thì kết nối mới hợp lệ.

## Bước 7: Đăng ký tài khoản chủ website & Cấp quyền Quản trị viên trên máy chủ
1. Vào trang **Tài khoản (`#tai-khoan`)** → chọn tab **Đăng ký tài khoản trực tuyến (Supabase)** và đăng ký bằng email chính thức của bạn.
2. Quay lại **Supabase Dashboard → SQL Editor → New query** và chạy đúng 1 dòng lệnh sau (thay bằng email bạn vừa đăng ký):
   ```sql
   update public.profiles set role = 'admin' where email = 'email-cua-ban@gmail.com';
   ```
3. Quay lại trang **Tài khoản (`#tai-khoan`)** trên AI MASTER 360 và đăng nhập lại → Vai trò máy chủ sẽ tự động hiển thị **`Quản trị viên (Xác thực Supabase)`**.

## Bước 8: Chuyển dữ liệu LocalStorage lên CSDL trực tuyến (Không mất dữ liệu cũ)
1. Tại **Trang Quản trị (`#quan-tri`) → mục 8**, nhấn **Sao lưu LocalStorage trước khi chuyển đổi**.
2. Nhấn **Đẩy dữ liệu LocalStorage lên Supabase** để đưa toàn bộ công cụ (kể cả `AI MASTER 360`), cấu hình thương hiệu, yêu thích và không gian riêng tư lên máy chủ trực tuyến.
3. Mở website trên một thiết bị khác (điện thoại hoặc trình duyệt ẩn danh) để kiểm chứng đồng bộ thực tế!
