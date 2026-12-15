/**
 * AI MASTER 360 - Bảng điều khiển Âm thanh & Nhạc nền Trung tâm (Audio Control Panel)
 * Mở trực tiếp từ thanh điều hướng (Navbar) hoặc từ trong Trò chơi / Tiện ích lớp học.
 */
import { audioManager, AUDIO_CATALOG, BGM_TRACKS } from '../utils/audio.js';
import { escapeHtml, openModal, showToast } from '../utils/ui.js';
import { iconSvg } from '../utils/icons.js';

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
        mount.innerHTML = `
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
                  <button type="button" class="btn ${st.currentBgm === tr.id ? 'btn-primary' : 'btn-secondary'} btn-sm ap-bgm-btn" data-bgm="${tr.id}" style="justify-content:space-between;text-align:left;">
                    <span><strong>${escapeHtml(tr.label)}</strong> <small style="opacity:0.85;">– ${escapeHtml(tr.desc)}</small></span>
                    <span>${st.currentBgm === tr.id ? '▶ Đang phát' : '▶ Phát'}</span>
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
