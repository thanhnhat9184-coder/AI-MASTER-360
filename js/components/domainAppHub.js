/**
 * AI MASTER 360 - KHO LINK APP THEO LĨNH VỰC (CHỈ QUẢN TRỊ VIÊN MỚI CÓ QUYỀN TẢI LÊN)
 * - Hiển thị tại mọi lĩnh vực & kho chuyên mục (Giáo dục số, Hành chính, Trợ lý Văn phòng AI,
 *   Quản trị nhà trường, Công cụ AI, Trò chơi, Tiện ích lớp học, Kho Học liệu, Kho Prompt & Skill,
 *   Khóa học, Cửa hàng và Trang chủ).
 * - Chỉ tài khoản Admin hợp lệ (Google OAuth + quyền admin từ Supabase RLS) mới thấy nút
 *   "+ Tải Link App lên mục này", Sửa, Ẩn/Hiện và Xóa.
 * - Mọi Link App xuất bản tự động đồng bộ lên Supabase (bảng public.tools), xuất hiện đồng thời
 *   tại đúng lĩnh vực đó, Bìa Trang chủ (#sec-cover-hub) và Trung tâm Thông báo thực (🔔).
 */
import { store } from '../store.js';
import { renderToolCard, bindToolCardEvents } from './toolCard.js';
import { supabaseService } from '../services/supabaseClient.js';
import { notificationFeed } from '../services/notificationFeed.js';
import { resourceStorage } from '../services/resourceStorage.js';
import { getVideoEmbedInfo, extractCleanUrl, wirePasteLinkInput } from '../utils/portalMedia.js';
import { escapeHtml, openModal, showToast } from '../utils/ui.js';
import { iconSvg } from '../utils/icons.js';
import { undoManager } from '../utils/undoManager.js';
import { CATEGORY_HASHTAGS } from '../data/catalog.js';

export const APP_DOMAIN_CATEGORIES = [
  'Giáo dục số',
  'Hành chính',
  'Trợ lý Văn phòng AI',
  'Quản trị nhà trường',
  'Công cụ AI',
  'Trò chơi',
  'Tiện ích lớp học',
  'Kho Học liệu & Video',
  'Kho Prompt & Skill',
  'Khóa học',
  'Cửa hàng'
];

const DOMAIN_HINTS = {
  'Giáo dục số': {
    name: 'VD: Trợ lý Soạn Giáo án GDPT 2018 / Tạo đề CV 7991',
    url: 'VD: https://aistudio.google.com/... hoặc canva.com/...',
    desc: 'VD: Hỗ trợ giáo viên Mầm non – THPT soạn kế hoạch bài dạy, phiếu học tập, ma trận đề thi...'
  },
  'Hành chính': {
    name: 'VD: App Tra cứu Văn bản & Mẫu thể thức NĐ 30/2020/NĐ-CP',
    url: 'VD: https://vbpl.vn/... hoặc đường dẫn Web App hành chính',
    desc: 'VD: Hỗ trợ cán bộ văn thư, công chức soạn công văn, tờ trình, quyết định đúng thể thức NĐ 30...'
  },
  'Trợ lý Văn phòng AI': {
    name: 'VD: Trợ lý Tham mưu Văn bản & Tổng hợp Báo cáo AI',
    url: 'VD: https://aistudio.google.com/... hoặc gemini.google.com/gem/...',
    desc: 'VD: Hỗ trợ bóc tách văn bản đến, tổng hợp số liệu Excel, viết báo cáo và thư ký cuộc họp...'
  },
  'Quản trị nhà trường': {
    name: 'VD: Hệ thống Lịch công tác tuần & Sổ Văn thư Ban Giám hiệu',
    url: 'VD: https://docs.google.com/spreadsheets/... hoặc Web App quản trị',
    desc: 'VD: Hỗ trợ Ban Giám hiệu, Tổ chuyên môn theo dõi kế hoạch năm học, nhân sự và kiểm định...'
  },
  'Công cụ AI': {
    name: 'VD: Google AI Studio / Canva AI / Tạo ảnh & Video bài giảng',
    url: 'VD: https://aistudio.google.com/... hoặc labs.google/...',
    desc: 'VD: Công cụ AI hỗ trợ tạo hình ảnh minh họa, video hoạt hình, âm thanh thuyết minh cho tiết dạy...'
  },
  'Trò chơi': {
    name: 'VD: Game Wordwall / Quizizz – Ôn tập kiến thức lớp học',
    url: 'VD: https://wordwall.net/... hoặc quizizz.com/...',
    desc: 'VD: Trò chơi tương tác chiếu bảng hoặc học sinh quét Mã QR tham gia ngay trên điện thoại...'
  },
  'Tiện ích lớp học': {
    name: 'VD: Bảng điểm danh thông minh / Đồng hồ bấm giờ nhóm',
    url: 'VD: https://classroomscreen.com/... hoặc Web App tiện ích lớp',
    desc: 'VD: Tiện ích mở là dùng ngay hỗ trợ quản lý nề nếp, chia nhóm, chấm điểm thi đua trong tiết học...'
  },
  'Kho Học liệu & Video': {
    name: 'VD: Thư mục Google Drive Học liệu Mầm non – THPT đầy đủ',
    url: 'VD: https://drive.google.com/drive/folders/...',
    desc: 'VD: Kho học liệu số chia sẻ qua đường dẫn Google Drive, Canva, YouTube kèm Mã QR quét nhanh...'
  },
  'Kho Prompt & Skill': {
    name: 'VD: Gemini Gem Soạn Giáo án 5512 / Prompt Viết SKKN chuẩn',
    url: 'VD: https://gemini.google.com/gem/... hoặc docs.google.com/...',
    desc: 'VD: Bộ câu lệnh (Prompt) và Trợ lý Gem đóng gói sẵn giúp tối ưu kết quả AI chỉ với 1 chạm...'
  },
  'Khóa học': {
    name: 'VD: Khóa tập huấn Ứng dụng AI trong giảng dạy & Quản trị',
    url: 'VD: https://youtube.com/playlist?list=... hoặc meet.google.com/...',
    desc: 'VD: Chuỗi video hướng dẫn thực hành từng bước từ cơ bản đến nâng cao cho giáo viên & cán bộ...'
  },
  'Cửa hàng': {
    name: 'VD: Bộ Tài nguyên Số / Template PowerPoint tương tác trọn bộ',
    url: 'VD: https://drive.google.com/... hoặc đường dẫn xem mẫu sản phẩm',
    desc: 'VD: Sản phẩm số chọn lọc, xem trước mẫu thực tế rõ ràng trước khi đăng ký sở hữu...'
  }
};

