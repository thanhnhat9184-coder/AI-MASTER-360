/**
 * AI MASTER 360 - UI Helpers (Toasts, Modals, Fireworks, Fullscreen, Clipboard, Sanitizer)
 */

import { audioManager } from './audio.js';

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function formatCurrency(amount) {
  const num = Number(amount || 0);
  if (num === 0) return 'Miễn phí';
  return num.toLocaleString('vi-VN') + ' đ';
}

export function formatDateVN(dateObj = new Date()) {
  const d = dateObj instanceof Date ? dateObj : new Date(dateObj);
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  return `ngày ${day} tháng ${month} năm ${year}`;
}

export function showToast(message, type = 'info', duration = 3400) {
  const root = document.getElementById('toast-root');
  if (!root) return;
  const icons = { success: '✅', error: '⚠️', warning: '🔔', info: '✨' };
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `<span>${icons[type] || '✨'}</span><span>${escapeHtml(message)}</span>`;
  root.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(8px)';
    toast.style.transition = 'all 0.25s ease';
    setTimeout(() => toast.remove(), 260);
  }, duration);
}

export function openModal({ title, bodyHtml, size = 'md', onMount }) {
  const root = document.getElementById('modal-root');
  if (!root) return;
  root.innerHTML = `
    <div class="modal-backdrop" id="active-modal-backdrop" role="dialog" aria-modal="true">
      <div class="modal-box ${size === 'xl' ? 'modal-xl' : ''}">
        <div class="modal-header">
          <div class="flex items-center gap-2 flex-wrap" style="min-width:0;">
            <button type="button" class="btn btn-secondary btn-sm" id="btn-modal-back" aria-label="Quay lại" style="padding:5px 11px;font-size:14px;">← Quay lại</button>
            <h3 style="margin:0;color:var(--orange-700);">${escapeHtml(title)}</h3>
          </div>
          <button type="button" class="modal-close" id="btn-modal-close" aria-label="Đóng cửa sổ">✕</button>
        </div>
        <div class="modal-body">${bodyHtml}</div>
      </div>
    </div>
  `;
  const close = () => { root.innerHTML = ''; };
  root.querySelector('#btn-modal-close')?.addEventListener('click', close);
  root.querySelector('#btn-modal-back')?.addEventListener('click', close);
  root.querySelector('#active-modal-backdrop')?.addEventListener('click', (e) => {
    if (e.target.id === 'active-modal-backdrop') close();
  });
  if (typeof onMount === 'function') onMount(root, close);
}

export function closeModal() {
  const root = document.getElementById('modal-root');
  if (root) root.innerHTML = '';
}

export async function copyToClipboard(text, successMsg = 'Đã sao chép vào bộ nhớ tạm!') {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
    } else {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    showToast(successMsg, 'success');
    return true;
  } catch {
    showToast('Không thể tự động sao chép. Vui lòng bôi đen và nhấn Ctrl+C.', 'warning');
    return false;
  }
}

export function toggleFullscreen(element) {
  const target = element || document.documentElement;
  if (!document.fullscreenElement) {
    target.requestFullscreen?.().catch(() => {
      showToast('Trình duyệt không cho phép toàn màn hình trong ngữ cảnh này.', 'warning');
    });
  } else {
    document.exitFullscreen?.();
  }
}

export function launchFireworks(durationMs = 2200) {
  audioManager.playFirework();
  const canvas = document.getElementById('fireworks-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const colors = ['#F97316', '#FBBF24', '#EF4444', '#22C55E', '#3B82F6', '#EC4899', '#FDE047'];
  const particles = [];

  const spawnBurst = (cx, cy) => {
    for (let i = 0; i < 42; i++) {
      const ang = (Math.PI * 2 * i) / 42 + Math.random() * 0.15;
      const spd = 2.5 + Math.random() * 5.8;
      particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 1.2,
        alpha: 1,
        color: colors[Math.floor(Math.random() * colors.length)],
        size: 3 + Math.random() * 3.5
      });
    }
  };

  spawnBurst(canvas.width * 0.3, canvas.height * 0.32);
  spawnBurst(canvas.width * 0.7, canvas.height * 0.28);
  setTimeout(() => spawnBurst(canvas.width * 0.5, canvas.height * 0.24), 400);

  const start = performance.now();
  function frame(now) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.11;
      p.alpha -= 0.015;
      if (p.alpha <= 0) {
        particles.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (now - start < durationMs || particles.length > 0) {
      requestAnimationFrame(frame);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }
  requestAnimationFrame(frame);
}
