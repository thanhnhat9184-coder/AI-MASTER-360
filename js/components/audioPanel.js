/**
 * AI MASTER 360 - Bảng điều khiển Âm thanh & Nhạc nền Trung tâm (Audio Control Panel)
 * Mở trực tiếp từ thanh điều hướng (Navbar) hoặc từ trong Trò chơi / Tiện ích lớp học.
 */
import { audioManager, AUDIO_CATALOG, BGM_TRACKS } from '../utils/audio.js';
import { escapeHtml, openModal, showToast } from '../utils/ui.js';
import { iconSvg } from '../utils/icons.js';
import { isAppLinkAdmin } from './domainAppHub.js';
import { getSystemAudioList, openAdminAudioModal } from './domainAudioHub.js';
import { openAudioModal } from '../utils/portalMedia.js';

export function openAudioControlPanel() {
  const groups = [...new Set(AUDIO_CATALOG.map((x) => x.group))];

  openModal({
    title: 'Bảng điều khiển Âm thanh & Nhạc nền Trung tâm (26 Âm thanh)',
    size: 'xl',
    bodyHtml: `<div id="audio-panel-root"></div>`,
    onMount: (root) => {
      const mount = root.querySelector('#audio-panel-root');

      function draw() {
        const st = audioManager.getState();
        const isAdmin = isAppLinkAdmin();
        const customAudios = getSystemAudioList('Tất cả');
        mount.innerHTML = `
          ${(isAdmin || customAudios.length > 0) ? `
            <div class="card-soft mb-3" style="border:2px solid #F59E0B;background:#FFFBEB;">
              <div class="flex justify-between items-center flex-wrap gap-2 mb-2">
                <div>
                  <h3 style="margin:0;color:#B45309;">${iconSvg('music', 19)} Kho Âm thanh &amp; Nhạc nền toàn hệ thống (${customAudios.length} bản do Admin cập nhật)</h3>
                  <div class="text-muted" style="font-size:14px;">Các tệp MP3/WAV hoặc đường dẫn nhạc nền do Quản trị viên cập nhật và đồng bộ chung cho toàn hệ thống.</div>
                </div>
                ${isAdmin ? `<button type="button" id="ap-admin-add-audio" class="btn btn-primary btn-sm">${iconSvg('upload', 15)} + Tải Âm thanh lên hệ thống (Admin)</button>` : ''}
              </div>
              ${customAudios.length ? `
                <div class="flex flex-wrap gap-2">
                  ${customAudios.map((tr) => `
                    <div class="flex items-center gap-1" style="background:#FFFFFF;border:1.5px solid var(--border-orange);border-radius:10px;padding:5px 8px;">
                      <button type="button" class="btn btn-primary btn-sm ap-custom-play" data-cid="${escapeHtml(tr.id)}">${iconSvg('play', 13)} ${escapeHtml(tr.title)} <small>(${escapeHtml(tr.category)})</small></button>
                      ${isAdmin ? `<button type="button" class="btn btn-ghost btn-sm ap-custom-edit" data-cid="${escapeHtml(tr.id)}" title="Sửa âm thanh">✏️</button>` : ''}
                    </div>
                  `).join('')}
                </div>
              ` : '<div class="text-muted" style="font-size:14.5px;">Chưa có bản âm thanh tùy chỉnh nào. Admin bấm <strong>+ Tải Âm thanh lên hệ thống</strong> để đăng nhạc nền MP3/WAV dùng chung!</div>'}
            </div>
          ` : ''}

          <div class="grid-2 mb-3" style="align-items:start;">
            <!-- Master Controls & Sliders -->
            <div class="card-soft">
              <div class="flex justify-between items-center gap-2 mb-2">
                <h3 style="margin:0;color:var(--orange-700);">${iconSvg(st.enabled ? 'volume2' : 'volumeX', 20)} Điều khiển chính</h3>
                <button type="button" class="btn ${st.enabled ? 'btn-primary' : 'btn-danger'} btn-sm" id="ap-mute-toggle">
                  ${st.enabled ? '🔊 Đang BẬT âm thanh' : '🔇 Đang TẮT toàn bộ'}
                </button>
              </div>
              <div class="form-group">
                <label class="form-label flex justify-between">
                  <span>Âm lượng Hiệu ứng (SFX)</span>
                  <strong id="ap-sfx-val">${Math.round(st.sfxVolume * 100)}%</strong>
                </label>
                <input type="range" id="ap-sfx-range" min="0" max="100" value="${Math.round(st.sfxVolume * 100)}" style="width:100%;accent-color:#EA580C;" />
              </div>
              <div class="form-group" style="margin-bottom:0;">
                <label class="form-label flex justify-between">
                  <span>Âm lượng Nhạc nền (BGM)</span>
                  <strong id="ap-bgm-val">${Math.round(st.bgmVolume * 100)}%</strong>
                </label>
                <input type="range" id="ap-bgm-range" min="0" max="100" value="${Math.round(st.bgmVolume * 100)}" style="width:100%;accent-color:#F59E0B;" />
              </div>
            </div>

            <!-- 3 Background Music Tracks -->
            <div class="card-soft">
              <div class="flex justify-between items-center gap-2 mb-2">
                <h3 style="margin:0;color:var(--orange-700);">${iconSvg('music', 20)} 3 Kênh Nhạc nền (Web Audio)</h3>
                ${st.currentBgm ? `<button type="button" class="btn btn-danger btn-sm" id="ap-stop-bgm">⏹ Dừng nhạc</button>` : '<span class="badge badge-free">Không bản quyền · Miễn phí</span>'}
              </div>
              <div style="display:flex;flex-direction:column;gap:8px;">
                ${BGM_TRACKS.map((tr) => `
                  <button type="button" class="btn ${st.currentBgm === tr.id ? 'btn-primary' : 'btn-secondary'} btn-sm ap-bgm-btn" data-bgm="${tr.id}" style="justify-content:space-between;text-align:left;white-space:normal;flex-wrap:wrap;gap:6px;width:100%;">
                    <span style="min-width:0;"><strong>${escapeHtml(tr.label)}</strong> <small style="opacity:0.85;">– ${escapeHtml(tr.desc)}</small></span>
                    <span style="flex-shrink:0;">${st.currentBgm === tr.id ? '▶ Đang phát' : '▶ Phát'}</span>
                  </button>
                `).join('')}
              </div>
            </div>
          </div>

          <!-- 23 SFX Soundboard -->
          <div class="card-soft">
            <h3 style="color:var(--orange-700);margin-bottom:10px;">Thư viện 23 Hiệu ứng Âm thanh lớp học &amp; trò chơi (Nhấn để phát thử)</h3>
            ${groups.map((grp) => `
              <div class="mb-2">
                <div style="font-weight:700;color:var(--orange-700);font-size:15.5px;margin-bottom:6px;">${escapeHtml(grp)}</div>
                <div class="flex flex-wrap gap-2">
                  ${AUDIO_CATALOG.filter((x) => x.group === grp).map((sfx) => `
                    <button type="button" class="btn btn-ghost btn-sm ap-sfx-btn" data-sfx="${sfx.id}">${iconSvg('volume2', 14)} ${escapeHtml(sfx.label)}</button>
                  `).join('')}
                </div>
              </div>
            `).join('')}
            <div class="notice notice-info mt-2" style="margin-bottom:0;font-size:15px;">
              100% âm thanh được tổng hợp trực tiếp bằng <strong>Web Audio API</strong> ngay trên trình duyệt — không cần mạng, không lỗi 404 và không dùng tài nguyên có bản quyền bên ngoài.
            </div>
          </div>
        `;

        mount.querySelector('#ap-admin-add-audio')?.addEventListener('click', () => {
          openAdminAudioModal({ presetCategory: 'Toàn hệ thống', onSaved: () => openAudioControlPanel() });
        });
        mount.querySelectorAll('.ap-custom-play').forEach((b) => {
          b.addEventListener('click', () => {
            const tr = customAudios.find((x) => x.id === b.dataset.cid);
            if (tr) openAudioModal({ title: tr.title, audioUrl: tr.audioUrl || '', audioFileMeta: tr.audioFileMeta || null, desc: tr.desc, loop: Boolean(tr.loop) });
          });
        });
        mount.querySelectorAll('.ap-custom-edit').forEach((b) => {
          b.addEventListener('click', () => {
            const tr = customAudios.find((x) => x.id === b.dataset.cid);
            if (tr) openAdminAudioModal({ presetCategory: tr.category, editingAudio: tr, onSaved: () => openAudioControlPanel() });
          });
        });

        mount.querySelector('#ap-mute-toggle')?.addEventListener('click', () => {
          audioManager.setEnabled(!audioManager.isEnabled());
          if (audioManager.isEnabled()) audioManager.playClick();
          draw();
        });
        mount.querySelector('#ap-sfx-range')?.addEventListener('input', (e) => {
          const val = Number(e.target.value);
          mount.querySelector('#ap-sfx-val').textContent = `${val}%`;
          audioManager.setSfxVolume(val / 100);
        });
        mount.querySelector('#ap-sfx-range')?.addEventListener('change', () => audioManager.playSelect());
        mount.querySelector('#ap-bgm-range')?.addEventListener('input', (e) => {
          const val = Number(e.target.value);
          mount.querySelector('#ap-bgm-val').textContent = `${val}%`;
          audioManager.setBgmVolume(val / 100);
        });
        mount.querySelector('#ap-stop-bgm')?.addEventListener('click', () => {
          audioManager.stopBgm();
          showToast('Đã dừng nhạc nền.', 'info');
          draw();
        });
        mount.querySelectorAll('.ap-bgm-btn').forEach((b) => {
          b.addEventListener('click', () => {
            const id = b.dataset.bgm;
            if (audioManager.getState().currentBgm === id) {
              audioManager.stopBgm();
            } else {
              audioManager.startBgm(id);
              showToast(`Đang phát: ${BGM_TRACKS.find((x) => x.id === id)?.label || id}`, 'success');
            }
            draw();
          });
        });
        mount.querySelectorAll('.ap-sfx-btn').forEach((b) => {
          b.addEventListener('click', () => {
            if (!audioManager.isEnabled()) {
              showToast('Âm thanh đang tắt. Bật lại ở nút "Điều khiển chính" để nghe thử.', 'warning');
              return;
            }
            audioManager.playById(b.dataset.sfx);
          });
        });
      }

      draw();
    }
  });
}
