/**
 * AI MASTER 360 - Mảng 8: KHÓA HỌC & VIDEO HƯỚNG DẪN (Hỗ trợ Admin Thêm · Sửa · Xóa · Hoàn tác trực tiếp)
 */
import { store } from '../store.js';
import { escapeHtml, openModal, showToast } from '../utils/ui.js';
import { isAppLinkAdmin, renderDomainAppSection, bindDomainAppSection } from '../components/domainAppHub.js';
import { renderDomainAudioSection, bindDomainAudioSection } from '../components/domainAudioHub.js';
import { openVideoModal, extractCleanUrl, wirePasteLinkInput } from '../utils/portalMedia.js';
import { undoManager } from '../utils/undoManager.js';

export function renderCoursesPage(container) {
  function openCourseEditModal(existing = null) {
    if (!isAppLinkAdmin()) {
      showToast('Chỉ Quản trị viên (Admin) mới có quyền thêm/sửa Khóa học!', 'error');
      return;
    }
    const isEdit = Boolean(existing);
    openModal({
      title: isEdit ? `Chỉnh sửa Khóa học: ${existing.title}` : 'Thêm Khóa học / Video tập huấn mới',
      size: 'lg',
      bodyHtml: `
        <form id="course-edit-form">
          <div class="grid-2">
            <div class="form-group">
              <label class="form-label">Tên khóa học *</label>
              <input type="text" id="ce-title" class="form-control" value="${escapeHtml(existing?.title || '')}" placeholder="VD: Ứng dụng AI soạn giáo án & thiết kế bài giảng" required />
            </div>
            <div class="form-group">
              <label class="form-label">Chuyên mục</label>
              <input type="text" id="ce-cat" class="form-control" value="${escapeHtml(existing?.category || 'Giáo dục số')}" placeholder="VD: Giáo dục số, Hành chính, AI đa phương tiện..." required />
            </div>
          </div>
          <div class="grid-2">
            <div class="form-group">
              <label class="form-label">Thời lượng</label>
              <input type="text" id="ce-dur" class="form-control" value="${escapeHtml(existing?.duration || '3 giờ')}" placeholder="VD: 3 giờ / 6 bài" />
            </div>
            <div class="form-group">
              <label class="form-label">Trạng thái phí</label>
              <select id="ce-paid" class="form-select">
                <option value="0" ${!existing?.isPaid ? 'selected' : ''}>Miễn phí</option>
                <option value="1" ${existing?.isPaid ? 'selected' : ''}>Khóa nâng cao / Trả phí</option>
              </select>
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Mô tả ngắn</label>
            <textarea id="ce-desc" class="form-textarea" style="min-height:70px;" placeholder="Mục tiêu và đối tượng phù hợp của khóa học..." required>${escapeHtml(existing?.desc || '')}</textarea>
          </div>
          <div class="form-group">
            <label class="form-label">Link Video hướng dẫn (YouTube · TikTok · Facebook · Google Drive)</label>
            <div class="flex gap-1">
              <input type="text" id="ce-video" class="form-control" value="${escapeHtml(existing?.videoUrl || '')}" placeholder="https://youtu.be/... | tiktok.com/@.../video/... | facebook.com/reel/..." autocomplete="off" />
              <button type="button" class="btn btn-gold btn-sm" id="ce-paste-video" style="white-space:nowrap;">📋 Dán</button>
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Danh sách bài học (mỗi bài 1 dòng)</label>
            <textarea id="ce-lessons" class="form-textarea" style="min-height:110px;" placeholder="Bài 1: Giới thiệu tổng quan&#10;Bài 2: Thực hành từng bước&#10;Bài 3: Hoàn thiện sản phẩm">${escapeHtml((existing?.lessons || []).join('\n'))}</textarea>
          </div>
          <div class="flex justify-end gap-2 mt-2">
            <button type="button" class="btn btn-secondary btn-sm" id="ce-cancel">← Quay lại</button>
            <button type="submit" class="btn btn-primary btn-sm">💾 ${isEdit ? 'Lưu thay đổi' : 'Thêm Khóa học ngay'}</button>
          </div>
        </form>
      `,
      onMount: (root, close) => {
        root.querySelector('#ce-cancel')?.addEventListener('click', close);
        wirePasteLinkInput(root.querySelector('#ce-video'), root.querySelector('#ce-paste-video'));
        root.querySelector('#course-edit-form')?.addEventListener('submit', (e) => {
          e.preventDefault();
          const lessons = root.querySelector('#ce-lessons').value.split('\n').map((l) => l.trim()).filter(Boolean);
          const vidUrl = extractCleanUrl(root.querySelector('#ce-video').value || '');
          const item = {
            id: existing?.id || ('course-' + Date.now()),
            title: root.querySelector('#ce-title').value.trim(),
            category: root.querySelector('#ce-cat').value.trim() || 'Giáo dục số',
            duration: root.querySelector('#ce-dur').value.trim() || '3 giờ',
            isPaid: root.querySelector('#ce-paid').value === '1',
            desc: root.querySelector('#ce-desc').value.trim(),
            videoUrl: vidUrl,
            lessons: lessons.length ? lessons : ['Bài mở đầu thực hành'],
            lessonsCount: lessons.length || 1
          };
          const prevSnap = existing ? JSON.parse(JSON.stringify(existing)) : null;
          store.update((s) => {
            if (!Array.isArray(s.courses)) s.courses = [];
            const idx = s.courses.findIndex((x) => x.id === item.id);
            if (idx >= 0) s.courses[idx] = item;
            else s.courses.unshift(item);
          });
          if (prevSnap) {
            undoManager.push({
              label: `Sửa Khóa học "${prevSnap.title}"`,
              restore: () => {
                store.update((s) => {
                  const idx = s.courses.findIndex((x) => x.id === prevSnap.id);
                  if (idx >= 0) s.courses[idx] = prevSnap;
                });
              }
            });
          }
          close();
          showToast(isEdit ? `Đã cập nhật Khóa học "${item.title}"!` : `Đã thêm Khóa học "${item.title}"!`, 'success');
          render();
        });
      }
    });
  }

  function render() {
    const admin = isAppLinkAdmin();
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
          ${admin ? `<button type="button" id="co-add-btn" class="btn btn-gold btn-sm">➕ Thêm Khóa học mới (Admin)</button>` : ''}
        </section>

        ${renderDomainAppSection({
          category: 'Khóa học',
          title: 'Kho Link App & Video Tập huấn ngoài — Khóa học',
          subtitle: 'Đường dẫn lớp học trực tuyến, playlist video YouTube, TikTok, Facebook và tài liệu tập huấn do Admin cập nhật.'
        })}

        ${renderDomainAudioSection({
          category: 'Khóa học',
          title: '🔊 Ô Audio / Podcast Hướng dẫn — Khóa học',
          subtitle: 'Tệp âm thanh tóm tắt bài học và hướng dẫn thực hành nghe nhanh trên điện thoại do Admin cập nhật.'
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

                <div>
                  <div class="flex gap-2 flex-wrap">
                    <button type="button" class="btn btn-primary btn-sm open-course-btn" data-cid="${escapeHtml(c.id)}" style="flex:1;">▶ Mở danh sách bài học</button>
                    ${c.videoUrl ? `<button type="button" class="btn btn-gold btn-sm co-watch-vid" data-cid="${escapeHtml(c.id)}">🎬 Xem Video</button>` : ''}
                  </div>
                  ${admin ? `
                    <div class="card-admin-ops">
                      <span style="font-size:12.5px;font-weight:700;color:#9A3412;">Admin:</span>
                      <button type="button" class="btn btn-ghost btn-sm co-edit" data-cid="${escapeHtml(c.id)}">✏️ Sửa</button>
                      <button type="button" class="btn btn-danger btn-sm co-del" data-cid="${escapeHtml(c.id)}">🗑️ Xóa</button>
                    </div>
                  ` : ''}
                </div>
              </article>
            `;
          }).join('')}
        </div>
      </div>
    `;

    bindDomainAppSection(container, { category: 'Khóa học', onChanged: render });
    bindDomainAudioSection(container, { category: 'Khóa học', onChanged: render });

    container.querySelector('#co-add-btn')?.addEventListener('click', () => openCourseEditModal(null));

    container.querySelectorAll('.co-watch-vid').forEach((b) => {
      b.addEventListener('click', () => {
        const c = courses.find((x) => x.id === b.dataset.cid);
        if (c?.videoUrl) openVideoModal({ title: c.title, videoUrl: c.videoUrl, desc: c.desc });
      });
    });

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
            ${course.videoUrl ? `<div class="mt-3"><button type="button" id="co-modal-play-vid" class="btn btn-gold">🎬 Phát Video hướng dẫn ngay</button></div>` : ''}
          `,
          onMount: (root) => {
            root.querySelector('#co-modal-play-vid')?.addEventListener('click', () => {
              openVideoModal({ title: course.title, videoUrl: course.videoUrl, desc: course.desc });
            });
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

    if (admin) {
      container.querySelectorAll('.co-edit').forEach((b) => {
        b.addEventListener('click', () => {
          const c = courses.find((x) => x.id === b.dataset.cid);
          if (c) openCourseEditModal(c);
        });
      });
      container.querySelectorAll('.co-del').forEach((b) => {
        b.addEventListener('click', () => {
          const c = courses.find((x) => x.id === b.dataset.cid);
          if (!c || !confirm(`Xóa Khóa học "${c.title}"?`)) return;
          const snap = JSON.parse(JSON.stringify(c));
          store.update((s) => { s.courses = (s.courses || []).filter((x) => x.id !== c.id); });
          undoManager.push({
            label: `Xóa Khóa học "${snap.title}"`,
            restore: () => { store.update((s) => { s.courses.unshift(snap); }); }
          });
          showToast(`Đã xóa Khóa học "${c.title}". Bấm "↩ Hoàn tác" nếu muốn khôi phục!`, 'info');
          render();
        });
      });
    }
  }

  render();
}
