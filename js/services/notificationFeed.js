/**
 * AI MASTER 360 - Trung tâm Thông báo Dữ liệu Thực (Real Live Notification Feed)
 * - TUYỆT ĐỐI không hiển thị số "3" giả lập tĩnh hay thông báo mẫu cứng.
 * - Tổng hợp 100% dữ liệu thực:
 *   + Mọi người dùng: Thông báo chính thức Admin đăng (Supabase), App/Link mới xuất bản, Học liệu mới tải lên.
 *   + Riêng Quản trị viên (Admin): Đơn hàng thật (Supabase orders), Thành viên Google mới (Supabase profiles),
 *     Học liệu thành viên chờ duyệt (pending), và Nhật ký truy cập/thanh toán thực tế (adminAlerts).
 * - Ghi nhớ trạng thái Đã đọc / Chưa đọc bền vững theo từng ID trong localStorage.
 */
import { store } from '../store.js';
import { supabaseService } from './supabaseClient.js';

const READ_STORAGE_KEY = 'ai_master_360_read_notifs_v1';
const LEGACY_DEMO_RES_IDS = new Set(['res-1', 'res-2', 'res-3', 'res-4', 'res-5', 'res-6']);
const LEGACY_DEMO_ANN_IDS = new Set(['ann-1', 'ann-2', 'ann-3']);

