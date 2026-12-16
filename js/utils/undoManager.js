/**
 * AI MASTER 360 - Undo / Restore Manager (Hoàn tác 1 chạm khi vừa Sửa / Xóa / Ẩn)
 */
import { showToast } from './ui.js';

const stack = [];
const listeners = new Set();

function notify() {
  listeners.forEach((fn) => {
    try { fn(); } catch { /* ignore */ }
  });
}

export const undoManager = {
  push({ label, restore }) {
    if (typeof restore !== 'function') return;
    stack.push({ label: label || 'thao tác gần nhất', restore, at: Date.now() });
    if (stack.length > 10) stack.shift();
    notify();
  },

  getLast() {
    return stack.length ? stack[stack.length - 1] : null;
  },

  async undoLast() {
    const entry = stack.pop();
    notify();
    if (!entry) {
      showToast('Không có thao tác nào để hoàn tác.', 'info');
      return false;
    }
    try {
      await entry.restore();
      showToast(`↩ Đã hoàn tác: ${entry.label}`, 'success', 4000);
      return true;
    } catch (err) {
      showToast(`Không thể hoàn tác: ${err?.message || 'Lỗi không xác định'}`, 'error');
      return false;
    }
  },

  clear() {
    stack.length = 0;
    notify();
  },

  subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }
};
