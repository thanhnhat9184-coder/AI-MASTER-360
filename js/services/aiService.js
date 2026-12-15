/**
 * AI MASTER 360 - Dịch vụ Kết nối AI Trực tiếp (Gemini REST API / Cloudflare Workers Proxy)
 *
 * 3 CHẾ ĐỘ HOẠT ĐỘNG MINH BẠCH & AN TOÀN:
 * 1. 'offline' (Mặc định - 0 đồng): Không gọi API ngoài; chỉ tạo khung mẫu chuẩn & Prompt tối ưu.
 * 2. 'proxy' (Khuyên dùng cho web cộng đồng): Gọi Cloudflare Worker Proxy của chủ website
 *    (GEMINI_API_KEY được giấu tuyệt đối trong biến môi trường máy chủ Cloudflare).
 * 3. 'byok' (Bring Your Own Key - Giáo viên tự dùng Key Google AI Studio cá nhân miễn phí):
 *    Key chỉ lưu cục bộ trong sessionStorage của trình duyệt hiện tại, KHÔNG xuất ra file backup
 *    và KHÔNG nằm trong mã nguồn công khai.
 */
import { store } from '../store.js';

const BYOK_SESSION_KEY = 'ai_master_360_user_gemini_key_session';

export const GEMINI_MODELS = [
  { id: 'gemini-2.5-flash', label: 'Gemini 2.5 Flash (Nhanh, tối ưu gói miễn phí)' },
  { id: 'gemini-2.5-pro', label: 'Gemini 2.5 Pro (Chuyên sâu giáo án & văn bản dài)' }
];

class AiService {
  getConfig() {
    const apiCfg = store.getState().siteConfig?.apiConfig || {};
    const proxyUrl = (apiCfg.endpointProxyUrl || '').trim().replace(/\/+$/, '');
    const model = apiCfg.model || 'gemini-2.5-flash';
    const userKey = this.getSessionApiKey();
    const mode = apiCfg.aiMode || (proxyUrl ? 'proxy' : (userKey ? 'byok' : 'offline'));
    return {
      mode, // 'offline' | 'proxy' | 'byok'
      proxyUrl,
      model,
      hasSessionKey: Boolean(userKey),
      isReady: (mode === 'proxy' && Boolean(proxyUrl)) || (mode === 'byok' && Boolean(userKey))
    };
  }

  getSessionApiKey() {
    try {
      return (sessionStorage.getItem(BYOK_SESSION_KEY) || '').trim();
    } catch {
      return '';
    }
  }

  setSessionApiKey(key) {
    const clean = (key || '').trim();
    try {
      if (!clean) sessionStorage.removeItem(BYOK_SESSION_KEY);
      else sessionStorage.setItem(BYOK_SESSION_KEY, clean);
    } catch { /* ignore storage restrictions */ }
  }

  getModeLabel() {
    const cfg = this.getConfig();
    if (cfg.mode === 'proxy' && cfg.proxyUrl) return `AI Trực tiếp qua Cloudflare Proxy (${cfg.model})`;
    if (cfg.mode === 'byok' && cfg.hasSessionKey) return `AI Trực tiếp bằng Key cá nhân – BYOK (${cfg.model})`;
    return 'Chế độ Mẫu ngoại tuyến (0 đồng – Chưa kết nối API AI)';
  }

  /**
   * Real live connection test — NEVER fakes success
   */
  async testConnection() {
    const cfg = this.getConfig();
    if (!cfg.isReady) {
      return {
        ok: false,
        message: 'Chưa cấu hình AI trực tiếp. Hãy chọn chế độ Cloudflare Worker Proxy (nhập URL Worker) hoặc chế độ BYOK (nhập Gemini API Key cá nhân miễn phí từ Google AI Studio).'
      };
    }
    try {
      const reply = await this.generateText({
        systemInstruction: 'Bạn là trợ lý AI MASTER 360. Trả lời ngắn gọn đúng 1 câu bằng tiếng Việt.',
        prompt: 'Xác nhận kết nối thành công với AI MASTER 360.'
      });
      return {
        ok: true,
        message: `Kết nối AI thực tế thành công (${cfg.model})! Phản hồi: "${reply.slice(0, 140)}"`
      };
    } catch (err) {
      return {
        ok: false,
        message: `Kiểm thử AI chưa thành công: ${err.message}`
      };
    }
  }

  /**
   * Generate Vietnamese educational / administrative text via configured Proxy or BYOK Gemini API
   */
  async generateText({ prompt, systemInstruction = '', temperature = 0.65 }) {
    const cfg = this.getConfig();
    if (!cfg.isReady) {
      throw new Error('Chưa bật chế độ AI trực tiếp. Vào Công cụ AI (#cong-cu-ai) hoặc Trang Quản trị (#quan-tri → Mục 8) để cấu hình Cloudflare Worker Proxy hoặc nhập Gemini API Key cá nhân (BYOK).');
    }

    const payload = {
      model: cfg.model,
      prompt: String(prompt || '').trim(),
      systemInstruction: String(systemInstruction || 'Bạn là trợ lý chuyên môn giáo dục và hành chính Việt Nam của hệ thống AI MASTER 360. Trình bày chuẩn tiếng Việt, rõ ràng, khoa học, sẵn sàng sử dụng ngay.').trim(),
      temperature
    };

    if (cfg.mode === 'proxy') {
      const endpoint = cfg.proxyUrl.endsWith('/api/gemini') ? cfg.proxyUrl : `${cfg.proxyUrl}/api/gemini`;
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || `Lỗi Cloudflare Proxy (${res.status}). Hãy kiểm tra URL Worker và cấu hình CORS.`);
      }
      if (!data.text) throw new Error('Máy chủ Proxy không trả về nội dung văn bản.');
      return data.text;
    }

    // Mode: BYOK (Direct browser -> Google Gemini REST API using user's own session key)
    const apiKey = this.getSessionApiKey();
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(cfg.model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const body = {
      contents: [{ role: 'user', parts: [{ text: payload.prompt }] }],
      generationConfig: { temperature: payload.temperature }
    };
    if (payload.systemInstruction) {
      body.systemInstruction = { parts: [{ text: payload.systemInstruction }] };
    }

    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const msg = data?.error?.message || `Lỗi Gemini API (${res.status})`;
      throw new Error(msg);
    }
    const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || '';
    if (!text) throw new Error('Gemini API không trả về nội dung (có thể bị chặn bộ lọc an toàn hoặc hết hạn mức miễn phí).');
    return text;
  }
}

export const aiService = new AiService();
