/**
 * AI MASTER 360 - Supabase Edge Function: Webhook Thanh toán VietQR Tự động (SePay / Casso / PayOS)
 *
 * CHỨC NĂNG:
 * 1. Xác thực khóa bí mật WEBHOOK_SECRET trong header (chống giả mạo giao dịch).
 * 2. Trích xuất mã đơn hàng định dạng AM360-XXXXXX từ nội dung chuyển khoản ngân hàng.
 * 3. Đối chiếu số tiền chuyển khoản >= tổng tiền đơn hàng trong bảng public.orders.
 * 4. Tự động cập nhật đơn hàng thành 'paid' và nâng cấp vai trò tài khoản trong public.profiles -> 'pro'.
 *
 * BIẾN MÔI TRƯỜNG BÍ MẬT (Cài trên Supabase Dashboard -> Edge Functions -> Secrets):
 * - SUPABASE_URL
 * - SUPABASE_SERVICE_ROLE_KEY  (CHỈ chạy phía máy chủ Edge Function, tuyệt đối không đưa xuống trình duyệt)
 * - PAYMENT_WEBHOOK_SECRET     (Chuỗi bí mật bạn tự đặt và nhập giống hệt bên SePay / Casso / PayOS)
 */

// @ts-ignore Deno runtime on Supabase Edge Functions
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

// @ts-ignore Deno global
Deno.serve(async (req: Request) => {
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method Not Allowed' }), { status: 405 });
  }

  // @ts-ignore Deno env
  const expectedSecret = Deno.env.get('PAYMENT_WEBHOOK_SECRET') || '';
  const authHeader = req.headers.get('authorization') || req.headers.get('x-webhook-secret') || '';

  if (!expectedSecret || !authHeader.includes(expectedSecret)) {
    return new Response(JSON.stringify({ error: 'Unauthorized webhook signature' }), { status: 401 });
  }

  let payload: Record<string, unknown>;
  try {
    payload = await req.json();
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON payload' }), { status: 400 });
  }

  // Tương thích định dạng phổ biến của SePay / Casso / PayOS
  const transferContent = String(
    payload.content || payload.description || (payload.data as Record<string, unknown>)?.description || ''
  ).toUpperCase();
  const transferAmount = Number(
    payload.transferAmount || payload.amount || (payload.data as Record<string, unknown>)?.amount || 0
  );

  const match = transferContent.match(/AM360-[A-Z0-9-]+/);
  if (!match) {
    return new Response(JSON.stringify({ ignored: true, reason: 'Không tìm thấy mã đơn AM360- trong nội dung chuyển khoản.' }), { status: 200 });
  }

  const orderCode = match[0];

  // @ts-ignore Deno env
  const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
  // @ts-ignore Deno env
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
  const adminClient = createClient(supabaseUrl, serviceRoleKey);

  // 1. Tìm đơn hàng đang chờ thanh toán
  const { data: order, error: findErr } = await adminClient
    .from('orders')
    .select('*')
    .or(`order_code.eq.${orderCode},id.eq.${orderCode}`)
    .maybeSingle();

  if (findErr || !order) {
    return new Response(JSON.stringify({ error: `Không tìm thấy đơn hàng ${orderCode}` }), { status: 404 });
  }

  if (order.status === 'paid') {
    return new Response(JSON.stringify({ ok: true, message: 'Đơn hàng đã được kích hoạt trước đó.' }), { status: 200 });
  }

  const orderTotal = Number(order.total ?? order.total_amount ?? 0);
  if (transferAmount < orderTotal) {
    return new Response(JSON.stringify({
      ok: false,
      reason: `Số tiền chuyển (${transferAmount}) nhỏ hơn tổng đơn hàng (${orderTotal}).`
    }), { status: 200 });
  }

  // 2. Đánh dấu đơn hàng đã thanh toán
  await adminClient
    .from('orders')
    .update({ status: 'paid' })
    .eq('id', order.id);

  // 3. Tự động kích hoạt Gói Theo Năm (365 ngày) hoặc Gói Vĩnh viễn theo plan_type / mã đơn AM360-LT / AM360-YR
  const resolvedPlan = order.plan_type === 'lifetime' || orderCode.includes('AM360-LT')
    ? 'lifetime'
    : 'yearly';
  const expiresAt = resolvedPlan === 'yearly'
    ? new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString()
    : null;

  if (order.user_id) {
    const { data: prof } = await adminClient
      .from('profiles')
      .select('role')
      .eq('id', order.user_id)
      .maybeSingle();

    if (prof && prof.role !== 'admin') {
      await adminClient
        .from('profiles')
        .update({ role: 'pro', plan_type: resolvedPlan, plan_expires_at: expiresAt })
        .eq('id', order.user_id);
    }
  }

  // 4. Đẩy thông báo "THANH TOÁN THÀNH CÔNG" tức thời về Telegram Chủ website (nếu đã cấu hình Secret)
  // @ts-ignore Deno env
  const tgToken = Deno.env.get('TELEGRAM_BOT_TOKEN') || '';
  // @ts-ignore Deno env
  const tgChatId = Deno.env.get('TELEGRAM_CHAT_ID') || '';
  if (tgToken && tgChatId) {
    const planLabel = resolvedPlan === 'lifetime' ? 'Gói Vĩnh viễn' : 'Gói Theo Năm (365 ngày)';
    const msg = `💰 THANH TOÁN THÀNH CÔNG – AI MASTER 360\n• Mã đơn: ${orderCode}\n• Gói: ${planLabel}\n• Số tiền: ${transferAmount.toLocaleString('vi-VN')} đ\n• Khách hàng: ${order.customer_name || 'Thành viên'}`;
    await fetch(`https://api.telegram.org/bot${tgToken}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: tgChatId, text: msg })
    }).catch(() => {});
  }

  return new Response(JSON.stringify({
    ok: true,
    orderCode,
    status: 'paid',
    planType: resolvedPlan,
    planExpiresAt: expiresAt,
    upgradedUserId: order.user_id || null
  }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' }
  });
});
