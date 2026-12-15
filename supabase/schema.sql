-- ============================================================================
-- AI MASTER 360 - CAU TRUC CO SO DU LIEU & PHAN QUYEN BAO MAT (SUPABASE FREE TIER)
-- Chay toan bo tep nay trong: Supabase Dashboard -> SQL Editor -> New Query -> Run
-- ============================================================================

-- 1. Bang Ho so Nguoi dung & Phan quyen (lien ket chat voi auth.users cua may chu)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text default 'Thành viên mới',
  avatar_url text default '',
  role text not null default 'member' check (role in ('member', 'ctv', 'pro', 'admin')),
  plan_type text not null default 'trial' check (plan_type in ('trial', 'yearly', 'lifetime')),
  plan_expires_at timestamptz,
  referral_code text unique,
  referred_by text default '',
  commission_rate numeric not null default 25,
  is_blocked boolean not null default false,
  last_login_at timestamptz default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Tu dong tao profile vai tro 'member' khi nguoi dung dang ky (Email hoac Google)
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data->>'avatar_url', ''),
    'member'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Ham kiem tra quyen Quan tri vien o phia may chu (dung trong moi chinh sach RLS)
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- Ngan nguoi dung tu nang quyen role len 'admin' khi tu sua ho so
-- (Van cho phep SQL Editor / service_role webhook co auth.uid() is null cap quyen)
create or replace function public.prevent_role_escalation()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  if auth.uid() is not null
     and (new.role is distinct from old.role or new.plan_type is distinct from old.plan_type or new.plan_expires_at is distinct from old.plan_expires_at)
     and not public.is_admin() then
    raise exception 'Không có quyền tự thay đổi vai trò hoặc gói cước trả phí.';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_prevent_role_escalation on public.profiles;
create trigger trg_prevent_role_escalation
  before update on public.profiles
  for each row execute procedure public.prevent_role_escalation();

