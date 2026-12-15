# HƯỚNG DẪN TRIỂN KHAI AI MASTER 360 TRỰC TUYẾN LÊN GITHUB PAGES (MIỄN PHÍ)

Tài liệu này hướng dẫn chi tiết cho tài khoản GitHub **`thanhnhat9184-coder`** cách đưa toàn bộ website **AI MASTER 360** lên Internet hoàn toàn **miễn phí**, an toàn và cập nhật phiên bản mới mà **không làm thay đổi địa chỉ website**.

---

## 1. Tại sao AI MASTER 360 phù hợp 100% với GitHub Pages?

- Mã nguồn là **HTML5 + CSS3 + JavaScript ES Modules thuần** (không dùng React/Vite build, không cần máy chủ backend Node/PHP).
- Toàn bộ đường dẫn CSS, JS, hình ảnh đều là đường dẫn tương đối (`./...`) và điều hướng bằng **Hash Router (`#trang-chu`, `#giao-duc-so`, ...)** nên hoạt động hoàn hảo ở đường dẫn con `/edu-ai-pro/`.
- Miễn phí 100%, tự động cấp chứng chỉ bảo mật **HTTPS**, tốc độ tải nhanh toàn cầu.
- Khi cần lưu dữ liệu nhiều người dùng & đăng nhập Email/Google, chỉ cần kết nối thêm **Supabase (Gói Miễn phí)** theo tệp `docs/HUONG-DAN-KET-NOI-SUPABASE.md` — **không cần thuê thêm máy chủ**.

---

## 2. Bước 1: Tạo kho lưu trữ (Repository) trên GitHub