function getDomainHint(cat) {
  return DOMAIN_HINTS[cat] || DOMAIN_HINTS['Giáo dục số'];
}

export function isAppLinkAdmin() {
  const user = store.getState().user;
  if (!user || !user.signedIn || user.role !== 'admin') return false;
  if (supabaseService.isConfigured() && user.authSource !== 'supabase') return false;
  return true;
}

function normalizeUrlInput(raw) {
  return extractCleanUrl(raw);
}

export function matchesDomainCategory(tool, category) {
  if (!category || category === 'Tất cả') return true;
  const tc = (tool.category || '').trim().toLowerCase();
  const target = category.trim().toLowerCase();
  if (tc === target) return true;
  if (target === 'trò chơi') return tc.includes('trò chơi');
  if (target === 'tiện ích lớp học') return tc.includes('tiện ích') || tc.includes('lớp học');
  if (target === 'kho học liệu & video') return tc.includes('học liệu') || tc.includes('tài nguyên') || tc.includes('video');
  if (target === 'kho prompt & skill') return tc.includes('prompt') || tc.includes('skill');
  if (target === 'khóa học') return tc.includes('khóa học');
  if (target === 'cửa hàng') return tc.includes('cửa hàng') || tc.includes('sản phẩm');
  return tc.includes(target);
}

function normalizeToolForCard(t) {
  const extUrl = t.websiteUrl || t.aiStudioUrl || t.driveUrl || t.youtubeUrl || t.externalUrl || '';
  return {
    ...t,
    badges: [t.accessType === 'paid' ? 'Trả phí' : 'Miễn phí', t.status === 'draft' ? 'Bản nháp' : (t.status === 'hidden' ? 'Đã ẩn' : 'App Link')],
    mode: t.htmlContent ? 'browser' : (extUrl ? 'external' : 'browser'),
    externalUrl: extUrl,
    toolKind: t.htmlContent ? 'html-file' : (extUrl ? 'external-link' : 'internal')
  };
}

function compressImageDataUrl(file, maxEdge = 480) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Không thể đọc tệp ảnh.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => resolve(String(reader.result || ''));
      img.onload = () => {
        const scale = Math.min(1, maxEdge / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.84));
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}

