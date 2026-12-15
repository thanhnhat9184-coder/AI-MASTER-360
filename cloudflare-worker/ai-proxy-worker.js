/**
 * AI MASTER 360 - Cloudflare Workers Serverless AI Proxy (Gói Miễn phí: 100.000 request/ngày)
 *
 * MỤC ĐÍCH:
 * - Giấu tuyệt đối GEMINI_API_KEY trong biến môi trường bí mật trên máy chủ Cloudflare
 *   (TUYỆT ĐỐI không bao giờ lộ ra trình duyệt của người dùng).
 * - Chỉ cho phép gọi từ tên miền chính thức của AI MASTER 360 (CORS whitelist).
 * - Giới hạn độ dài Prompt chống lạm dụng.
 *
 * CÀI ĐẶT SECRET TRÊN CLOUDFLARE:
 *   wrangler secret put GEMINI_API_KEY
 *   (hoặc vào Cloudflare Dashboard -> Workers -> Settings -> Variables & Secrets -> Add Secret: GEMINI_API_KEY)
 */

const ALLOWED_ORIGINS = [
  'https://thanhnhat9184-coder.github.io',
  'http://localhost:8080',
  'http://127.0.0.1:8080'
];

const ALLOWED_MODELS = new Set([
  'gemini-2.5-flash',
  'gemini-2.5-pro'
]);

function corsHeaders(origin) {
  const allow = ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0];
  return {
    'Access-Control-Allow-Origin': allow,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Vary': 'Origin'
  };
}

function jsonRes(body, status, origin) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...corsHeaders(origin)
    }
  });
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const url = new URL(request.url);

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders(origin) });
    }

    // Health check endpoint
    if (request.method === 'GET' && (url.pathname === '/' || url.pathname === '/health')) {
      return jsonRes({
        ok: true,
        service: 'AI MASTER 360 Gemini & Notify Proxy',
        hasApiKeyConfigured: Boolean(env.GEMINI_API_KEY),
        hasTelegramNotifyConfigured: Boolean(env.TELEGRAM_BOT_TOKEN && env.TELEGRAM_CHAT_ID)
      }, 200, origin);
    }

    // Secure Telegram Push Notification endpoint for Admin (Visit / New Order / Payment Success)
    // Secrets TELEGRAM_BOT_TOKEN & TELEGRAM_CHAT_ID live ONLY on Cloudflare server!
    if (request.method === 'POST' && url.pathname === '/api/notify') {
      if (origin && !ALLOWED_ORIGINS.includes(origin)) {
        return jsonRes({ error: 'Tên miền không nằm trong danh sách được phép.' }, 403, origin);
      }
      if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHAT_ID) {
        return jsonRes({ error: 'Worker chưa cài đặt bí mật TELEGRAM_BOT_TOKEN và TELEGRAM_CHAT_ID.' }, 500, origin);
      }
      let ev;
      try { ev = await request.json(); } catch { return jsonRes({ error: 'JSON không hợp lệ.' }, 400, origin); }
      const text = `${String(ev?.title || 'AI MASTER 360').slice(0, 120)}\n${String(ev?.message || '').slice(0, 500)}`;
      const tgRes = await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: env.TELEGRAM_CHAT_ID, text })
      });
      if (!tgRes.ok) return jsonRes({ error: `Telegram API báo lỗi (${tgRes.status}).` }, 502, origin);
      return jsonRes({ ok: true, delivered: 'telegram' }, 200, origin);
    }

    if (request.method !== 'POST' || url.pathname !== '/api/gemini') {
      return jsonRes({ error: 'Endpoint không hợp lệ. Sử dụng POST /api/gemini hoặc POST /api/notify.' }, 404, origin);
    }

    if (origin && !ALLOWED_ORIGINS.includes(origin)) {
      return jsonRes({ error: 'Tên miền không nằm trong danh sách được phép truy cập Proxy.' }, 403, origin);
    }

    if (!env.GEMINI_API_KEY) {
      return jsonRes({ error: 'Máy chủ Proxy chưa được cấu hình biến bí mật GEMINI_API_KEY.' }, 500, origin);
    }

    let payload;
    try {
      payload = await request.json();
    } catch {
      return jsonRes({ error: 'Dữ liệu JSON không hợp lệ.' }, 400, origin);
    }

    const prompt = String(payload?.prompt || '').trim();
    const systemInstruction = String(payload?.systemInstruction || '').trim();
    const model = ALLOWED_MODELS.has(payload?.model) ? payload.model : 'gemini-2.5-flash';
    const temperature = Math.min(1.2, Math.max(0, Number(payload?.temperature ?? 0.65)));

    if (!prompt) {
      return jsonRes({ error: 'Thiếu nội dung prompt.' }, 400, origin);
    }
    if (prompt.length > 16000) {
      return jsonRes({ error: 'Prompt vượt quá giới hạn an toàn 16.000 ký tự.' }, 413, origin);
    }

    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(env.GEMINI_API_KEY)}`;
    const body = {
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: { temperature }
    };
    if (systemInstruction) {
      body.systemInstruction = { parts: [{ text: systemInstruction }] };
    }

    const upstream = await fetch(geminiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });

    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      return jsonRes({
        error: data?.error?.message || `Lỗi Gemini API (${upstream.status})`
      }, upstream.status, origin);
    }

    const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || '';
    return jsonRes({ ok: true, model, text }, 200, origin);
  }
};