1. Truy cập [https://github.com/login](https://github.com/login) và đăng nhập tài khoản **`thanhnhat9184-coder`**.
2. Nhấn dấu **`+`** ở góc trên bên phải → chọn **New repository**.
3. Điền thông tin:
   - **Repository name:** `edu-ai-pro`
   - **Visibility:** Chọn **Public** *(GitHub Pages miễn phí cho kho Public)*.
   - **KHÔNG** tích chọn *Add a README file* hay *.gitignore* (vì dự án đã có sẵn đầy đủ).
4. Nhấn **Create repository**.

Địa chỉ website dự kiến sau khi kích hoạt sẽ là:
> **`https://thanhnhat9184-coder.github.io/edu-ai-pro/`**

*(Mẹo: Nếu bạn muốn địa chỉ gọn là `https://thanhnhat9184-coder.github.io/`, hãy đặt tên Repository là `thanhnhat9184-coder.github.io` thay vì `edu-ai-pro`.)*

---

## 3. Bước 2: Đăng nhập an toàn & Tải mã nguồn lên GitHub

Bạn có thể chọn **1 trong 2 cách** dưới đây (khuyến nghị **Cách A** nếu máy tính chưa cài Git):

### Cách A (Khuyên dùng – Trực quan, không cần gõ lệnh): Dùng GitHub Desktop
1. Tải và cài đặt **GitHub Desktop** miễn phí tại: [https://desktop.github.com/](https://desktop.github.com/)
2. Mở GitHub Desktop → chọn **Sign in to GitHub.com** → trình duyệt sẽ mở trang xác thực chính thức của GitHub (OAuth an toàn, không cần nhập mật khẩu vào ứng dụng ngoài) → xác nhận đăng nhập tài khoản **`thanhnhat9184-coder`**.
3. Trong GitHub Desktop:
   - Chọn **File → Add Local Repository...** → chọn thư mục dự án `edu-ai-pro` trên máy tính của bạn.
   - Nếu thông báo chưa phải kho Git, nhấn **create a repository** (giữ tên `edu-ai-pro`, bỏ trống Git Ignore vì đã có sẵn `.gitignore`).
   - Hoặc chọn **File → Clone Repository** → chọn kho `thanhnhat9184-coder/edu-ai-pro` mới tạo → copy toàn bộ tệp trong dự án `edu-ai-pro` (bao gồm cả `.github`, `.gitignore`, `.nojekyll`, `404.html`, `index.html`, `css/`, `js/`, `assets/`, `supabase/`, `docs/`, `README.md`) dán vào thư mục vừa clone.
4. Nhập mô tả ở ô **Summary** (ví dụ: `Phát hành AI MASTER 360 phiên bản 1.0`) → nhấn **Commit to main**.
5. Nhấn **Publish branch** (hoặc **Push origin**) ở thanh trên cùng để tải toàn bộ mã nguồn lên GitHub.

### Cách B (Dành cho người dùng dòng lệnh): Dùng Git CLI (Git for Windows)
1. Cài đặt **Git for Windows** tại: [https://git-scm.com/download/win](https://git-scm.com/download/win) (giữ mặc định **Git Credential Manager** để đăng nhập an toàn qua trình duyệt).
2. Mở **PowerShell** trong thư mục dự án `edu-ai-pro` và chạy lần lượt:
   ```powershell
   git init -b main
   git config user.name "thanhnhat9184-coder"
   git config user.email "email-github-cua-ban@example.com"
   git add .
   git commit -m "Phat hanh AI MASTER 360 phien ban 1.0"
   git remote add origin https://github.com/thanhnhat9184-coder/edu-ai-pro.git
   git push -u origin main
   ```
3. Khi cửa sổ **Git Credential Manager** hiện lên → chọn **Sign in with your browser** → xác nhận trên trình duyệt GitHub. *(Tuyệt đối không dùng mật khẩu tài khoản trong câu lệnh hay lưu Token vào tệp mã nguồn.)*

---

## 4. Bước 3: Kích hoạt website trực tuyến (GitHub Pages)

1. Mở kho lưu trữ `https://github.com/thanhnhat9184-coder/edu-ai-pro` trên trình duyệt.
2. Vào thẻ **Settings** (bánh răng) → ở cột menu bên trái chọn **Pages**.
3. Tại mục **Build and deployment → Source**:
   - Chọn **GitHub Actions** *(khuyên dùng — tự động sử dụng tệp `.github/workflows/deploy-pages.yml` đã cài sẵn)*, **HOẶC**
   - Chọn **Deploy from a branch** → Branch: `main` → Folder: `/ (root)` → nhấn **Save**.
4. Chuyển sang thẻ **Actions** trên GitHub để theo dõi quy trình **Triển khai AI MASTER 360 lên GitHub Pages** (thường mất khoảng 30–60 giây đến khi hiện dấu tích xanh).
5. Khi hoàn tất, mở liên kết chính thức:
   > **`https://thanhnhat9184-coder.github.io/edu-ai-pro/`**

---

## 5. Bước 4: Danh sách kiểm tra website sau khi triển khai trực tuyến

Sau khi mở `https://thanhnhat9184-coder.github.io/edu-ai-pro/`, kiểm tra nhanh 8 mục sau:
- [ ] Trang chủ hiển thị đầy đủ hình ảnh minh họa (`hero-ecosystem.jpg`, `edu-digital.jpg`, `admin-office.jpg`, `office-ai-school.jpg`, `ai-studio-resources.jpg`, `games-classroom.jpg`) và font **Times New Roman**.
- [ ] Thanh menu thả xuống (7 nhóm lớn) và nút Chế độ Sáng/Tối hoạt động mượt.
- [ ] Chuyển trang giữa `#giao-duc-so`, `#hanh-chinh`, `#tro-ly-van-phong-ai`, `#quan-tri-nha-truong`, `#tro-choi`, `#tien-ich-lop-hoc`, `#tai-khoan`, `#quan-tri` không bị lỗi 404.
- [ ] Nhấn `F12` → thẻ **Console** và **Network**: 0 lỗi đỏ JavaScript, 0 lỗi HTTP 404.
- [ ] Mở thử **Trình soạn thảo A4 (`#hanh-chinh`)** → xuất thử 1 tệp `.docx`.
- [ ] Mở thử **Trò chơi (`#tro-choi`)** → chạy thử Vòng quay may mắn & chế độ toàn màn hình.
- [ ] Kiểm tra trên điện thoại (hoặc giả lập `390px`): không tràn ngang, nút bấm rõ ràng.
- [ ] Nếu đã kết nối **Supabase**, vào **Supabase Dashboard → Authentication → URL Configuration**, bổ sung:
  - **Site URL:** `https://thanhnhat9184-coder.github.io/edu-ai-pro/`
  - **Redirect URLs:** `https://thanhnhat9184-coder.github.io/edu-ai-pro/**`

---

## 6. Bước 5: Cập nhật phiên bản mới mà KHÔNG thay đổi địa chỉ website

Địa chỉ `https://thanhnhat9184-coder.github.io/edu-ai-pro/` gắn cố định với kho lưu trữ `thanhnhat9184-coder/edu-ai-pro` và nhánh `main`. Vì vậy, mỗi khi bạn chỉnh sửa giao diện, thêm tính năng hay sửa lỗi trên máy tính:

- **Nếu dùng GitHub Desktop:**
  1. Mở GitHub Desktop → kiểm tra danh sách tệp thay đổi.
  2. Gõ mô tả ngắn (ví dụ: `Cập nhật bộ trò chơi mới`) → nhấn **Commit to main**.
  3. Nhấn **Push origin**.
- **Nếu dùng Git CLI:**
  ```powershell
  git add .
  git commit -m "Cap nhat tinh nang moi"
  git push origin main
  ```

Chỉ sau **30–60 giây**, GitHub Actions sẽ tự động cập nhật bản mới lên **đúng địa chỉ website cũ** mà không làm mất đường link đã chia sẻ cho giáo viên/học sinh! *(Mẹo: nhấn `Ctrl + F5` trên trình duyệt để nạp ngay phiên bản mới nhất nếu trình duyệt còn lưu bộ nhớ đệm cũ.)*

---

## 7. Đề xuất phương án nâng cấp Full-stack miễn phí (Khi cần thêm Backend / AI Proxy)

Hiện tại AI MASTER 360 chạy hoàn hảo trên **GitHub Pages (Miễn phí)**. Nếu sau này bạn muốn bổ sung tính năng cần máy chủ xử lý phía sau (ví dụ: gọi Gemini API qua Proxy giấu khóa bí mật hoặc thanh toán tự động qua Webhook ngân hàng), các nền tảng có **gói miễn phí** phù hợp nhất là:

| Nền tảng | Vai trò | Hạn mức miễn phí | Phù hợp khi nào? |
|---|---|---|---|
| **GitHub Pages + Supabase Free** *(Khuyên dùng)* | Web tĩnh + PostgreSQL + Auth Email/Google + Storage + RLS | Miễn phí không giới hạn băng thông hợp lý (Pages) + 500MB DB / 50K MAU (Supabase) | Phù hợp nhất ngay lúc này — dễ quản trị, 0 chi phí máy chủ. |
| **Cloudflare Pages + Cloudflare Workers** | Web tĩnh + Serverless API Proxy | Miễn phí không giới hạn băng thông Pages + 100.000 request Workers/ngày | Khi cần tạo API Proxy gọi Gemini/OpenAI mà không lộ API Key. |
| **Vercel (Hobby Plan)** | Frontend + Serverless Functions | Miễn phí cho dự án cá nhân | Khi mở rộng sang Next.js / API Node.js sau này. |