export function openAdminAppLinkModal({ presetCategory = 'Giáo dục số', editingTool = null, onSaved = null } = {}) {
  if (!isAppLinkAdmin()) {
    showToast('Chỉ Quản trị viên (Admin) mới có quyền tải Link App lên hệ thống!', 'error', 4500);
    return;
  }

  const isEdit = Boolean(editingTool);
  const initCat = editingTool?.category || (APP_DOMAIN_CATEGORIES.includes(presetCategory) ? presetCategory : 'Giáo dục số');
  const initHint = getDomainHint(initCat);
  const initUrl = editingTool?.websiteUrl || editingTool?.aiStudioUrl || editingTool?.driveUrl || editingTool?.externalUrl || '';
  const initVideoUrl = editingTool?.youtubeUrl || editingTool?.videoUrl || '';
  const initAudioUrl = editingTool?.audioUrl || '';
  let avatarData = editingTool?.avatarUrl || '';
  let qrData = editingTool?.qrImageUrl || '';
  let uploadedVideoMeta = editingTool?.videoFileMeta ? { ...editingTool.videoFileMeta } : null;
  let uploadedAudioMeta = editingTool?.audioFileMeta ? { ...editingTool.audioFileMeta } : null;

  openModal({
    title: isEdit ? `Chỉnh sửa Link App: ${editingTool.name}` : `Đăng Link App mới vào "${initCat}"`,
    size: 'lg',
    bodyHtml: `
      <div class="notice notice-info mb-3" style="font-size:15px;">
        <strong>Quyền Quản trị viên (Admin):</strong> Dán đường dẫn Web App, Google AI Studio, Canva, Google Drive, Wordwall, Quizizz hoặc Video. Hệ thống tự tạo <strong>Mã QR quét nhanh</strong> và tự động đồng bộ lên <strong>Supabase</strong> cho mọi thiết bị.
      </div>
      <form id="admin-applink-form">
        <div class="grid-2">
          <div class="form-group">
            <label class="form-label">Tên Ứng dụng / Link App *</label>
            <input type="text" id="aal-name" class="form-control" value="${escapeHtml(editingTool?.name || '')}" placeholder="${escapeHtml(initHint.name)}" required />
          </div>
          <div class="form-group">
            <label class="form-label">Hiển thị tại Lĩnh vực / Kho *</label>
            <select id="aal-category" class="form-select">
              ${APP_DOMAIN_CATEGORIES.map((c) => `<option value="${escapeHtml(c)}" ${initCat === c ? 'selected' : ''}>${escapeHtml(c)}</option>`).join('')}
            </select>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Đường dẫn Link App chính (URL) *</label>
          <div class="flex gap-1">
            <input type="text" id="aal-url" class="form-control" value="${escapeHtml(initUrl)}" placeholder="${escapeHtml(initHint.url)}" autocomplete="off" required />
            <button type="button" class="btn btn-gold btn-sm" id="aal-paste-url" style="white-space:nowrap;">📋 Dán Link</button>
          </div>
          <small class="text-muted" style="font-size:13px;">Hỗ trợ nhấn Ctrl+V, chuột phải → Dán hoặc bấm nút <strong>📋 Dán Link</strong> (tự động lọc URL chuẩn từ Zalo/Facebook/TikTok/Drive).</small>
        </div>

        <div class="form-group">
          <label class="form-label">Mô tả ngắn công dụng (1–2 dòng)</label>
          <textarea id="aal-desc" class="form-textarea" style="min-height:74px;" placeholder="${escapeHtml(initHint.desc)}">${escapeHtml(editingTool?.desc || '')}</textarea>
        </div>

        <div class="form-group">
          <label class="form-label">Thẻ #Hashtag lọc nhanh (chọn nhanh hoặc tự gõ, cách nhau bởi dấu phẩy)</label>
          <input type="text" id="aal-tags" class="form-control" value="${escapeHtml((Array.isArray(editingTool?.tags) ? editingTool.tags : []).join(', '))}" placeholder="VD: #Giáo án 5512/2345, #Năng lực số, #Hiệu trưởng..." />
          <div id="aal-tag-suggestions" class="flex flex-wrap gap-1 mt-1"></div>
        </div>

        <!-- KHUNG VIDEO HƯỚNG DẪN SỬ DỤNG (TẢI FILE VIDEO HOẶC DÁN LINK YOUTUBE / TIKTOK / FACEBOOK) -->
        <div class="card-soft mb-3" style="border:2px dashed var(--orange-500);border-radius:14px;background:#FFF7ED;padding:14px;">
          <div class="flex justify-between items-center flex-wrap gap-1 mb-2">
            <strong style="color:var(--orange-700);font-size:16px;">${iconSvg('video', 17)} Video hướng dẫn sử dụng (Giúp người dùng biết cách dùng App)</strong>
            <span id="aal-vid-badge" class="badge badge-featured" style="font-size:13px;">YouTube · TikTok · Facebook · MP4/WebM</span>
          </div>

          <div class="form-group" style="margin-bottom:10px;">
            <label class="form-label">Cách 1: Dán link Video hướng dẫn (YouTube, TikTok, Facebook Video/Reels, Google Drive...)</label>
            <div class="flex gap-1">
              <input type="text" id="aal-video" class="form-control" value="${escapeHtml(initVideoUrl)}" placeholder="VD: https://youtu.be/... | https://tiktok.com/@.../video/... | https://facebook.com/reel/..." autocomplete="off" />
              <button type="button" class="btn btn-gold btn-sm" id="aal-paste-video" style="white-space:nowrap;">📋 Dán</button>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-2">
            <label class="btn btn-gold btn-sm" style="cursor:pointer;margin:0;">
              ${iconSvg('upload', 15)} Cách 2: Tải tệp Video từ máy (.mp4, .webm ≤ 50MB)
              <input type="file" id="aal-video-file" accept="video/mp4,video/webm,.mp4,.webm" style="display:none;" />
            </label>
            <button type="button" id="aal-vid-preview-btn" class="btn btn-secondary btn-sm" style="${initVideoUrl || uploadedVideoMeta ? '' : 'display:none;'}">${iconSvg('play', 14)} Xem thử Video</button>
            <button type="button" id="aal-vid-clear-btn" class="btn btn-ghost btn-sm" style="${uploadedVideoMeta ? '' : 'display:none;'}">✕ Gỡ tệp video</button>
          </div>

          <div id="aal-vid-prog-wrap" style="display:none;margin-top:8px;">
            <div class="flex justify-between" style="font-size:13.5px;font-weight:700;color:var(--orange-700);margin-bottom:3px;">
              <span id="aal-vid-prog-txt">Đang tải video hướng dẫn...</span>
              <span id="aal-vid-prog-pct">0%</span>
            </div>
            <div style="height:8px;border-radius:99px;background:#FFEDD5;overflow:hidden;">
              <div id="aal-vid-prog-bar" style="height:100%;width:0%;background:linear-gradient(90deg,#EA580C,#F59E0B);transition:width 0.15s;"></div>
            </div>
          </div>

          <div id="aal-video-note" class="text-muted mt-1" style="font-size:13.5px;">
            ${uploadedVideoMeta
              ? `✓ Đã gắn tệp video: <strong>${escapeHtml(uploadedVideoMeta.name)}</strong> (${escapeHtml(uploadedVideoMeta.sizeLabel || '')})${uploadedVideoMeta.storage === 'supabase' ? ' · ☁ Đã đồng bộ Cloud' : ' · 💾 Lưu cục bộ'}.`
              : 'Hỗ trợ tự nhận diện link YouTube, TikTok, Facebook Reels/Video, Google Drive hoặc tải trực tiếp video MP4/WebM từ máy tính.'}
          </div>
        </div>

        <!-- KHUNG ÂM THANH / NHẠC NỀN / THUYẾT MINH ĐI KÈM (TÙY CHỌN – MP3 / WAV / LINK) -->
        <div class="card-soft mb-3" style="border:1.5px dashed #F59E0B;border-radius:14px;background:#FFFBEB;padding:13px;">
          <div class="flex justify-between items-center flex-wrap gap-1 mb-2">
            <strong style="color:#B45309;font-size:15.5px;">${iconSvg('volume2', 16)} Ô Âm thanh / Nhạc nền / Thuyết minh (Tùy chọn cho App cần âm thanh)</strong>
            <span class="badge badge-free" style="font-size:12.5px;">MP3 · WAV · Google Drive Audio</span>
          </div>
          <div class="form-group" style="margin-bottom:8px;">
            <div class="flex gap-1">
              <input type="text" id="aal-audio" class="form-control" value="${escapeHtml(initAudioUrl)}" placeholder="Dán link âm thanh (.mp3 / .wav / Google Drive Audio) hoặc tải tệp bên dưới..." autocomplete="off" />
              <button type="button" class="btn btn-gold btn-sm" id="aal-paste-audio" style="white-space:nowrap;">📋 Dán</button>
            </div>
          </div>
          <div id="aal-inline-aud-preview" style="display:none;margin-bottom:8px;"></div>
          <div class="flex flex-wrap items-center gap-2">
            <label class="btn btn-secondary btn-sm" style="cursor:pointer;margin:0;">
              ${iconSvg('upload', 14)} Tải tệp Âm thanh (.mp3, .wav)
              <input type="file" id="aal-audio-file" accept="audio/mpeg,audio/wav,.mp3,.wav" style="display:none;" />
            </label>
            <button type="button" id="aal-aud-preview-btn" class="btn btn-gold btn-sm" style="${initAudioUrl || uploadedAudioMeta ? '' : 'display:none;'}">${iconSvg('play', 14)} Nghe thử</button>
            <button type="button" id="aal-aud-clear-btn" class="btn btn-ghost btn-sm" style="${uploadedAudioMeta ? '' : 'display:none;'}">✕ Gỡ âm thanh</button>
          </div>
          <div id="aal-audio-note" class="text-muted mt-1" style="font-size:13px;">
            ${uploadedAudioMeta ? `✓ Đã gắn âm thanh: <strong>${escapeHtml(uploadedAudioMeta.name)}</strong> (${escapeHtml(uploadedAudioMeta.sizeLabel || '')}).` : 'Phù hợp cho Trò chơi, Mầm non, Tiếng Anh, Bài giảng có lời đọc hoặc nhạc nền.'}
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Ảnh đại diện / Icon (dán URL hoặc chọn ảnh)</label>
          <div class="flex gap-1">
            <input type="text" id="aal-avatar-url" class="form-control" value="${escapeHtml(avatarData && !avatarData.startsWith('data:') ? avatarData : '')}" placeholder="Để trống dùng icon chuẩn" />
            <label class="btn btn-secondary btn-sm" style="cursor:pointer;white-space:nowrap;margin:0;">
              Chọn ảnh
              <input type="file" id="aal-avatar-file" accept="image/*" style="display:none;" />
            </label>
          </div>
          <div id="aal-avatar-note" class="text-muted" style="font-size:13px;margin-top:3px;">${avatarData?.startsWith('data:') ? '✓ Đang dùng ảnh tải lên từ máy.' : ''}</div>
        </div>

        <div class="grid-3">
          <div class="form-group">
            <label class="form-label">Quyền truy cập</label>
            <select id="aal-access" class="form-select">
              <option value="free" ${(editingTool?.accessType || 'free') !== 'paid' ? 'selected' : ''}>Miễn phí</option>
              <option value="paid" ${editingTool?.accessType === 'paid' ? 'selected' : ''}>Trả phí / Nâng cao</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Giá bán (VNĐ – nếu trả phí)</label>
            <input type="number" id="aal-price" class="form-control" min="0" step="1000" value="${Number(editingTool?.price || 0)}" />
          </div>
          <div class="form-group">
            <label class="form-label">Trạng thái hiển thị</label>
            <select id="aal-status" class="form-select">
              <option value="published" ${(editingTool?.status || 'published') === 'published' ? 'selected' : ''}>Xuất bản ngay (Công khai)</option>
              <option value="draft" ${editingTool?.status === 'draft' ? 'selected' : ''}>Lưu bản nháp (Chỉ Admin thấy)</option>
            </select>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Ảnh Mã QR riêng (tùy chọn – nếu bỏ trống hệ thống tự sinh Mã QR từ Link App)</label>
          <div class="flex gap-1 items-center">
            <input type="text" id="aal-qr-url" class="form-control" value="${escapeHtml(qrData && !qrData.startsWith('data:') ? qrData : '')}" placeholder="Bỏ trống để tự tạo Mã QR tự động" />
            <label class="btn btn-secondary btn-sm" style="cursor:pointer;white-space:nowrap;margin:0;">
              Tải ảnh QR
              <input type="file" id="aal-qr-file" accept="image/*" style="display:none;" />
            </label>
          </div>
          <div id="aal-qr-note" class="text-muted" style="font-size:13px;margin-top:3px;">${qrData?.startsWith('data:') ? '✓ Đang dùng ảnh QR tải lên.' : ''}</div>
        </div>

        <div class="flex justify-end gap-2 mt-3 flex-wrap">
          <button type="button" class="btn btn-secondary" id="aal-cancel">Hủy</button>
          <button type="submit" class="btn btn-primary" id="aal-submit">${iconSvg('upload', 16)} ${isEdit ? 'Lưu thay đổi & Đồng bộ' : 'Xuất bản Link App ngay'}</button>
        </div>
      </form>
    `,
    onMount: (root, close) => {
      root.querySelector('#aal-cancel')?.addEventListener('click', close);

      // Wire 1-click Paste Link buttons & smart URL cleaner on all 3 link inputs
      wirePasteLinkInput(root.querySelector('#aal-url'), root.querySelector('#aal-paste-url'));
      wirePasteLinkInput(root.querySelector('#aal-video'), root.querySelector('#aal-paste-video'));
      wirePasteLinkInput(root.querySelector('#aal-audio'), root.querySelector('#aal-paste-audio'));

      const renderTagChips = (catVal) => {
        const box = root.querySelector('#aal-tag-suggestions');
        const tagInput = root.querySelector('#aal-tags');
        if (!box || !tagInput) return;
        const list = CATEGORY_HASHTAGS[catVal] || CATEGORY_HASHTAGS['Tất cả'] || [];
        box.innerHTML = list.map((tg) => `<button type="button" class="tool-hash-pill aal-tag-chip" data-tag="${escapeHtml(tg)}" style="cursor:pointer;">+ ${escapeHtml(tg)}</button>`).join('');
        box.querySelectorAll('.aal-tag-chip').forEach((chip) => {
          chip.addEventListener('click', () => {
            const cur = tagInput.value.split(',').map((x) => x.trim()).filter(Boolean);
            if (!cur.includes(chip.dataset.tag)) cur.push(chip.dataset.tag);
            tagInput.value = cur.join(', ');
          });
        });
      };
      renderTagChips(initCat);

      // Dynamically sync placeholders whenever Admin switches category
      root.querySelector('#aal-category')?.addEventListener('change', (e) => {
        const h = getDomainHint(e.target.value);
        const nameEl = root.querySelector('#aal-name');
        const urlEl = root.querySelector('#aal-url');
        const descEl = root.querySelector('#aal-desc');
        if (nameEl) nameEl.placeholder = h.name;
        if (urlEl) urlEl.placeholder = h.url;
        if (descEl) descEl.placeholder = h.desc;
        renderTagChips(e.target.value);
      });

      // Live Video URL platform detection + direct video file upload (MP4/WebM)
      const vidInput = root.querySelector('#aal-video');
      const vidBadge = root.querySelector('#aal-vid-badge');
      const vidNote = root.querySelector('#aal-video-note');
      const vidPreviewBtn = root.querySelector('#aal-vid-preview-btn');
      const vidClearBtn = root.querySelector('#aal-vid-clear-btn');
      const vidProgWrap = root.querySelector('#aal-vid-prog-wrap');
      const vidProgTxt = root.querySelector('#aal-vid-prog-txt');
      const vidProgPct = root.querySelector('#aal-vid-prog-pct');
      const vidProgBar = root.querySelector('#aal-vid-prog-bar');

      const refreshVideoUi = () => {
        const rawV = normalizeUrlInput(vidInput?.value || '');
        const info = getVideoEmbedInfo(rawV, uploadedVideoMeta);
        if (vidBadge) {
          vidBadge.textContent = info ? `✓ ${info.label}` : 'YouTube · TikTok · Facebook · MP4/WebM';
        }
        if (vidPreviewBtn) vidPreviewBtn.style.display = info ? '' : 'none';
        if (vidClearBtn) vidClearBtn.style.display = uploadedVideoMeta ? '' : 'none';
      };

      vidInput?.addEventListener('input', refreshVideoUi);
      refreshVideoUi();

      root.querySelector('#aal-video-file')?.addEventListener('change', async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const ext = resourceStorage.getFileExtension(file.name);
        if (!['mp4', 'webm'].includes(ext)) {
          showToast('Vui lòng chọn tệp video định dạng .MP4 hoặc .WEBM (tối đa 50 MB), hoặc dán link YouTube / TikTok / Facebook.', 'warning', 4800);
          e.target.value = '';
          return;
        }
        if (vidProgWrap) vidProgWrap.style.display = 'block';
        if (vidProgTxt) vidProgTxt.textContent = `Đang tải video "${file.name}"...`;
        try {
          const meta = await resourceStorage.storeFile(file, (pct) => {
            if (vidProgPct) vidProgPct.textContent = `${pct}%`;
            if (vidProgBar) vidProgBar.style.width = `${pct}%`;
          });
          uploadedVideoMeta = meta;
          if (meta.publicUrl && vidInput && !vidInput.value.trim()) {
            vidInput.value = meta.publicUrl;
          }
          if (vidNote) {
            vidNote.innerHTML = `✓ Đã tải video: <strong>${escapeHtml(meta.name)}</strong> (${escapeHtml(meta.sizeLabel)})${meta.storage === 'supabase' ? ' · ☁ Đã lưu trực tuyến Supabase!' : ' · 💾 Đã lưu cục bộ trên máy này (nên gắn thêm link YouTube/TikTok/Facebook hoặc tạo Storage Bucket để mọi người đều xem được).'}`;
          }
          refreshVideoUi();
          showToast(`Đã tải video hướng dẫn "${meta.name}" thành công!`, 'success');
        } catch (err) {
          showToast(`Tải video thất bại: ${err.message}`, 'error', 5000);
        } finally {
          setTimeout(() => { if (vidProgWrap) vidProgWrap.style.display = 'none'; }, 700);
          e.target.value = '';
        }
      });

      vidClearBtn?.addEventListener('click', () => {
        if (uploadedVideoMeta?.publicUrl && vidInput?.value.trim() === uploadedVideoMeta.publicUrl) {
          vidInput.value = '';
        }
        uploadedVideoMeta = null;
        if (vidNote) vidNote.textContent = 'Đã gỡ tệp video. Bạn có thể chọn tệp mới hoặc dán link YouTube / TikTok / Facebook.';
        refreshVideoUi();
      });

      vidPreviewBtn?.addEventListener('click', () => {
        const rawV = normalizeUrlInput(vidInput?.value || '') || uploadedVideoMeta?.publicUrl || '';
        if (rawV && /^https?:\/\//i.test(rawV)) {
          window.open(rawV, '_blank', 'noopener,noreferrer');
          showToast('Đã mở Video hướng dẫn ở tab mới (giữ nguyên biểu mẫu bạn đang điền).', 'info');
        } else {
          showToast('Video cục bộ đã sẵn sàng — hãy bấm Xuất bản để xem trong trình phát đầy đủ.', 'info');
        }
      });

      // Optional Audio link / MP3-WAV file upload for App Links
      const audInput = root.querySelector('#aal-audio');
      const audNote = root.querySelector('#aal-audio-note');
      const audPrevBtn = root.querySelector('#aal-aud-preview-btn');
      const audClearBtn = root.querySelector('#aal-aud-clear-btn');

      const refreshAudioUi = () => {
        const hasA = Boolean(normalizeUrlInput(audInput?.value || '') || uploadedAudioMeta);
        if (audPrevBtn) audPrevBtn.style.display = hasA ? '' : 'none';
        if (audClearBtn) audClearBtn.style.display = uploadedAudioMeta ? '' : 'none';
      };
      audInput?.addEventListener('input', refreshAudioUi);

      root.querySelector('#aal-audio-file')?.addEventListener('change', async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const ext = resourceStorage.getFileExtension(file.name);
        if (!['mp3', 'wav'].includes(ext)) {
          showToast('Chỉ hỗ trợ tệp âm thanh .MP3 hoặc .WAV (≤ 50 MB).', 'warning');
          e.target.value = '';
          return;
        }
        try {
          const meta = await resourceStorage.storeFile(file);
          uploadedAudioMeta = meta;
          if (meta.publicUrl && audInput && !audInput.value.trim()) audInput.value = meta.publicUrl;
          if (audNote) audNote.innerHTML = `✓ Đã tải âm thanh: <strong>${escapeHtml(meta.name)}</strong> (${escapeHtml(meta.sizeLabel)})${meta.storage === 'supabase' ? ' · ☁ Cloud' : ' · 💾 Cục bộ'}.`;
          refreshAudioUi();
          showToast(`Đã gắn tệp âm thanh "${meta.name}"!`, 'success');
        } catch (err) {
          showToast(`Tải âm thanh thất bại: ${err.message}`, 'error');
        } finally {
          e.target.value = '';
        }
      });

      audClearBtn?.addEventListener('click', () => {
        if (uploadedAudioMeta?.publicUrl && audInput?.value.trim() === uploadedAudioMeta.publicUrl) audInput.value = '';
        uploadedAudioMeta = null;
        if (audNote) audNote.textContent = 'Đã gỡ tệp âm thanh.';
        refreshAudioUi();
      });

      audPrevBtn?.addEventListener('click', () => {
        const u = normalizeUrlInput(audInput?.value || '') || uploadedAudioMeta?.publicUrl || '';
        const box = root.querySelector('#aal-inline-aud-preview');
        if (box && u && /^https?:\/\//i.test(u)) {
          box.style.display = 'block';
          const drv = /drive\.google\.com\/file\/d\/([A-Za-z0-9_-]+)/i.exec(u);
          box.innerHTML = drv
            ? `<iframe src="https://drive.google.com/file/d/${escapeHtml(drv[1])}/preview" style="width:100%;height:96px;border:1.5px solid var(--border-orange);border-radius:10px;"></iframe>`
            : `<audio controls autoplay style="width:100%;"><source src="${escapeHtml(u)}" /></audio>`;
        } else {
          showToast('Tệp âm thanh đã gắn sẵn — bấm Xuất bản để nghe toàn hệ thống.', 'info');
        }
      });

      root.querySelector('#aal-avatar-file')?.addEventListener('change', async (e) => {
        const f = e.target.files?.[0];
        if (!f) return;
        try {
          avatarData = await compressImageDataUrl(f, 360);
          root.querySelector('#aal-avatar-url').value = '';
          root.querySelector('#aal-avatar-note').textContent = `✓ Đã chọn ảnh "${f.name}" (đã nén nhẹ).`;
        } catch (err) {
          showToast(err.message, 'error');
        }
      });

      root.querySelector('#aal-qr-file')?.addEventListener('change', async (e) => {
        const f = e.target.files?.[0];
        if (!f) return;
        try {
          qrData = await compressImageDataUrl(f, 420);
          root.querySelector('#aal-qr-url').value = '';
          root.querySelector('#aal-qr-note').textContent = `✓ Đã chọn ảnh QR "${f.name}".`;
        } catch (err) {
          showToast(err.message, 'error');
        }
      });

      root.querySelector('#admin-applink-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!isAppLinkAdmin()) {
          showToast('Chỉ Quản trị viên (Admin) mới có quyền thực hiện thao tác này!', 'error');
          close();
          return;
        }
        const submitBtn = root.querySelector('#aal-submit');
        const name = (root.querySelector('#aal-name')?.value || '').trim();
        const category = root.querySelector('#aal-category')?.value || presetCategory;
        const mainUrl = normalizeUrlInput(root.querySelector('#aal-url')?.value);
        const videoUrl = normalizeUrlInput(root.querySelector('#aal-video')?.value);
        const desc = (root.querySelector('#aal-desc')?.value || '').trim() || `Ứng dụng liên kết thuộc chuyên mục ${category} trên AI MASTER 360.`;
        const typedAvatar = normalizeUrlInput(root.querySelector('#aal-avatar-url')?.value);
        const typedQr = normalizeUrlInput(root.querySelector('#aal-qr-url')?.value);
        const accessType = root.querySelector('#aal-access')?.value || 'free';
        const price = accessType === 'paid' ? Math.max(0, Number(root.querySelector('#aal-price')?.value || 0)) : 0;
        const status = root.querySelector('#aal-status')?.value || 'published';

        if (!name || !mainUrl) {
          showToast('Vui lòng nhập đầy đủ Tên Ứng dụng và Đường dẫn Link App!', 'warning');
          return;
        }

        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = 'Đang lưu & đồng bộ...';
        }

        const finalVideoUrl = videoUrl || uploadedVideoMeta?.publicUrl || '';
        const finalAudioUrl = normalizeUrlInput(root.querySelector('#aal-audio')?.value) || uploadedAudioMeta?.publicUrl || '';
        const parsedTags = (root.querySelector('#aal-tags')?.value || '')
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean)
          .map((t) => (t.startsWith('#') ? t : `#${t}`));
        const nowIso = new Date().toISOString();
        const toolObj = {
          ...(editingTool || {}),
          id: editingTool?.id || ('app-' + Date.now()),
          name,
          category,
          desc,
          tags: parsedTags,
          websiteUrl: mainUrl,
          externalUrl: mainUrl,
          aiStudioUrl: /aistudio\.google\.com/i.test(mainUrl) ? mainUrl : (editingTool?.aiStudioUrl || ''),
          driveUrl: /drive\.google\.com|docs\.google\.com/i.test(mainUrl) ? mainUrl : (editingTool?.driveUrl || ''),
          youtubeUrl: finalVideoUrl,
          videoUrl: finalVideoUrl,
          videoFileMeta: uploadedVideoMeta || null,
          audioUrl: finalAudioUrl,
          audioFileMeta: uploadedAudioMeta || null,
          avatarUrl: typedAvatar || avatarData || '',
          qrImageUrl: typedQr || qrData || '',
          accessType,
          price,
          status,
          toolKind: 'external-link',
          mode: 'external',
          titleColor: editingTool?.titleColor || '#C2410C',
          updatedAt: nowIso,
          createdAt: editingTool?.createdAt || nowIso
        };

        store.update((s) => {
          if (!Array.isArray(s.customTools)) s.customTools = [];
          const idx = s.customTools.findIndex((x) => x.id === toolObj.id);
          if (idx >= 0) s.customTools[idx] = toolObj;
          else s.customTools.unshift(toolObj);
        });

        let cloudMsg = '';
        let syncedOk = false;
        if (supabaseService.isConfigured()) {
          try {
            const upRes = await supabaseService.adminUpsertTool(toolObj);
            if (upRes?.ok) {
              syncedOk = true;
              cloudMsg = ' ☁ Đã đồng bộ trực tuyến lên Supabase!';
            } else {
              cloudMsg = ' (Đã lưu cục bộ — hãy đăng nhập lại Google Admin để đồng bộ lên máy chủ)';
            }
          } catch (err) {
            cloudMsg = ` (Đã lưu cục bộ — đồng bộ Supabase báo lỗi: ${err.message})`;
          }
        }
        if (!syncedOk) {
          toolObj._unsynced = true;
          store.update((s) => {
            const idx = (s.customTools || []).findIndex((x) => x.id === toolObj.id);
            if (idx >= 0) s.customTools[idx] = { ...s.customTools[idx], _unsynced: true };
          });
        } else {
          notificationFeed.refreshLiveData().catch(() => {});
        }
        close();
        showToast(`${isEdit ? 'Đã cập nhật' : 'Đã đăng'} Link App "${name}" vào mục "${category}".${cloudMsg}`, syncedOk ? 'success' : 'warning', 5200);
        if (typeof onSaved === 'function') onSaved(toolObj);
      });
    }
  });
}

