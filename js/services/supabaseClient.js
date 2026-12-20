/**
 * AI MASTER 360 - Zero-Dependency Supabase REST & Auth Client
 * Supports:
 * - Email Sign Up / Sign In / Sign Out
 * - Google OAuth Sign In (when enabled in Supabase Dashboard)
 * - Server-verified RBAC role loading from public.profiles
 * - Safe, non-destructive LocalStorage -> Supabase migration (preserves LocalStorage!)
 * - Cross-device sync for Favorites, History, Published Tools, and Private Workspace
 *
 * SECURITY:
 * - Uses ONLY public SUPABASE_URL + SUPABASE_ANON_KEY protected by PostgreSQL RLS.
 * - NEVER embeds service_role keys or hardcoded admin passwords.
 * - NEVER activates paid tiers automatically.
 */
import { store } from '../store.js';

const SESSION_KEY = 'edu_ai_pro_supabase_session_v1';

class SupabaseService {
  getConfig() {
    const cfg = store.getState().siteConfig?.cloudDbConfig || {};
    const globalCfg = (typeof window !== 'undefined' && window.EDU_AI_PRO_PUBLIC_CONFIG) || {};
    const url = (cfg.supabaseUrl || globalCfg.supabaseUrl || '').trim().replace(/\/+$/, '');
    const anonKey = (cfg.supabaseAnonKey || globalCfg.supabaseAnonKey || '').trim();
    const hasPublicConfig = Boolean((globalCfg.supabaseUrl || '').trim() && (globalCfg.supabaseAnonKey || '').trim());
    const mode = hasPublicConfig ? 'supabase' : (cfg.supabaseUrl ? (cfg.mode || 'supabase') : (url && anonKey ? 'supabase' : (cfg.mode || 'localStorage')));
    return {
      url,
      anonKey,
      enabled: mode === 'supabase' && Boolean(url && anonKey)
    };
  }

  isConfigured() {
    return this.getConfig().enabled;
  }

