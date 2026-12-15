# AI MASTER 360 – Hệ Sinh Thái Giáo Dục – Hành Chính – Công Nghệ AI

**Slogan:** *Kết nối tri thức – Lan tỏa sáng tạo – Kiến tạo tương lai số.*

- **Website trực tuyến (GitHub Pages):** `https://thanhnhat9184-coder.github.io/edu-ai-pro/` *(sau khi kích hoạt GitHub Pages)*
- **Tài khoản GitHub triển khai:** `thanhnhat9184-coder`

---

## 1. Kiến trúc kỹ thuật

- **Công nghệ:** **HTML5 + CSS3 + JavaScript ES Modules thuần (Vanilla JS)** kết hợp **Hash SPA Router** (`#trang-chu`, `#giao-duc-so`, `#hanh-chinh`, ...).
- **Không yêu cầu bước build (`npm run build` / Vite / React):** Toàn bộ 100% đường dẫn CSS, JS và hình ảnh đều là đường dẫn tương đối (`./css/...`, `./js/...`, `./assets/...`), sẵn sàng xuất bản trực tiếp lên **GitHub Pages (Miễn phí)** mà không cần máy chủ riêng.
- **Giao diện đồng bộ:**
  - **100% Font Times New Roman** chuẩn tiếng Việt trên toàn bộ website, trò chơi, trang quản trị và bản xem trước A4.
  - Bảng màu thương hiệu **Cam chủ đạo (`#C2410C`, `#EA580C`, `#F97316`, `#F59E0B`) – Kem sáng (`#FFF7ED`) – Trắng (`#FFFFFF`)**, hỗ trợ **Chế độ Sáng / Tối** và hiển thị chuẩn từ `390px` đến `1920px`.
- **Bảo mật & Chi phí bằng 0 mặc định:**
  - Không chứa mật khẩu quản trị công khai, không nhúng API Key bí mật, không tự kích hoạt dịch vụ trả phí.
  - Sẵn sàng kết nối tùy chọn với **Supabase (Gói Miễn phí)** để xác thực Email/Google, phân quyền Khách/Thành viên/Quản trị viên bằng **PostgreSQL Row-Level Security (RLS)** và đồng bộ đa thiết bị PC ↔ Điện thoại.

---

## 2. Các phân hệ chính

1. **Giáo dục số (`#giao-duc-so`):** 15 Trợ lý giáo viên, Tạo đề thi & Ma trận Công văn 7991 (kiểm tra tổng 10 điểm + đảo đề), Thiết kế bài giảng, Góc Mầm non, Sổ Giáo viên chủ nhiệm.
2. **Trò chơi giáo dục (`#tro-choi`):** 14 trò chơi tương tác chạy trực tiếp trên trình duyệt (*Vòng quay may mắn, Đua vịt, Gọi tên ngẫu nhiên, Rung chuông vàng, Ai là triệu phú, Kéo co kiến thức, Ô chữ bí mật, Mảnh ghép kỳ diệu, Bức tranh sau tấm màn, Hộp quà bất ngờ, Cuộc đua ngôi sao, Mở cửa hang bí mật, Hái hoa dân chủ, Đua xe kiến thức*) kèm âm thanh Web Audio, pháo hoa, toàn màn hình thật, lưu/nhập bộ câu hỏi JSON và không tự mở đáp án khi hết giờ.
3. **Tiện ích lớp học (`#tien-ich-lop-hoc`):** Đồng hồ đếm ngược, Chia nhóm tự động, Bảng điểm thi đua, Xúc xắc điện tử, Hiệu lệnh lớp học, Đèn giao thông, Bảng viết điện tử, Sơ đồ chỗ ngồi, Thời khóa biểu, Flashcard và Tạo mã QR SVG.
4. **Hành chính – Văn phòng (`#hanh-chinh`):** Trình soạn thảo văn bản A4 hai cột chuẩn **Nghị định 30/2020/NĐ-CP**, 22 mẫu văn bản hành chính, xuất tệp **Word `.docx` thật** (OOXML), in/lưu PDF, lưu mẫu & bản nháp, Thư ký cuộc họp và Kho văn bản pháp luật.
5. **Trợ lý Văn phòng AI (`#tro-ly-van-phong-ai`) & Quản trị Nhà trường (`#quan-tri-nha-truong`):** 10 quy trình tham mưu – rà soát – xử lý văn bản đến – tổng hợp báo cáo – Excel – quản lý công việc cùng 8 phân hệ quản trị chuyên môn, nhân sự, thi đua khen thưởng, kiểm định chất lượng và cơ sở vật chất.
6. **Công cụ AI (`#cong-cu-ai`), Kho học liệu (`#kho-hoc-lieu`), Prompt & Skill (`#kho-prompt-skill`), Khóa học (`#khoa-hoc`), Cửa hàng (`#cua-hang`).**
7. **Tài khoản (`#tai-khoan`) & Trang Quản trị Trung tâm (`#quan-tri`):** Quản trị không cần lập trình đủ 15 nhóm chức năng, biểu mẫu đăng công cụ đầy đủ (`AI MASTER 360`), khóa bảo mật SHA-256 cục bộ, sao lưu/khôi phục JSON và bảng kết nối Supabase RLS.

---

## 3. Chạy thử trên máy tính cục bộ

### Cách 1: Nhấp đúp tệp khởi động nhanh (Windows)
Mở tệp `start-edu-ai-pro.bat` trong thư mục dự án, sau đó truy cập `http://localhost:8080`.

### Cách 2: Chạy bằng Python
```powershell
python -m http.server 8080
```
Mở trình duyệt tại `http://localhost:8080`.

*(Lưu ý: Do sử dụng JavaScript ES Modules, vui lòng mở qua máy chủ cục bộ `http://localhost:8080` hoặc GitHub Pages thay vì mở trực tiếp qua giao thức `file://`.)*

---

## 4. Triển khai trực tuyến miễn phí (GitHub Pages)

Dự án đã tích hợp sẵn tệp cấu hình triển khai tự động:
- `.nojekyll` – phục vụ tệp tĩnh nguyên bản trên GitHub Pages.
- `404.html` – tự động điều hướng về Trang chủ khi sai đường dẫn.
- `.gitignore` – ngăn tải nhầm tệp cấu hình riêng tư và bản sao lưu JSON.
- `.github/workflows/deploy-pages.yml` – tự động xuất bản mỗi khi đẩy bản cập nhật mới lên nhánh `main`.

Xem hướng dẫn từng bước đăng nhập GitHub, tải mã nguồn, bật GitHub Pages và cập nhật phiên bản mới mà **không đổi địa chỉ website** tại:
- `docs/HUONG-DAN-TRIEN-KHAI-GITHUB-PAGES.md`

---

## 5. Nâng cấp CSDL Trực tuyến & Xác thực (Tùy chọn – Miễn phí)

Khi muốn đồng bộ dữ liệu nhiều người dùng và bảo vệ Trang Quản trị trên máy chủ:
- Xem hướng dẫn 8 bước chi tiết tại: `docs/HUONG-DAN-KET-NOI-SUPABASE.md`
- Tệp khởi tạo 13 bảng PostgreSQL & chính sách RLS: `supabase/schema.sql`
- Mẫu cấu hình công khai an toàn: `js/config.example.js`
