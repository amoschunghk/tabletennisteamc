-- ============================================================================
-- HKSAPID Table Tennis Team C Management System — Supabase PostgreSQL Schema
-- Run this entire script in your Supabase Project -> SQL Editor -> New Query
-- ============================================================================

-- 1. Profiles (extends auth.users)
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text not null,
  full_name text not null,
  role text not null default 'student' check (role in ('student', 'coach')),
  squad text not null default 'main' check (squad in ('main', 'reserve', 'coach')),
  player_number integer,
  phone text,
  emergency_contact text,
  created_at timestamptz not null default now()
);

-- 2. Training Sessions (課堂時間表)
create table if not exists public.training_sessions (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  session_date date not null,
  start_time text not null,
  end_time text not null,
  venue text not null,
  coaches text not null default '',
  remarks text default '',
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

-- 3. Attendance Records (簽到及點名記錄)
create table if not exists public.attendance_records (
  id uuid default gen_random_uuid() primary key,
  session_id uuid references public.training_sessions(id) on delete cascade not null,
  student_id uuid references public.profiles(id) on delete cascade not null,
  status text not null check (status in ('present', 'late', 'leave', 'absent')),
  eta_time text,
  reason text,
  recorded_by uuid references public.profiles(id) on delete set null,
  updated_at timestamptz not null default now(),
  unique (session_id, student_id)
);

-- 4. Leave Requests (請假申請)
create table if not exists public.leave_requests (
  id uuid default gen_random_uuid() primary key,
  student_id uuid references public.profiles(id) on delete cascade not null,
  session_id uuid references public.training_sessions(id) on delete set null,
  leave_date date not null,
  reason text not null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  reviewed_by uuid references public.profiles(id) on delete set null,
  review_note text,
  created_at timestamptz not null default now()
);

-- 5. Late Notifications (遲到通知)
create table if not exists public.late_notifications (
  id uuid default gen_random_uuid() primary key,
  student_id uuid references public.profiles(id) on delete cascade not null,
  session_id uuid references public.training_sessions(id) on delete set null,
  late_date date not null,
  eta_time text not null,
  reason text default '',
  created_at timestamptz not null default now()
);

-- 6. Announcements (最新公告)
create table if not exists public.announcements (
  id uuid default gen_random_uuid() primary key,
  title_zh text not null,
  title_en text not null,
  content_zh text not null,
  content_en text not null,
  is_pinned boolean not null default false,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

-- ============================================================================
-- Helper Function: check if current user is a coach (avoids RLS recursion)
-- ============================================================================
create or replace function public.is_coach()
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'coach'
  );
$$;

-- ============================================================================
-- Auto-create profile on user signup
-- ============================================================================
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, role, squad, player_number, phone)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data->>'full_name', split_part(coalesce(new.email, 'User'), '@', 1)),
    coalesce(new.raw_user_meta_data->>'role', 'student'),
    coalesce(new.raw_user_meta_data->>'squad', 'main'),
    nullif(new.raw_user_meta_data->>'player_number', '')::integer,
    new.raw_user_meta_data->>'phone'
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ============================================================================
-- Row Level Security (RLS)
-- ============================================================================
alter table public.profiles enable row level security;
alter table public.training_sessions enable row level security;
alter table public.attendance_records enable row level security;
alter table public.leave_requests enable row level security;
alter table public.late_notifications enable row level security;
alter table public.announcements enable row level security;

-- Profiles: users read own profile; coaches read & update all profiles
drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile" on public.profiles
  for select using (auth.uid() = id or public.is_coach());

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile" on public.profiles
  for update using (auth.uid() = id or public.is_coach());

-- Training sessions: all authenticated users can read; coaches can manage
drop policy if exists "Authenticated users view sessions" on public.training_sessions;
create policy "Authenticated users view sessions" on public.training_sessions
  for select to authenticated using (true);

drop policy if exists "Coaches manage sessions" on public.training_sessions;
create policy "Coaches manage sessions" on public.training_sessions
  for all using (public.is_coach());

-- Attendance records: students view/upsert own; coaches manage all
drop policy if exists "Students view own attendance, coaches view all" on public.attendance_records;
create policy "Students view own attendance, coaches view all" on public.attendance_records
  for select using (auth.uid() = student_id or public.is_coach());

drop policy if exists "Students sign in own attendance, coaches manage all" on public.attendance_records;
create policy "Students sign in own attendance, coaches manage all" on public.attendance_records
  for insert with check (auth.uid() = student_id or public.is_coach());

drop policy if exists "Students update own attendance, coaches update all" on public.attendance_records;
create policy "Students update own attendance, coaches update all" on public.attendance_records
  for update using (auth.uid() = student_id or public.is_coach());

drop policy if exists "Coaches delete attendance" on public.attendance_records;
create policy "Coaches delete attendance" on public.attendance_records
  for delete using (public.is_coach());

-- Leave requests: students view/create own; coaches manage all
drop policy if exists "Students view own leave, coaches view all" on public.leave_requests;
create policy "Students view own leave, coaches view all" on public.leave_requests
  for select using (auth.uid() = student_id or public.is_coach());

drop policy if exists "Students create own leave" on public.leave_requests;
create policy "Students create own leave" on public.leave_requests
  for insert with check (auth.uid() = student_id or public.is_coach());

drop policy if exists "Coaches update leave requests" on public.leave_requests;
create policy "Coaches update leave requests" on public.leave_requests
  for update using (public.is_coach());

-- Late notifications: students view/create own; coaches view all
drop policy if exists "Students view own late notices, coaches view all" on public.late_notifications;
create policy "Students view own late notices, coaches view all" on public.late_notifications
  for select using (auth.uid() = student_id or public.is_coach());

drop policy if exists "Students create own late notices" on public.late_notifications;
create policy "Students create own late notices" on public.late_notifications
  for insert with check (auth.uid() = student_id or public.is_coach());

-- Announcements: all authenticated users can read; coaches manage
drop policy if exists "Authenticated users view announcements" on public.announcements;
create policy "Authenticated users view announcements" on public.announcements
  for select to authenticated using (true);

drop policy if exists "Coaches manage announcements" on public.announcements;
create policy "Coaches manage announcements" on public.announcements
  for all using (public.is_coach());
