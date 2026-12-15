/**
 * AI MASTER 360 - Dịch vụ Thông báo Quản trị (Truy cập mới · Đơn hàng mới · Thanh toán thành công)
 * - Lưu nhật ký thông báo riêng cho Admin trong store.adminAlerts (không hiển thị cho khách/CTV).
 * - Hỗ trợ âm thanh chuông & Web Notification API (chỉ khi Admin bật cấp quyền).
 * - Hỗ trợ đẩy tin nhắn tức thời về điện thoại (Telegram) qua Cloudflare Worker Proxy /api/notify
 *   để giấu 100% TELEGRAM_BOT_TOKEN trên máy chủ (TUYỆT ĐỐI không lưu token bí mật trong mã nguồn trình duyệt).
 */
import { store } from '../store.js';
import { audioManager } from '../utils/audio.js';

const VISIT_SESSION_FLAG = 'ai_master_360_visit_notified_v1';

class AdminNotifyService {
  getConfig() {
    const cfg = store.getState().siteConfig?.notifyConfig || {};
    return {
      notifyOnVisit: cfg.notifyOnVisit !== false,
      notifyOnPayment: cfg.notifyOnPayment !== false,
      soundEnabled: cfg.soundEnabled !== false,
      browserPushEnabled: Boolean(cfg.browserPushEnabled),
      workerNotifyUrl: (cfg.workerNotifyUrl || store.getState().siteConfig?.apiConfig?.endpointProxyUrl || '').trim().replace(/\/+$/, '')
    };
  }

  _recordLocalAlert({ type, title, message, meta = {} }) {
    const item = {
      id: 'al-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
      type, // 'visit' | 'order_new' | 'payment_success'
      title,
      message,
      meta,
      read: false,
      at: new Date().toLocaleString('vi-VN')
    };
    store.update((s) => {
      if (!Array.isArray(s.adminAlerts)) s.adminAlerts = [];
      s.adminAlerts.unshift(item);
      if (s.adminAlerts.length > 80) s.adminAlerts.length = 80;
    });
    return item;
  }

  async _pushToWorker(payload) {
    const cfg = this.getConfig();
    if (!cfg.workerNotifyUrl) return { pushed: false, reason: 'Chưa cấu hình URL Worker thông báo.' };
    try {
      const endpoint = cfg.workerNotifyUrl.endsWith('/api/notify')
        ? cfg.workerNotifyUrl
        : `${cfg.workerNotifyUrl}/api/notify`;
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) return { pushed: false, reason: data.error || `HTTP ${res.status}` };
      return { pushed: true, data };
    } catch (err) {
      return { pushed: false, reason: err.message };
    }
  }

  _triggerBrowserNotify(title, body) {
    const cfg = this.getConfig();
    if (!cfg.browserPushEnabled || typeof Notification === 'undefined') return;
    if (Notification.permission === 'granted') {
      try {
        new Notification(title, { body, icon: './assets/images/logo.nhat.jpg' });
      } catch { /* ignore browser notification constraints */ }
    }
  }

  /**
   * Fires once per visitor browser session when opening the site
   */
  notifySiteVisit(route) {
    const cfg = this.getConfig();
    if (!cfg.notifyOnVisit) return;
    try {
      if (sessionStorage.getItem(VISIT_SESSION_FLAG)) return;
      sessionStorage.setItem(VISIT_SESSION_FLAG, '1');
    } catch { /* ignore */ }

    const isMobile = window.innerWidth <= 768;
    const refCode = store.getState().activeReferralCode || '';
    const msg = `Phiên truy cập mới vào #${route || 'trang-chu'} (${isMobile ? 'Điện thoại' : 'Máy tính'})${refCode ? ` · Mã mời: ${refCode}` : ''}.`;
    this._recordLocalAlert({
      type: 'visit',
      title: '👀 Có người vừa truy cập website',
      message: msg,
      meta: { route, device: isMobile ? 'mobile' : 'desktop', refCode }
    });
    this._pushToWorker({ type: 'visit', title: '👀 Có người vừa truy cập AI MASTER 360', message: msg });
  }

  /**
   * Fires when a customer submits a new pending order
   */
  notifyNewOrder(order) {
    const cfg = this.getConfig();
    if (!cfg.notifyOnPayment) return;
    const msg = `Đơn ${order.id} · ${order.customerName} · ${Number(order.total || 0).toLocaleString('vi-VN')} đ${order.referralCode ? ` · Mã CTV: ${order.referralCode}` : ''} (Chờ đối soát).`;
    this._recordLocalAlert({
      type: 'order_new',
      title: '🛒 Có đơn đặt mua mới (Chờ đối soát)',
      message: msg,
      meta: { orderId: order.id, total: order.total, planType: order.planType || 'product' }
    });
    this._pushToWorker({ type: 'order_new', title: '🛒 Đơn hàng mới – AI MASTER 360', message: msg });
  }

  /**
   * Fires ONLY when payment is genuinely confirmed (Admin approval or verified Bank Webhook)
   */
  notifyPaymentSuccess(order) {
    const cfg = this.getConfig();
    if (!cfg.notifyOnPayment) return;
    const planLabel = order.planType === 'lifetime' ? 'Gói Vĩnh viễn' : order.planType === 'yearly' ? 'Gói Theo Năm (365 ngày)' : 'Sản phẩm số';
    const msg = `Đã thu ${Number(order.total || 0).toLocaleString('vi-VN')} đ cho đơn ${order.id} (${planLabel}) – Khách: ${order.customerName}${order.referralCode ? ` · CTV: ${order.referralCode}` : ''}.`;
    this._recordLocalAlert({
      type: 'payment_success',
      title: '💰 Thanh toán thành công!',
      message: msg,
      meta: { orderId: order.id, total: order.total, planType: order.planType || 'product' }
    });
    if (cfg.soundEnabled) audioManager.playScoreUp();
    this._triggerBrowserNotify('💰 AI MASTER 360 – Thanh toán thành công!', msg);
    this._pushToWorker({ type: 'payment_success', title: '💰 THANH TOÁN THÀNH CÔNG – AI MASTER 360', message: msg });
  }

  async sendTestNotification() {
    const msg = `Kiểm thử hệ thống thông báo Quản trị lúc ${new Date().toLocaleTimeString('vi-VN')}.`;
    this._recordLocalAlert({
      type: 'payment_success',
      title: '🔔 Kiểm thử Thông báo Quản trị',
      message: msg
    });
    audioManager.playSchoolBell();
    this._triggerBrowserNotify('🔔 AI MASTER 360 – Thông báo thử nghiệm', msg);
    const pushRes = await this._pushToWorker({
      type: 'test',
      title: '🔔 Kiểm thử Thông báo từ AI MASTER 360',
      message: msg
    });
    return pushRes;
  }

  getUnreadCount() {
    return (store.getState().adminAlerts || []).filter((a) => !a.read).length;
  }

  markAllRead() {
    store.update((s) => {
      (s.adminAlerts || []).forEach((a) => { a.read = true; });
    });
  }
}

export const adminNotifyService = new AdminNotifyService();