  getSession() {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  saveSession(session) {
    if (!session) localStorage.removeItem(SESSION_KEY);
    else localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  }

  _headers(withAuth = true) {
    const { anonKey } = this.getConfig();
    const session = this.getSession();
    const h = {
      apikey: anonKey,
      'Content-Type': 'application/json'
    };
    if (withAuth && session?.access_token) {
      h.Authorization = `Bearer ${session.access_token}`;
    } else if (anonKey && anonKey.startsWith('eyJ')) {
      h.Authorization = `Bearer ${anonKey}`;
    }
    return h;
  }

  async refreshSession() {
    const session = this.getSession();
    if (!session?.refresh_token) return null;
    const { url, anonKey } = this.getConfig();
    if (!url || !anonKey) return null;
    try {
      const res = await fetch(`${url}/auth/v1/token?grant_type=refresh_token`, {
        method: 'POST',
        headers: { apikey: anonKey, 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh_token: session.refresh_token })
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.access_token) return null;
      const nextSession = {
        ...session,
        access_token: data.access_token,
        refresh_token: data.refresh_token || session.refresh_token,
        expires_at: data.expires_at || (Math.floor(Date.now() / 1000) + Number(data.expires_in || 3600))
      };
      this.saveSession(nextSession);
      return nextSession;
    } catch {
      return null;
    }
  }

  async _fetchJson(path, options = {}, _retried = false) {
    const { url } = this.getConfig();
    if (!url) throw new Error('Chưa cấu hình Supabase Project URL.');
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timeoutMs = options.timeoutMs || 45000;
    const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
    let res;
    try {
      res = await fetch(`${url}${path}`, {
        ...options,
        signal: controller?.signal,
        headers: { ...this._headers(options.withAuth !== false), ...(options.headers || {}) }
      });
    } catch (err) {
      if (err?.name === 'AbortError') {
        throw new Error('Kết nối tới máy chủ Supabase quá thời gian chờ (45 giây). Vui lòng kiểm tra mạng và thử lại.');
      }
      throw err;
    } finally {
      if (timer) clearTimeout(timer);
    }
    const text = await res.text();
    let data = null;
    try { data = text ? JSON.parse(text) : null; } catch { data = text; }
    if (!res.ok) {
      const msg = data?.msg || data?.error_description || data?.message || `Lỗi máy chủ (${res.status})`;
      const isJwtExpired = res.status === 401 || /jwt expired|invalid jwt|token.*expired/i.test(String(msg));
      if (isJwtExpired && options.withAuth !== false && !_retried && this.getSession()?.refresh_token) {
        const refreshed = await this.refreshSession();
        if (refreshed?.access_token) {
          return this._fetchJson(path, options, true);
        }
      }
      throw new Error(msg);
    }
    return data;
  }

  /**
   * Real live connection check against Supabase REST API
   */
  async testConnection() {
    if (!this.isConfigured()) {
      return { ok: false, message: 'Chưa nhập đầy đủ Supabase URL và Anon Key.' };
    }
    try {
      await this._fetchJson('/rest/v1/site_settings?select=id&limit=1', { method: 'GET' });
      return { ok: true, message: 'Kết nối Supabase thành công! Đã xác nhận bảng site_settings sẵn sàng.' };
    } catch (err) {
      return { ok: false, message: `Kết nối thất bại: ${err.message}. Hãy kiểm tra URL, Anon Key và đảm bảo đã chạy supabase/schema.sql.` };
    }
  }

  async signUpWithEmail(email, password, fullName) {
    const data = await this._fetchJson('/auth/v1/signup', {
      method: 'POST',
      withAuth: false,
      body: JSON.stringify({ email, password, data: { full_name: fullName } })
    });
    if (data?.access_token) {
      this.saveSession(data);
      await this.syncProfileToStore();
    }
    return data;
  }

  async signInWithEmail(email, password) {
    const data = await this._fetchJson('/auth/v1/token?grant_type=password', {
      method: 'POST',
      withAuth: false,
      body: JSON.stringify({ email, password })
    });
    this.saveSession(data);
    await this.syncProfileToStore();
    return data;
  }

  getGoogleOAuthUrl() {
    const { url } = this.getConfig();
    if (!url) return '';
    const redirectTo = encodeURIComponent(window.location.href.split('#')[0]);
    return `${url}/auth/v1/authorize?provider=google&redirect_to=${redirectTo}&prompt=select_account`;
  }

  /**
   * Capture OAuth callback tokens or errors from URL hash if redirected back from Google Sign-In
   */
  async handleOAuthCallbackIfPresent() {
    const rawHash = window.location.hash || '';
    if (rawHash.includes('error=')) {
      const errParams = new URLSearchParams(rawHash.replace(/^#/, ''));
      const errDesc = errParams.get('error_description') || errParams.get('error') || 'Đăng nhập Google không thành công.';
      window.location.hash = '#tai-khoan';
      throw new Error(decodeURIComponent(errDesc.replace(/\+/g, ' ')));
    }
    if (!rawHash.includes('access_token=')) return false;
    const params = new URLSearchParams(rawHash.replace(/^#/, ''));
    const access_token = params.get('access_token');
    const refresh_token = params.get('refresh_token');
    if (!access_token) return false;
    this.saveSession({ access_token, refresh_token });
    window.location.hash = '#tai-khoan';
    await this.syncProfileToStore();
    return true;
  }

  async refreshSessionIfNeeded() {
    const session = this.getSession();
    if (!session?.refresh_token) return false;
    try {
      const data = await this._fetchJson('/auth/v1/token?grant_type=refresh_token', {
        method: 'POST',
        withAuth: false,
        body: JSON.stringify({ refresh_token: session.refresh_token })
      });
      if (data?.access_token) {
        this.saveSession({ access_token: data.access_token, refresh_token: data.refresh_token || session.refresh_token });
        return true;
      }
    } catch {
      this.saveSession(null);
    }
    return false;
  }

  async signOut() {
    try {
      if (this.isConfigured() && this.getSession()?.access_token) {
        await this._fetchJson('/auth/v1/logout', { method: 'POST' });
      }
    } catch { /* ignore network errors during signout */ }
    this.saveSession(null);
    store.update((s) => {
      s.user = { signedIn: false, name: 'Khách truy cập', email: '', role: 'guest', avatarInitial: 'K', authSource: 'local' };
    });
  }

  /**
   * Fetches server-verified user & role from public.profiles (enforced by RLS)
   */
  async syncProfileToStore() {
    const session = this.getSession();
    if (!this.isConfigured() || !session?.access_token) return null;
    let userObj;
    try {
      userObj = await this._fetchJson('/auth/v1/user', { method: 'GET' });
    } catch (err) {
      const refreshed = await this.refreshSessionIfNeeded();
      if (!refreshed) throw err;
      userObj = await this._fetchJson('/auth/v1/user', { method: 'GET' });
    }
    const rows = await this._fetchJson(`/rest/v1/profiles?id=eq.${encodeURIComponent(userObj.id)}&select=*`, { method: 'GET' });
    const prof = rows?.[0] || { full_name: userObj.user_metadata?.full_name || userObj.email, role: 'member' };

    store.update((s) => {
      s.user = {
        signedIn: true,
        id: userObj.id,
        name: prof.full_name || userObj.email,
        email: userObj.email,
        role: prof.role || 'member',
        planType: prof.plan_type || (prof.role === 'pro' ? 'yearly' : 'trial'),
        planExpiresAt: prof.plan_expires_at || '',
        referralCode: prof.referral_code || '',
        referredBy: prof.referred_by || s.activeReferralCode || '',
        avatarInitial: (prof.full_name || userObj.email || 'U').charAt(0).toUpperCase(),
        authSource: 'supabase'
      };
    });
    store.recordMemberLogin({
      name: prof.full_name || userObj.email,
      email: userObj.email,
      role: prof.role || 'member',
      authSource: 'supabase',
      referredBy: prof.referred_by || ''
    });
    return prof;
  }

  /**
   * Server-verified Admin APIs: list all registered/logged-in accounts & grant roles/plans/CTV codes
   */
  async adminListProfiles() {
    if (!this.isConfigured()) throw new Error('Chưa cấu hình kết nối Supabase.');
    return await this._fetchJson('/rest/v1/profiles?select=*&order=created_at.desc', { method: 'GET' });
  }

  async adminUpdateProfile(userId, patch) {
    if (!this.isConfigured()) throw new Error('Chưa cấu hình kết nối Supabase.');
    return await this._fetchJson(`/rest/v1/profiles?id=eq.${encodeURIComponent(userId)}`, {
      method: 'PATCH',
      headers: { Prefer: 'return=representation' },
      body: JSON.stringify(patch)
    });
  }

  async adminListRecentOrders() {
    if (!this.isConfigured() || !this.getSession()?.access_token) return [];
    return await this._fetchJson('/rest/v1/orders?select=*&order=created_at.desc&limit=15', { method: 'GET', timeoutMs: 30000 });
  }

  _mapToolFromCloud(t) {
    return {
      id: t.id, name: t.name, titleColor: t.title_color || '#DC2626', avatarUrl: t.avatar_url || './assets/images/logo.nhat.jpg',
      desc: t.description || '', category: t.category || 'Công cụ AI', guide: t.guide || '',
      websiteUrl: t.website_url || '', aiStudioUrl: t.ai_studio_url || '', driveUrl: t.drive_url || '',
      youtubeUrl: t.youtube_url || '', qrImageUrl: t.qr_image_url || '', htmlContent: t.html_content || '',
      resourceFileName: t.resource_file_name || '', promptText: t.prompt_text || '',
      price: Number(t.price || 0), accessType: t.access_type || 'free',
      status: t.status || 'published', order: t.sort_order ?? 999
    };
  }

  _mapResourceFromCloud(r) {
    return {
      id: r.id,
      title: r.title,
      desc: r.description || '',
      detailIntro: r.detail_intro || '',
      coverUrl: r.cover_image_url || '',
      level: r.level || 'THCS',
      grade: r.grade || 'Đa lớp',
      subject: r.subject || 'Tổng hợp',
      bookSeries: r.book_series || 'Dùng chung',
      semester: r.semester || 'Cả năm',
      weekNo: r.week_no || 'Tất cả tuần',
      topic: r.topic || '',
      lessonName: r.lesson_name || '',
      resourceType: r.resource_type || r.format || 'Giáo án Word',
      format: r.format || r.resource_type || 'Liên kết ngoài',
      size: r.file_size || 'Liên kết ngoài',
      author: r.author_name || 'AI MASTER 360',
      source: r.source_name || '',
      keywords: r.keywords || '',
      files: Array.isArray(r.files) ? r.files : [],
      links: Array.isArray(r.links) ? r.links : [],
      url: r.url || '',
      videoUrl: r.video_url || '',
      qrImageUrl: r.qr_image_url || '',
      isPaid: Boolean(r.is_paid),
      price: Number(r.price || 0),
      views: Number(r.views || 0),
      downloads: Number(r.downloads || 0),
      submittedBy: r.submitted_by || '',
      status: r.status || 'published',
      storageType: 'supabase',
      createdAt: r.created_at || '',
      updatedAt: r.updated_at ? new Date(r.updated_at).toLocaleDateString('vi-VN') : new Date().toLocaleDateString('vi-VN')
    };
  }

  /**
   * Public catalog pull for ALL visitors (including guests without login):
   * Fetches published Tools, Resources & Site Settings from Supabase via RLS Public Read.
   */
  async pullPublicCatalog() {
    if (!this.isConfigured()) return { ok: false, changed: false };
    try {
      const [tools, resources, settingsRows] = await Promise.all([
        this._fetchJson('/rest/v1/tools?select=*&order=sort_order.asc', { method: 'GET', withAuth: false, timeoutMs: 35000 }).catch(() => null),
        this._fetchJson('/rest/v1/resources?select=*&order=updated_at.desc', { method: 'GET', withAuth: false, timeoutMs: 35000 }).catch(() => null),
        this._fetchJson('/rest/v1/site_settings?id=eq.main&select=*', { method: 'GET', withAuth: false, timeoutMs: 35000 }).catch(() => null)
      ]);
      let changed = false;
      store.update((s) => {
        if (Array.isArray(tools) && tools.length) {
          const localById = new Map((s.customTools || []).map((t) => [t.id, t]));
          const cloudMapped = tools.map((t) => {
            const mapped = this._mapToolFromCloud(t);
            const prev = localById.get(mapped.id);
            return prev ? { ...mapped, audioUrl: mapped.audioUrl || prev.audioUrl || '', audioFileMeta: prev.audioFileMeta || null, videoFileMeta: prev.videoFileMeta || null } : mapped;
          });
          const cloudIds = new Set(cloudMapped.map((t) => t.id));
          const unsyncedLocal = (s.customTools || []).filter((t) => t && t._unsynced && !cloudIds.has(t.id));
          s.customTools = [...unsyncedLocal, ...cloudMapped];
          changed = true;
        }
        if (Array.isArray(resources) && resources.length) {
          const cloudRes = resources.map((r) => this._mapResourceFromCloud(r));
          const map = new Map(cloudRes.map((r) => [r.id, r]));
          (s.resources || []).forEach((loc) => { if (!map.has(loc.id)) map.set(loc.id, loc); });
          s.resources = Array.from(map.values());
          changed = true;
        }
        const stRow = Array.isArray(settingsRows) ? settingsRows[0] : null;
        if (stRow?.config && typeof stRow.config === 'object') {
          const cloudCfg = stRow.config;
          if (cloudCfg.resourceTaxonomy && Array.isArray(cloudCfg.resourceTaxonomy.levels) && cloudCfg.resourceTaxonomy.levels.length) {
            s.resourceTaxonomy = cloudCfg.resourceTaxonomy;
          }
          if (Array.isArray(cloudCfg.announcements)) {
            s.announcements = cloudCfg.announcements.filter((a) => a && !['ann-1', 'ann-2', 'ann-3'].includes(a.id));
          }
          if (Array.isArray(cloudCfg.shopProducts)) {
            s.products = cloudCfg.shopProducts;
          }
          const cloudPay = cloudCfg.paymentConfig && typeof cloudCfg.paymentConfig === 'object' ? cloudCfg.paymentConfig : null;
          const mergedPaymentConfig = cloudPay && String(cloudPay.accountNumber || '').trim()
            ? { ...(s.siteConfig.paymentConfig || {}), ...cloudPay }
            : (s.siteConfig.paymentConfig || {});
          const mergedMembershipConfig = {
            ...(s.siteConfig.membershipConfig || {}),
            ...(cloudCfg.membershipConfig && typeof cloudCfg.membershipConfig === 'object' ? cloudCfg.membershipConfig : {})
          };
          s.siteConfig = {
            ...s.siteConfig,
            ...cloudCfg,
            paymentConfig: mergedPaymentConfig,
            membershipConfig: mergedMembershipConfig,
            // Keep upgraded Cover Hub (#sec-cover-hub + 6 UX upgrades) active by default unless explicitly toggled with portalCoverModeV2
            portalCoverMode: cloudCfg.portalCoverModeV2 !== undefined ? Boolean(cloudCfg.portalCoverModeV2) : true,
            // Always preserve active cloudDbConfig so we never accidentally disconnect
            cloudDbConfig: s.siteConfig.cloudDbConfig
          };
          changed = true;
        }
      });
      return { ok: true, changed, toolsCount: tools?.length || 0, resourcesCount: resources?.length || 0 };
    } catch {
      return { ok: false, changed: false };
    }
  }

  /**
   * Server-verified Admin instant publish helpers (auto-fallback if optional qr_image_url/video_url column not migrated yet)
   */
  async adminUpsertTool(t, idx = 1) {
    if (!this.isConfigured() || !this.getSession()?.access_token) return { ok: false, localOnly: true };
    const row = {
      id: t.id, name: t.name, title_color: t.titleColor || '#DC2626',
      avatar_url: t.avatarUrl || './assets/images/logo.nhat.jpg', description: t.desc || '',
      category: t.category || 'Công cụ AI', guide: t.guide || '', website_url: t.websiteUrl || '',
      ai_studio_url: t.aiStudioUrl || '', drive_url: t.driveUrl || '', youtube_url: t.youtubeUrl || '',
      qr_image_url: t.qrImageUrl || '', html_content: t.htmlContent || '',
      resource_file_name: t.resourceFileName || '', prompt_text: t.promptText || '',
      price: Number(t.price || 0), access_type: t.accessType === 'paid' ? 'paid' : 'free',
      status: t.status === 'published' ? 'published' : 'draft', sort_order: Number(t.order || idx)
    };
    try {
      await this._fetchJson('/rest/v1/tools', {
        method: 'POST',
        headers: { Prefer: 'resolution=merge-duplicates' },
        body: JSON.stringify(row)
      });
      return { ok: true };
    } catch (err) {
      if (/qr_image_url|PGRST204|42703/i.test(err?.message || '')) {
        delete row.qr_image_url;
        await this._fetchJson('/rest/v1/tools', {
          method: 'POST',
          headers: { Prefer: 'resolution=merge-duplicates' },
          body: JSON.stringify(row)
        });
        return { ok: true, legacyColumns: true };
      }
      throw err;
    }
  }

  async adminDeleteTool(toolId) {
    if (!this.isConfigured() || !this.getSession()?.access_token) return { ok: false, localOnly: true };
    await this._fetchJson(`/rest/v1/tools?id=eq.${encodeURIComponent(toolId)}`, { method: 'DELETE' });
    return { ok: true };
  }

  async adminUpsertResource(r) {
    if (!this.isConfigured() || !this.getSession()?.access_token) return { ok: false, localOnly: true };
    const fullRow = {
      id: r.id,
      title: r.title,
      description: r.desc || '',
      detail_intro: r.detailIntro || '',
      cover_image_url: r.coverUrl || '',
      level: r.level || 'THCS',
      grade: r.grade || 'Đa lớp',
      subject: r.subject || 'Tổng hợp',
      book_series: r.bookSeries || 'Dùng chung',
      semester: r.semester || 'Cả năm',
      week_no: r.weekNo || 'Tất cả tuần',
      topic: r.topic || '',
      lesson_name: r.lessonName || '',
      resource_type: r.resourceType || r.format || 'Giáo án Word',
      format: r.format || r.resourceType || 'Liên kết ngoài',
      file_size: r.size || 'Liên kết ngoài',
      author_name: r.author || 'AI MASTER 360',
      source_name: r.source || '',
      keywords: r.keywords || '',
      files: Array.isArray(r.files) ? r.files : [],
      links: Array.isArray(r.links) ? r.links : [],
      url: r.url || (r.links?.[0]?.url || ''),
      video_url: r.videoUrl || '',
      qr_image_url: r.qrImageUrl || '',
      is_paid: Boolean(r.isPaid),
      price: Number(r.price || 0),
      views: Number(r.views || 0),
      downloads: Number(r.downloads || 0),
      status: r.status || 'published',
      updated_at: new Date().toISOString()
    };
    if (r.submittedBy) fullRow.submitted_by = r.submittedBy;

    try {
      await this._fetchJson('/rest/v1/resources', {
        method: 'POST',
        headers: { Prefer: 'resolution=merge-duplicates' },
        body: JSON.stringify(fullRow)
      });
      return { ok: true };
    } catch (err) {
      if (/PGRST204|42703|column|Could not find/i.test(err?.message || '')) {
        const legacyRow = {
          id: r.id, title: r.title, description: r.desc || '', level: r.level || 'THCS',
          grade: r.grade || 'Đa lớp', subject: r.subject || 'Tổng hợp', book_series: r.bookSeries || 'Dùng chung',
          format: r.format || r.resourceType || 'Liên kết ngoài', file_size: r.size || 'Liên kết ngoài',
          url: r.url || (r.links?.[0]?.url || ''), is_paid: Boolean(r.isPaid),
          status: r.status === 'published' ? 'published' : 'draft'
        };
        await this._fetchJson('/rest/v1/resources', {
          method: 'POST',
          headers: { Prefer: 'resolution=merge-duplicates' },
          body: JSON.stringify(legacyRow)
        });
        return { ok: true, legacyColumns: true };
      }
      throw err;
    }
  }

  async adminDeleteResource(resId) {
    if (!this.isConfigured() || !this.getSession()?.access_token) return { ok: false, localOnly: true };
    await this._fetchJson(`/rest/v1/resources?id=eq.${encodeURIComponent(resId)}`, { method: 'DELETE' });
    return { ok: true };
  }

  async adminSaveSiteSettings() {
    if (!this.isConfigured() || !this.getSession()?.access_token) return { ok: false, localOnly: true };
    const s = store.getState();
    const configPayload = {
      ...s.siteConfig,
      resourceTaxonomy: s.resourceTaxonomy,
      announcements: s.announcements || [],
      shopProducts: s.products || []
    };
    await this._fetchJson('/rest/v1/site_settings', {
      method: 'POST',
      headers: { Prefer: 'resolution=merge-duplicates' },
      body: JSON.stringify({ id: 'main', config: configPayload, menu_items: s.menuItems })
    });
    return { ok: true };
  }

  /**
   * Pulls public published content + signed-in user's favorites/history across devices
   * Never wipes LocalStorage on failure.
   */
  async pullFromCloud() {
    if (!this.isConfigured()) throw new Error('Chưa cấu hình kết nối Supabase.');
    const tools = await this._fetchJson('/rest/v1/tools?select=*&order=sort_order.asc', { method: 'GET' });
    const resources = await this._fetchJson('/rest/v1/resources?select=*&order=updated_at.desc', { method: 'GET' }).catch(() => null);
    const session = this.getSession();
    let cloudFavs = null;
    let cloudHist = null;
    let cloudPrivate = null;

    if (session?.access_token) {
      const userObj = await this._fetchJson('/auth/v1/user', { method: 'GET' });
      cloudFavs = await this._fetchJson(`/rest/v1/user_favorites?user_id=eq.${encodeURIComponent(userObj.id)}&select=*`, { method: 'GET' });
      cloudHist = await this._fetchJson(`/rest/v1/user_history?user_id=eq.${encodeURIComponent(userObj.id)}&order=used_at.desc&limit=40`, { method: 'GET' });
      const privRows = await this._fetchJson(`/rest/v1/user_private_data?user_id=eq.${encodeURIComponent(userObj.id)}&select=*`, { method: 'GET' });
      cloudPrivate = privRows?.[0] || null;
    }

    store.update((s) => {
      if (Array.isArray(tools) && tools.length) {
        s.customTools = tools.map((t) => this._mapToolFromCloud(t));
      }
      if (Array.isArray(resources) && resources.length) {
        const cloudRes = resources.map((r) => this._mapResourceFromCloud(r));
        const map = new Map(cloudRes.map((r) => [r.id, r]));
        (s.resources || []).forEach((loc) => { if (!map.has(loc.id)) map.set(loc.id, loc); });
        s.resources = Array.from(map.values());
      }
      if (Array.isArray(cloudFavs)) {
        // Merge without losing existing local favorites
        const map = new Map((s.favorites || []).map((f) => [f.id, f]));
        cloudFavs.forEach((cf) => map.set(cf.item_id, { id: cf.item_id, name: cf.item_name, category: cf.category, route: cf.route, savedAt: cf.saved_at }));
        s.favorites = Array.from(map.values());
      }
      if (Array.isArray(cloudHist) && cloudHist.length) {
        s.history = cloudHist.map((h) => ({ id: String(h.id), title: h.title, route: h.route, category: h.category, at: new Date(h.used_at).toLocaleString('vi-VN') }));
      }
      if (cloudPrivate) {
        if (cloudPrivate.homeroom && Object.keys(cloudPrivate.homeroom).length) s.homeroom = cloudPrivate.homeroom;
        if (Array.isArray(cloudPrivate.saved_drafts) && cloudPrivate.saved_drafts.length) s.savedDrafts = cloudPrivate.saved_drafts;
        if (Array.isArray(cloudPrivate.saved_templates) && cloudPrivate.saved_templates.length) s.savedDocTemplates = cloudPrivate.saved_templates;
        if (cloudPrivate.game_storage && Object.keys(cloudPrivate.game_storage).length) s.gameStorage = { ...(s.gameStorage || {}), ...cloudPrivate.game_storage };
        if (cloudPrivate.course_progress && Object.keys(cloudPrivate.course_progress).length) s.courseProgress = { ...(s.courseProgress || {}), ...cloudPrivate.course_progress };
      }
      s.siteConfig.cloudDbConfig.lastSyncAt = new Date().toLocaleString('vi-VN');
    });
    return { toolsCount: tools?.length || 0, favCount: cloudFavs?.length || 0, syncedPrivate: Boolean(cloudPrivate) };
  }

  /**
   * Non-destructive migration: pushes existing LocalStorage favorites, history,
   * and (if server-verified admin) custom tools & settings up to Supabase.
   * LocalStorage remains intact!
   */
  async pushLocalToCloud() {
    if (!this.isConfigured()) throw new Error('Chưa cấu hình kết nối Supabase.');
    const session = this.getSession();
    if (!session?.access_token) throw new Error('Vui lòng đăng nhập tài khoản Supabase trước khi đồng bộ lên máy chủ.');
    const userObj = await this._fetchJson('/auth/v1/user', { method: 'GET' });
    const s = store.getState();

    // 1. Sync user's own favorites (RLS allows user_id = auth.uid())
    if ((s.favorites || []).length) {
      const favRows = s.favorites.map((f) => ({
        user_id: userObj.id, item_id: f.id, item_name: f.name, category: f.category || '', route: f.route || '#trang-chu'
      }));
      await this._fetchJson('/rest/v1/user_favorites', {
        method: 'POST',
        headers: { Prefer: 'resolution=merge-duplicates' },
        body: JSON.stringify(favRows)
      });
    }

    // 2. Sync user's private workspace (Homeroom, Drafts, Templates, Game Question Sets)
    await this._fetchJson('/rest/v1/user_private_data', {
      method: 'POST',
      headers: { Prefer: 'resolution=merge-duplicates' },
      body: JSON.stringify({
        user_id: userObj.id,
        homeroom: s.homeroom || {},
        saved_drafts: s.savedDrafts || [],
        saved_templates: s.savedDocTemplates || [],
        game_storage: s.gameStorage || {},
        course_progress: s.courseProgress || {}
      })
    });

    // 3. If server-verified Admin, also publish site_settings & custom tools
    let adminSyncedTools = 0;
    if (s.user?.role === 'admin') {
      await this._fetchJson('/rest/v1/site_settings', {
        method: 'POST',
        headers: { Prefer: 'resolution=merge-duplicates' },
        body: JSON.stringify({ id: 'main', config: s.siteConfig, menu_items: s.menuItems })
      });
      if ((s.customTools || []).length) {
        const toolRows = s.customTools.map((t, idx) => ({
          id: t.id, name: t.name, title_color: t.titleColor || '#DC2626',
          avatar_url: t.avatarUrl || './assets/images/logo.nhat.jpg', description: t.desc,
          category: t.category, guide: t.guide || '', website_url: t.websiteUrl || '',
          ai_studio_url: t.aiStudioUrl || '', drive_url: t.driveUrl || '', youtube_url: t.youtubeUrl || '',
          html_content: t.htmlContent || '', resource_file_name: t.resourceFileName || '',
          prompt_text: t.promptText || '', price: Number(t.price || 0),
          access_type: t.accessType || 'free', status: t.status || 'published',
          sort_order: idx + 1, created_by: userObj.id
        }));
        await this._fetchJson('/rest/v1/tools', {
          method: 'POST',
          headers: { Prefer: 'resolution=merge-duplicates' },
          body: JSON.stringify(toolRows)
        });
        adminSyncedTools = toolRows.length;
      }
    }

    store.update((st) => { st.siteConfig.cloudDbConfig.lastSyncAt = new Date().toLocaleString('vi-VN'); });
    return { favSynced: (s.favorites || []).length, adminSyncedTools };
  }
}

export const supabaseService = new SupabaseService();
