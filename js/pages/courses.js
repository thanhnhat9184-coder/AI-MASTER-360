/**
 * AI MASTER 360 - Mảng 8: KHÓA HỌC & VIDEO HƯỚNG DẪN
 */
import { store } from '../store.js';
import { escapeHtml, openModal, showToast } from '../utils/ui.js';
import { isAppLinkAdmin, renderDomainAppSection, bindDomainAppSection } from '../components/domainAppHub.js';

export function renderCoursesPage(container) {
  function render() {
    const state = store.getState();
    const courses = state.courses || [];
    const progress = state.courseProgress || {};

    container.innerHTML = `
      <div class="container">
        <section class="page-banner">
          <div>
            <h1>🎓 KHÓA HỌC TRỰC TUYẾN & VIDEO HƯỚNG DẪN</h1>
            <p>Thực hành ứng dụng AI, ChatGPT, Gemini, Google AI Studio, PowerPoint, Canva, Tạo trò chơi HTML, Văn bản hành chính và Chuyển đổi số nhà trường.</p>
          </div>
          ${isAppLinkAdmin() ? `<a href="#quan-tri" class="btn btn-gold btn-sm">➕ Quản lý khóa học (Admin)</a>` : ''}
        </section>

        ${renderDomainAppSection({
          category: 'Khóa học',
          title: 'Kho Link App & Video Tập huấn ngoài — Khóa học',
          subtitle: 'Đường dẫn lớp học trực tuyến, playlist video YouTube, Zoom/Meet và tài liệu tập huấn do Admin cập nhật.'
        })}

        <div class="notice notice-info">
          📘 <strong>Tiến độ học tập:</strong> Khi bạn đánh dấu hoàn thành từng bài học, tiến độ được lưu tự động trên thiết bị này. Các khóa học trả phí chỉ mở đăng ký trực tuyến sau khi chủ website cấu hình thanh toán hợp lệ.
        </div>

        <div class="grid-2">
          ${courses.map((c) => {
            const doneMap = progress[c.id] || {};
            const lessons = c.lessons || [];
            const doneCount = lessons.filter((_, idx) => doneMap[idx]).length;
            const pct = lessons.length ? Math.round((doneCount / lessons.length) * 100) : 0;

            return `
              <article class="card card-hover" style="display:flex;flex-direction:column;justify-content:space-between;">
                <div>
                  <div class="flex justify-between items-center flex-wrap gap-1 mb-1">
                    <span class="badge badge-featured">${escapeHtml(c.category)}</span>
                    <div class="flex gap-1">
                      <span class="badge ${c.isPaid ? 'badge-pro' : 'badge-free'}">${c.isPaid ? 'Khóa nâng cao' : 'Miễn phí'}</span>
                      <span class="badge badge-new">⏱ ${escapeHtml(c.duration || '3 giờ')}</span>
                    </div>
                  </div>
                  <h3 style="color:var(--orange-700);margin:8px 0 6px;">${escapeHtml(c.title)}</h3>
                  <p style="font-size:16.5px;color:var(--text-secondary);">${escapeHtml(c.desc)}</p>

                  <div class="mb-2">
                    <div class="flex justify-between" style="font-size:15px;">
                      <span>Tiến độ hoàn thành</span>
                      <strong>${doneCount}/${lessons.length} bài (${pct}%)</strong>
                    </div>
                    <div style="height:10px;background:var(--surface-alt);border-radius:99px;overflow:hidden;border:1px solid var(--border-soft);margin-top:4px;">
                      <div style="height:100%;width:${pct}%;background:var(--gradient-brand);"></div>
                    </div>
                  </div>
                </div>

                <div class="flex gap-2">
                  <button type="button" class="btn btn-primary btn-sm open-course-btn" data-cid="${escapeHtml(c.id)}" style="flex:1;">▶ Mở danh sách bài học</button>
                </div>
              </article>
            `;
          }).join('')}
        </div>
      </div>
    `;

    bindDomainAppSection(container, { category: 'Khóa học', onChanged: render });

    container.querySelectorAll('.open-course-btn').forEach((b) => {
      b.addEventListener('click', () => {
        const course = courses.find((x) => x.id === b.dataset.cid);
        if (!course) return;
        const doneMap = progress[course.id] || {};
        openModal({
          title: `🎓 ${course.title}`,
          size: 'xl',
          bodyHtml: `
            <p>${escapeHtml(course.desc)}</p>
            ${course.isPaid ? `<div class="notice notice-warning">💳 Đây là khóa học nâng cao. Vui lòng xem thông tin kích hoạt hoặc liên hệ chủ website trong mục Cửa hàng / Hướng dẫn (không tự động mở khóa khi chưa đối soát thanh toán).</div>` : ''}
            <h4 style="color:var(--orange-700);">Nội dung bài học (Đánh dấu đã học để lưu tiến độ):</h4>
            <div style="display:flex;flex-direction:column;gap:8px;margin-top:10px;">
              ${(course.lessons || []).map((ls, idx) => `
                <label class="card-soft flex items-center gap-2" style="padding:12px;cursor:pointer;">
                  <input type="checkbox" class="lesson-chk" data-idx="${idx}" ${doneMap[idx] ? 'checked' : ''} style="width:20px;height:20px;" />
                  <span style="font-weight:700;">Bài ${idx + 1}: ${escapeHtml(ls)}</span>
                </label>
              `).join('')}
            </div>
            ${course.videoUrl ? `<div class="mt-3"><a href="${escapeHtml(course.videoUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-gold">▶️ Xem video bài giảng YouTube</a></div>` : ''}
          `,
          onMount: (root) => {
            root.querySelectorAll('.lesson-chk').forEach((chk) => {
              chk.addEventListener('change', () => {
                store.update((s) => {
                  if (!s.courseProgress[course.id]) s.courseProgress[course.id] = {};
                  s.courseProgress[course.id][chk.dataset.idx] = chk.checked;
                });
                showToast('Đã cập nhật tiến độ học tập!', 'success');
                render();
              });
            });
          }
        });
      });
    });
  }

  render();
}