class NotificationFeedService {
  constructor() {
    this.cloudOrders = [];
    this.cloudProfiles = [];
    this.lastFetchedAt = '';
    this.listeners = new Set();
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  _notify() {
    this.listeners.forEach((fn) => {
      try { fn(); } catch { /* ignore */ }
    });
  }

  _getReadSet() {
    try {
      const raw = localStorage.getItem(READ_STORAGE_KEY);
      return new Set(raw ? JSON.parse(raw) : []);
    } catch {
      return new Set();
    }
  }

  _saveReadSet(set) {
    try {
      const arr = Array.from(set).slice(-300);
      localStorage.setItem(READ_STORAGE_KEY, JSON.stringify(arr));
    } catch { /* ignore */ }
  }

  isAdminSession() {
    const u = store.getState().user || {};
    if (supabaseService.isConfigured()) {
      return Boolean(u.signedIn && u.authSource === 'supabase' && u.role === 'admin');
    }
    return Boolean(u.signedIn && u.role === 'admin');
  }

  refresh() {
    return this.refreshLiveData();
  }

  /**
   * Pulls genuine real-time data from Supabase:
   * - Public catalog (tools, resources, announcements) for everyone
   * - Orders & Profiles for server-verified Admin only (enforced by RLS)
   */
  async refreshLiveData() {
    if (!supabaseService.isConfigured()) {
      this.lastFetchedAt = new Date().toLocaleTimeString('vi-VN');
      this._notify();
      return { ok: false, reason: 'Chế độ cục bộ (chưa kết nối Supabase).' };
    }

    try {
      await supabaseService.pullPublicCatalog();
      if (this.isAdminSession() && supabaseService.getSession()?.access_token) {
        const [orders, profiles] = await Promise.all([
          supabaseService.adminListRecentOrders().catch(() => null),
          supabaseService.adminListProfiles().catch(() => null)
        ]);
        if (Array.isArray(orders)) this.cloudOrders = orders;
        if (Array.isArray(profiles)) this.cloudProfiles = profiles.slice(0, 12);
      }
      this.lastFetchedAt = new Date().toLocaleTimeString('vi-VN');
      this._notify();
      return { ok: true, count: this.getNotifications().length };
    } catch (err) {
      return { ok: false, reason: err?.message || 'Không thể tải dữ liệu từ Supabase.' };
    }
  }

  /**
   * Returns 100% real notification items sorted newest first.
   */
  getNotifications() {
    const s = store.getState();
    const readSet = this._getReadSet();
    const isAdmin = this.isAdminSession();
    const items = [];

    // 1. Real Admin-published announcements (exclude legacy static demo IDs)
    (s.announcements || []).forEach((a) => {
      if (!a || LEGACY_DEMO_ANN_IDS.has(a.id)) return;
      const nid = `ann:${a.id}`;
      items.push({
        id: nid,
        category: a.type || 'Thông báo',
        source: 'Quản trị viên',
        title: a.title || 'Thông báo mới',
        body: a.content || '',
        time: a.date || '',
        route: '#trang-chu',
        actionLabel: 'Xem trang chủ',
        read: readSet.has(nid),
        priority: 1
      });
    });

    // 2. Real published App / Link items (customTools)
    (s.customTools || [])
      .filter((t) => t && t.status !== 'draft')
      .slice(0, 10)
      .forEach((t) => {
        const nid = `tool:${t.id}`;
        items.push({
          id: nid,
          category: 'App & Link mới',
          source: 'Hệ sinh thái',
          title: `Công cụ mới: ${t.name}`,
          body: `${t.category ? `[${t.category}] ` : ''}${t.desc || 'Vừa được cập nhật lên Website Bìa.'}`,
          time: t.updatedAt || 'Mới cập nhật',
          route: '#trang-chu',
          actionLabel: 'Mở ngay',
          read: readSet.has(nid),
          priority: 2
        });
      });

    // 3. Real newly uploaded / cloud-synced Resources (exclude the 6 built-in starter samples)
    (s.resources || [])
      .filter((r) => r && !LEGACY_DEMO_RES_IDS.has(r.id) && (r.status === 'published' || !r.status))
      .slice(0, 10)
      .forEach((r) => {
        const nid = `res:${r.id}`;
        items.push({
          id: nid,
          category: 'Học liệu mới',
          source: r.storageType === 'supabase' ? 'Supabase Cloud' : 'Kho Học liệu',
          title: `Học liệu mới: ${r.title}`,
          body: `${r.level || ''}${r.grade ? ` · ${r.grade}` : ''}${r.subject ? ` · ${r.subject}` : ''} — ${r.desc || ''}`,
          time: r.updatedAt || '',
          route: `#kho-hoc-lieu?id=${encodeURIComponent(r.id)}`,
          actionLabel: 'Xem học liệu',
          read: readSet.has(nid),
          priority: 2
        });
      });

    // 4. ADMIN-ONLY REAL DATA (Pending resources, Real Orders, Real Google Users, Visit/Payment alerts)
    if (isAdmin) {
      // 4a. Pending member-submitted resources awaiting approval
      (s.resources || [])
        .filter((r) => r && r.status === 'pending')
        .forEach((r) => {
          const nid = `pending-res:${r.id}`;
          items.push({
            id: nid,
            category: 'Chờ duyệt',
            source: 'Kho Học liệu',
            title: `Học liệu chờ duyệt: ${r.title}`,
            body: `Tác giả: ${r.author || 'Thành viên'} · ${r.level || ''} ${r.grade || ''}`,
            time: r.updatedAt || '',
            route: '#quan-tri',
            actionLabel: 'Duyệt ngay',
            read: readSet.has(nid),
            priority: 0
          });
        });

      // 4b. Real Orders (merge Supabase cloudOrders + local store orders)
      const orderMap = new Map();
      this.cloudOrders.forEach((o) => orderMap.set(o.id, {
        id: o.id,
        customerName: o.customer_name || o.contact || 'Khách hàng',
        total: Number(o.total || 0),
        status: o.status || 'Chờ đối soát thanh toán',
        at: o.created_at ? new Date(o.created_at).toLocaleString('vi-VN') : '',
        fromCloud: true
      }));
      (s.orders || []).forEach((o) => {
        if (!orderMap.has(o.id)) {
          orderMap.set(o.id, {
            id: o.id,
            customerName: o.customerName || o.contact || 'Khách hàng',
            total: Number(o.total || 0),
            status: o.status || 'Chờ đối soát thanh toán',
            at: o.createdAt || '',
            fromCloud: false
          });
        }
      });
      Array.from(orderMap.values()).slice(0, 10).forEach((o) => {
        const nid = `order:${o.id}:${o.status}`;
        items.push({
          id: nid,
          category: o.status.includes('Đã kích hoạt') ? 'Thanh toán' : 'Đơn hàng mới',
          source: o.fromCloud ? 'Supabase Orders' : 'Cửa hàng',
          title: `Đơn ${o.id} – ${o.total.toLocaleString('vi-VN')} đ`,
          body: `Khách: ${o.customerName} · Trạng thái: ${o.status}`,
          time: o.at,
          route: '#quan-tri',
          actionLabel: 'Đối soát',
          read: readSet.has(nid),
          priority: 0
        });
      });

      // 4c. Real Google-authenticated accounts from Supabase public.profiles
      this.cloudProfiles.slice(0, 8).forEach((p) => {
        const nid = `profile:${p.id}`;
        items.push({
          id: nid,
          category: 'Thành viên Google',
          source: 'Supabase Auth',
          title: `Tài khoản: ${p.full_name || p.email}`,
          body: `${p.email || ''} · Vai trò: ${p.role || 'member'} · Gói: ${p.plan_type || 'trial'}`,
          time: p.last_login_at ? new Date(p.last_login_at).toLocaleString('vi-VN') : (p.created_at ? new Date(p.created_at).toLocaleString('vi-VN') : ''),
          route: '#quan-tri',
          actionLabel: 'Quản lý quyền',
          read: readSet.has(nid),
          priority: 3
        });
      });

      // 4d. Real local session visit/payment alerts recorded by adminNotifyService
      (s.adminAlerts || []).slice(0, 10).forEach((al) => {
        const nid = `alert:${al.id}`;
        items.push({
          id: nid,
          category: al.type === 'payment_success' ? 'Thanh toán' : (al.type === 'order_new' ? 'Đơn hàng' : 'Truy cập thực'),
          source: 'Hệ thống',
          title: al.title,
          body: al.message,
          time: al.at || '',
          route: '#quan-tri',
          actionLabel: 'Xem nhật ký',
          read: Boolean(al.read) || readSet.has(nid),
          priority: 3
        });
      });
    }

    return items.sort((a, b) => {
      if (a.read !== b.read) return a.read ? 1 : -1;
      return a.priority - b.priority;
    });
  }

  getUnreadCount() {
    return this.getNotifications().filter((n) => !n.read).length;
  }

  markRead(notifId) {
    const set = this._getReadSet();
    set.add(notifId);
    this._saveReadSet(set);
    if (notifId.startsWith('alert:')) {
      const alId = notifId.slice(6);
      store.update((s) => {
        const a = (s.adminAlerts || []).find((x) => x.id === alId);
        if (a) a.read = true;
      });
    }
    this._notify();
  }

  markAllRead() {
    const set = this._getReadSet();
    this.getNotifications().forEach((n) => set.add(n.id));
    this._saveReadSet(set);
    store.update((s) => {
      (s.adminAlerts || []).forEach((a) => { a.read = true; });
    });
    this._notify();
  }
}

export const notificationFeed = new NotificationFeedService();
