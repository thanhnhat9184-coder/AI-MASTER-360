/**
 * AI MASTER 360 - Mau Cau Hinh Ket Noi Supabase (Khong chua mat khau hay secret key)
 *
 * HUONG DAN:
 * 1. Chi su dung SUPABASE_URL va SUPABASE_ANON_KEY (khoa cong khai co bao ve bang PostgreSQL RLS).
 * 2. TUYET DOI KHONG dat SUPABASE_SERVICE_ROLE_KEY hay GEMINI_API_KEY vao ma nguon trinh duyet!
 * 3. Ban co the nhap truc tiep 2 gia tri nay trong: Trang Quan tri (#quan-tri) -> Muc 8. CSDL Truc tuyen.
 */
export const PUBLIC_CLOUD_CONFIG = {
  provider: 'supabase',
  supabaseUrl: '', // VD: 'https://abcdefghijk.supabase.co'
  supabaseAnonKey: '' // Khoa 'anon public' trong Supabase Dashboard -> Project Settings -> API
};