-- 2. Cau hinh Website (Thuong hieu, Logo, Slogan, Banner, Menu, Lien he)
create table if not exists public.site_settings (
  id text primary key default 'main',
  config jsonb not null default '{}'::jsonb,
  menu_items jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

-- 3. Danh muc / Chuyen muc
create table if not exists public.categories (
  id text primary key,
  name text not null,
  slug text unique not null,
  sort_order int not null default 0,
  visible boolean not null default true,
  created_at timestamptz not null default now()
);

-- 4. Cong cu, App AI & Tro choi HTML
create table if not exists public.tools (
  id text primary key,
  name text not null,
  title_color text default '#DC2626',
  avatar_url text default './assets/images/logo.nhat.jpg',
  description text not null,
  category text not null,
  guide text default '',
  website_url text default '',
  ai_studio_url text default '',
  drive_url text default '',
  youtube_url text default '',
  qr_image_url text default '',
  html_content text default '',
  resource_file_name text default '',
  prompt_text text default '',
  price numeric not null default 0,
  access_type text not null default 'free' check (access_type in ('free', 'paid')),
  status text not null default 'draft' check (status in ('published', 'draft')),
  sort_order int not null default 0,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 5. Kho Hoc lieu (Word, Excel, PowerPoint, PDF, HTML, Video, Am thanh, Link Drive, Da tep)
create table if not exists public.resources (
  id text primary key,
  title text not null,
  description text default '',
  detail_intro text default '',
  cover_image_url text default '',
  level text not null default 'THCS',
  grade text default '',
  subject text default '',
  book_series text default '',
  semester text default 'Cả năm',
  week_no text default 'Tất cả tuần',
  topic text default '',
  lesson_name text default '',
  resource_type text default 'Giáo án Word',
  format text not null default 'Giáo án Word',
  file_size text default '',
  author_name text default 'AI MASTER 360',
  source_name text default '',
  keywords text default '',
  files jsonb not null default '[]'::jsonb,
  links jsonb not null default '[]'::jsonb,
  url text default '',
  video_url text default '',
  qr_image_url text default '',
  is_paid boolean not null default false,
  price numeric not null default 0,
  views int not null default 0,
  downloads int not null default 0,
  submitted_by uuid references auth.users(id) on delete set null,
  status text not null default 'published' check (status in ('published', 'draft', 'pending', 'hidden')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 6. Kho Prompt & Skill AI
create table if not exists public.prompts (
  id text primary key,
  name text not null,
  category text not null,
  version text default 'v1.0',
  description text default '',
  guide text default '',
  prompt_body text not null,
  is_paid boolean not null default false,
  status text not null default 'published' check (status in ('published', 'draft')),
  updated_at timestamptz not null default now()
);

-- 7. San pham so (Cua hang), Khoa hoc & Bai viet
create table if not exists public.products (
  id text primary key,
  name text not null,
  category text not null,
  price numeric not null default 0,
  sale_price numeric not null default 0,
  description text default '',
  preview text default '',
  status text not null default 'published' check (status in ('published', 'draft')),
  updated_at timestamptz not null default now()
);

create table if not exists public.courses (
  id text primary key,
  title text not null,
  category text not null,
  duration text default '',
  description text default '',
  video_url text default '',
  lessons jsonb not null default '[]'::jsonb,
  is_paid boolean not null default false,
  status text not null default 'published' check (status in ('published', 'draft')),
  updated_at timestamptz not null default now()
);

create table if not exists public.articles (
  id text primary key,
  title text not null,
  category text not null,
  summary text default '',
  content text default '',
  status text not null default 'published' check (status in ('published', 'draft')),
  created_at timestamptz not null default now()
);

-- 8. Cong cu Yeu thich theo tung tai khoan (Dong bo May tinh <-> Dien thoai)
create table if not exists public.user_favorites (
  user_id uuid not null references auth.users(id) on delete cascade,
  item_id text not null,
  item_name text not null,
  category text default '',
  route text default '#trang-chu',
  saved_at timestamptz not null default now(),
  primary key (user_id, item_id)
);

-- 9. Lich su su dung theo tung tai khoan (Dong bo May tinh <-> Dien thoai)
create table if not exists public.user_history (
  id bigserial primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  route text not null,
  category text default '',
  used_at timestamptz not null default now()
);

-- 10. Khong gian du lieu rieng tu (So chu nhiem, Ban nhap ND30, Bo cau hoi tro choi)
-- Bao mat tuyet doi: chi chu tai khoan moi duoc doc/ghi du lieu cua chinh minh
create table if not exists public.user_private_data (
  user_id uuid primary key references auth.users(id) on delete cascade,
  homeroom jsonb default '{}'::jsonb,
  saved_drafts jsonb default '[]'::jsonb,
  saved_templates jsonb default '[]'::jsonb,
  game_storage jsonb default '{}'::jsonb,
  course_progress jsonb default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- 11. Don hang Cua hang (Mac dinh 'Chờ đối soát thanh toán' - Khong tu xac nhan)
create table if not exists public.orders (
  id text primary key,
  order_code text unique,
  user_id uuid references auth.users(id) on delete set null,
  customer_name text not null,
  contact text not null,
  plan_type text not null default 'product' check (plan_type in ('product', 'yearly', 'lifetime')),
  referral_code text default '',
  items jsonb not null default '[]'::jsonb,
  total numeric not null default 0,
  status text not null default 'Chờ đối soát thanh toán',
  created_at timestamptz not null default now()
);

-- 12. Bang Hoa hong Cong tac vien qua Ma moi (Affiliate)
create table if not exists public.affiliate_commissions (
  id bigserial primary key,
  order_id text references public.orders(id) on delete cascade,
  ctv_user_id uuid references auth.users(id) on delete set null,
  referral_code text not null,
  order_total numeric not null default 0,
  commission_rate numeric not null default 25,
  commission_amount numeric not null default 0,
  status text not null default 'pending' check (status in ('pending', 'paid')),
  created_at timestamptz not null default now()
);

alter table public.affiliate_commissions enable row level security;
drop policy if exists "CTV view own commissions or admin" on public.affiliate_commissions;
create policy "CTV view own commissions or admin" on public.affiliate_commissions
  for select using (auth.uid() = ctv_user_id or public.is_admin());
drop policy if exists "Only admin manage commissions" on public.affiliate_commissions;
create policy "Only admin manage commissions" on public.affiliate_commissions
  for all using (public.is_admin());

-- ============================================================================
-- BAT ROW-LEVEL SECURITY (RLS) CHO TOAN BO CAC BANG
-- ============================================================================
alter table public.profiles enable row level security;
alter table public.site_settings enable row level security;
alter table public.categories enable row level security;
alter table public.tools enable row level security;
alter table public.resources enable row level security;
alter table public.prompts enable row level security;
alter table public.products enable row level security;
alter table public.courses enable row level security;
alter table public.articles enable row level security;
alter table public.user_favorites enable row level security;
alter table public.user_history enable row level security;
alter table public.user_private_data enable row level security;
alter table public.orders enable row level security;

-- CHINH SACH PROFILES
drop policy if exists "Xem ho so cua chinh minh hoac admin" on public.profiles;
create policy "Xem ho so cua chinh minh hoac admin" on public.profiles
  for select using (auth.uid() = id or public.is_admin());
drop policy if exists "Sua ho so cua chinh minh hoac admin" on public.profiles;
create policy "Sua ho so cua chinh minh hoac admin" on public.profiles
  for update using (auth.uid() = id or public.is_admin());

-- CHINH SACH NOI DUNG CONG KHAI (Khach/Thanh vien chi doc ban da xuat ban; Admin toan quyen)
drop policy if exists "Public read settings" on public.site_settings;
create policy "Public read settings" on public.site_settings for select using (true);
drop policy if exists "Admin write settings" on public.site_settings;
create policy "Admin write settings" on public.site_settings for all using (public.is_admin());

drop policy if exists "Public read categories" on public.categories;
create policy "Public read categories" on public.categories for select using (visible = true or public.is_admin());
drop policy if exists "Admin manage categories" on public.categories;
create policy "Admin manage categories" on public.categories for all using (public.is_admin());

drop policy if exists "Public read published tools" on public.tools;
create policy "Public read published tools" on public.tools for select using (status = 'published' or public.is_admin());
drop policy if exists "Admin manage tools" on public.tools;
create policy "Admin manage tools" on public.tools for all using (public.is_admin());

drop policy if exists "Public read published resources" on public.resources;
create policy "Public read published resources" on public.resources for select using (status = 'published' or auth.uid() = submitted_by or public.is_admin());
drop policy if exists "Member submit pending resource" on public.resources;
create policy "Member submit pending resource" on public.resources for insert with check (auth.uid() = submitted_by and status = 'pending');
drop policy if exists "Admin manage resources" on public.resources;
create policy "Admin manage resources" on public.resources for all using (public.is_admin());

drop policy if exists "Public read published prompts" on public.prompts;
create policy "Public read published prompts" on public.prompts for select using (status = 'published' or public.is_admin());
drop policy if exists "Admin manage prompts" on public.prompts;
create policy "Admin manage prompts" on public.prompts for all using (public.is_admin());

drop policy if exists "Public read published products" on public.products;
create policy "Public read published products" on public.products for select using (status = 'published' or public.is_admin());
drop policy if exists "Admin manage products" on public.products;
create policy "Admin manage products" on public.products for all using (public.is_admin());

drop policy if exists "Public read published courses" on public.courses;
create policy "Public read published courses" on public.courses for select using (status = 'published' or public.is_admin());
drop policy if exists "Admin manage courses" on public.courses;
create policy "Admin manage courses" on public.courses for all using (public.is_admin());

drop policy if exists "Public read published articles" on public.articles;
create policy "Public read published articles" on public.articles for select using (status = 'published' or public.is_admin());
drop policy if exists "Admin manage articles" on public.articles;
create policy "Admin manage articles" on public.articles for all using (public.is_admin());

-- CHINH SACH DU LIEU CA NHAN RIENG TU (Chi chu tai khoan doc/ghi/xoa)
drop policy if exists "Owner manage own favorites" on public.user_favorites;
create policy "Owner manage own favorites" on public.user_favorites
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "Owner manage own history" on public.user_history;
create policy "Owner manage own history" on public.user_history
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "Owner manage own private workspace" on public.user_private_data;
create policy "Owner manage own private workspace" on public.user_private_data
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- CHINH SACH DON HANG
drop policy if exists "Anyone can create pending order" on public.orders;
create policy "Anyone can create pending order" on public.orders
  for insert with check (status = 'Chờ đối soát thanh toán');
drop policy if exists "User view own orders or admin" on public.orders;
create policy "User view own orders or admin" on public.orders
  for select using (auth.uid() = user_id or public.is_admin());
drop policy if exists "Only admin update order reconciliation" on public.orders;
create policy "Only admin update order reconciliation" on public.orders
  for update using (public.is_admin());

-- ============================================================================
-- HUONG DAN CAP QUYEN QUAN TRI VIEN DAU TIEN (CHAY RIENG SAU KHI BAN DANG KY)
-- Thay 'email-cua-ban@gmail.com' bang email ban da dang ky tren web:
-- update public.profiles set role = 'admin' where email = 'email-cua-ban@gmail.com';
-- ============================================================================