/**
 * Renders the Domain App Link Hub HTML block for any domain/warehouse page.
 * - For non-admin users: only renders when >= 1 published App Link exists in that category; NEVER shows upload/edit/delete buttons.
 * - For Admin: ALWAYS renders with the prominent "+ Tải Link App lên mục này" button and per-card Edit / Hide / Delete controls.
 */
export function renderDomainAppSection({ category, title = '', subtitle = '' }) {
  const admin = isAppLinkAdmin();
  const rawTools = store.getState().customTools || [];
  const matched = rawTools
    .filter((t) => matchesDomainCategory(t, category))
    .filter((t) => admin || ((t.status || 'published') === 'published'))
    .sort((a, b) => (a.order ?? 999) - (b.order ?? 999));

  if (!admin && matched.length === 0) return '';

  const publishedCount = matched.filter((t) => (t.status || 'published') === 'published').length;
  const heading = title || `Kho Link App & Ứng dụng ngoài — ${category}`;
  const sub = subtitle || `Các ứng dụng liên kết, Web App, Google AI Studio, Video và Mã QR thuộc lĩnh vực ${category}.`;

  return `
    <section class="domain-app-hub card mb-3" data-domain-app-hub="${escapeHtml(category)}">
      <div class="domain-app-hub-head">
        <div>
          <div class="flex items-center gap-2 flex-wrap mb-1">
            <span class="badge badge-featured">${iconSvg('globe', 13)} Link App · Mã QR · Video</span>
            <span class="badge badge-free">${publishedCount} ứng dụng đang hiển thị</span>
            ${admin ? `<span class="badge badge-pro">${iconSvg('shield', 12)} Quyền Quản trị (Admin)</span>` : ''}
          </div>
          <h2 style="margin:2px 0;color:var(--orange-700);font-size:22px;">${escapeHtml(heading)}</h2>
          <p class="text-muted" style="margin:0;font-size:15px;">${escapeHtml(sub)}</p>
        </div>
        ${admin ? `
          <button type="button" class="btn btn-primary btn-sm domain-app-upload-btn" data-cat="${escapeHtml(category)}" style="border-radius:12px;padding:10px 16px;font-size:15.5px;">
            ${iconSvg('upload', 16)} + Tải Link App lên mục này
          </button>
        ` : ''}
      </div>

      ${matched.length ? `
        <div class="grid-3 mt-2 domain-app-grid">
          ${matched.map((t) => {
            const cardObj = normalizeToolForCard(t);
            return `
              <div class="domain-app-card-wrap">
                ${renderToolCard(cardObj)}
                ${admin ? `
                  <div class="domain-admin-strip">
                    <span style="font-size:12.5px;font-weight:700;color:#9A3412;">Admin:</span>
                    <button type="button" class="btn btn-ghost btn-sm da-edit" data-id="${escapeHtml(t.id)}">✏️ Sửa</button>
                    <button type="button" class="btn btn-ghost btn-sm da-toggle" data-id="${escapeHtml(t.id)}">${(t.status || 'published') === 'published' ? '👁 Ẩn' : '👁 Hiện lại'}</button>
                    <button type="button" class="btn btn-danger btn-sm da-del" data-id="${escapeHtml(t.id)}">🗑️ Xóa</button>
                  </div>
                ` : ''}
              </div>
            `;
          }).join('')}
        </div>
      ` : `
        <div class="domain-app-empty mt-2">
          <div style="font-size:16px;font-weight:700;color:var(--orange-700);margin-bottom:4px;">Chưa có Link App nào trong mục "${escapeHtml(category)}"</div>
          <div class="text-muted" style="font-size:14.5px;margin-bottom:10px;">Chỉ mình bạn (Admin) nhìn thấy khung này. Bấm nút bên dưới để đăng Link App ngoài — sau khi xuất bản, mọi giáo viên &amp; thành viên sẽ thấy ngay tại đây và trên Bìa Trang chủ.</div>
          <button type="button" class="btn btn-primary btn-sm domain-app-upload-btn" data-cat="${escapeHtml(category)}">${iconSvg('plus', 15)} Đăng Link App đầu tiên cho "${escapeHtml(category)}"</button>
        </div>
      `}
    </section>
  `;
}

export function bindDomainAppSection(container, { category, onChanged }) {
  const hubEl = container.querySelector(`[data-domain-app-hub="${category}"]`);
  if (!hubEl) return;

  const admin = isAppLinkAdmin();
  const rawTools = store.getState().customTools || [];
  const matchedNormalized = rawTools
    .filter((t) => matchesDomainCategory(t, category))
    .filter((t) => admin || ((t.status || 'published') === 'published'))
    .map(normalizeToolForCard);

  const gridEl = hubEl.querySelector('.domain-app-grid');
  if (gridEl && matchedNormalized.length) {
    bindToolCardEvents(gridEl, matchedNormalized, onChanged);
  }

  if (!admin) return;

  hubEl.querySelectorAll('.domain-app-upload-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      openAdminAppLinkModal({
        presetCategory: btn.dataset.cat || category,
        onSaved: onChanged
      });
    });
  });

  const findTool = (id) => (store.getState().customTools || []).find((x) => x.id === id);

  hubEl.querySelectorAll('.da-edit').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tool = findTool(btn.dataset.id);
      if (tool) {
        openAdminAppLinkModal({
          presetCategory: tool.category || category,
          editingTool: tool,
          onSaved: onChanged
        });
      }
    });
  });

  hubEl.querySelectorAll('.da-toggle').forEach((btn) => {
    btn.addEventListener('click', async () => {
      if (!isAppLinkAdmin()) return;
      let prevStatus = '';
      let updated = null;
      store.update((s) => {
        const it = (s.customTools || []).find((x) => x.id === btn.dataset.id);
        if (it) {
          prevStatus = it.status || 'published';
          it.status = prevStatus === 'published' ? 'hidden' : 'published';
          updated = { ...it };
        }
      });
      if (updated) {
        try { await supabaseService.adminUpsertTool(updated); } catch { /* ignore */ }
        undoManager.push({
          label: `Đổi trạng thái "${updated.name}"`,
          restore: async () => {
            store.update((s) => {
              const it = (s.customTools || []).find((x) => x.id === updated.id);
              if (it) it.status = prevStatus;
            });
            try { await supabaseService.adminUpsertTool({ ...updated, status: prevStatus }); } catch { /* ignore */ }
          }
        });
        showToast(updated.status === 'hidden' ? `Đã ẩn Link App "${updated.name}". Bấm "↩ Hoàn tác" trên thanh đầu trang nếu muốn khôi phục.` : `Đã hiển thị lại Link App "${updated.name}".`, 'info');
        if (typeof onChanged === 'function') onChanged();
      }
    });
  });

  hubEl.querySelectorAll('.da-del').forEach((btn) => {
    btn.addEventListener('click', async () => {
      if (!isAppLinkAdmin()) return;
      const tool = findTool(btn.dataset.id);
      if (!tool) return;
      if (!confirm(`Bạn có chắc chắn muốn xóa Link App "${tool.name}" khỏi hệ thống?`)) return;
      const snapshot = JSON.parse(JSON.stringify(tool));
      store.update((s) => {
        s.customTools = (s.customTools || []).filter((x) => x.id !== tool.id);
      });
      try { await supabaseService.adminDeleteTool(tool.id); } catch { /* ignore */ }
      undoManager.push({
        label: `Xóa Link App "${snapshot.name}"`,
        restore: async () => {
          store.update((s) => {
            if (!Array.isArray(s.customTools)) s.customTools = [];
            if (!s.customTools.some((x) => x.id === snapshot.id)) s.customTools.unshift(snapshot);
          });
          try { await supabaseService.adminUpsertTool(snapshot); } catch { /* ignore */ }
          notificationFeed.refreshLiveData().catch(() => {});
        }
      });
      notificationFeed.refreshLiveData().catch(() => {});
      showToast(`Đã xóa Link App "${tool.name}". Bạn có thể bấm "↩ Hoàn tác" trên thanh đầu trang để khôi phục!`, 'info', 4500);
      if (typeof onChanged === 'function') onChanged();
    });
  });
}
