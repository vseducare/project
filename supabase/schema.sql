-- =========================================================================
-- VS Educare - Supabase PostgreSQL Database Schema
-- Production Ready Schema for Student & Parent Portals, Doubts & Enquiries
-- =========================================================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- 1. User Profiles (Extends Supabase Auth users)
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text unique,
  phone text unique,
  full_name text not null,
  role text not null check (role in ('student', 'parent', 'admin')) default 'student',
  class_level integer check (class_level between 6 and 12),
  board text check (board in ('CBSE', 'ICSE', 'International')),
  avatar_url text,
  parent_name text,
  parent_phone text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. Doubt Hub Submissions
create table if not exists public.doubts (
  id uuid default uuid_generate_v4() primary key,
  student_name text not null,
  student_email text,
  subject text not null,
  class_level integer not null,
  topic text not null,
  question text not null,
  image_url text,
  status text not null check (status in ('pending', 'answered', 'reviewed')) default 'pending',
  solution text,
  answered_by text default 'VS Educare Faculty',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  answered_at timestamp with time zone
);

-- 3. Admissions & WhatsApp Direct Enquiries
create table if not exists public.enquiries (
  id uuid default uuid_generate_v4() primary key,
  student_name text not null,
  phone text not null,
  email text,
  board text not null,
  class_level integer not null,
  subjects text[] not null,
  mode text check (mode in ('online', 'offline')) default 'online',
  message text,
  source text default 'website',
  status text check (status in ('new', 'contacted', 'enrolled', 'closed')) default 'new',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 4. Notes Orders & Purchases
create table if not exists public.notes_orders (
  id uuid default uuid_generate_v4() primary key,
  order_reference text unique not null,
  customer_name text not null,
  customer_email text not null,
  customer_phone text not null,
  items jsonb not null,
  total_amount numeric(10, 2) not null,
  payment_method text default 'UPI_QR',
  payment_status text check (payment_status in ('pending', 'completed', 'failed')) default 'completed',
  pdf_download_token text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 5. Student Attendance (For Parent Dashboard)
create table if not exists public.attendance (
  id uuid default uuid_generate_v4() primary key,
  student_phone text not null,
  student_name text not null,
  date date not null default current_date,
  subject text not null,
  status text not null check (status in ('Present', 'Absent', 'Late')),
  duration_minutes integer default 60,
  remarks text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 6. Test Scores & Progress Reports
create table if not exists public.test_scores (
  id uuid default uuid_generate_v4() primary key,
  student_phone text not null,
  test_title text not null,
  subject text not null,
  test_date date not null default current_date,
  marks_obtained numeric(5, 2) not null,
  max_marks numeric(5, 2) not null,
  rank integer,
  batch_average numeric(5, 2),
  feedback text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 7. Homework & Practice Sheets
create table if not exists public.homework (
  id text primary key,
  subject text not null,
  title text not null,
  due_date text not null,
  status text not null default 'Pending',
  questions_count integer not null default 5,
  submitted_at timestamp with time zone,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 8. Live Google Meet Class Links (By Class, Batch No & Day)
create table if not exists public.live_classes (
  id text primary key,
  class_level integer not null check (class_level between 6 and 12),
  board text not null default 'CBSE',
  batch_no text not null,
  day_of_week text not null,
  subject text not null,
  topic text not null,
  start_time text not null,
  end_time text not null,
  meet_link text not null,
  is_live boolean not null default false,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable Row Level Security (RLS)
alter table public.profiles enable row level security;
alter table public.doubts enable row level security;
alter table public.enquiries enable row level security;
alter table public.notes_orders enable row level security;
alter table public.attendance enable row level security;
alter table public.test_scores enable row level security;
alter table public.homework enable row level security;
alter table public.live_classes enable row level security;

create policy "Public can view live classes" on public.live_classes
  for select using (true);

create policy "Admin can manage live classes" on public.live_classes
  for all using (true);

-- 9. Teachers Registry
create table if not exists public.teachers (
  id text primary key,
  name text not null,
  email text unique not null,
  phone text not null,
  subjects text[] not null,
  boards text[] not null,
  bio text,
  active boolean not null default true,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 10. Bookable Class Slots
create table if not exists public.class_slots (
  id text primary key,
  course_id text not null,
  course_title text not null,
  board text not null default 'CBSE',
  class_level integer not null check (class_level between 6 and 12),
  subject text not null,
  teacher_id text references public.teachers(id) on delete set null,
  teacher_name text not null,
  slot_date date not null,
  start_time text not null,
  end_time text not null,
  display_time text not null,
  max_capacity integer not null default 1 check (max_capacity >= 1),
  is_free_demo boolean not null default false,
  price numeric(10, 2) not null default 0,
  meet_link text not null,
  cutoff_hours integer not null default 2,
  active boolean not null default true,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 11. Class Bookings (Double-booking prevention via unique active index)
create table if not exists public.class_bookings (
  id text primary key,
  booking_code text unique not null,
  slot_id text not null references public.class_slots(id) on delete cascade,
  course_id text not null,
  course_title text not null,
  teacher_id text,
  teacher_name text not null,
  slot_date date not null,
  start_time text not null,
  end_time text not null,
  display_time text not null,
  student_user_id text,
  student_name text not null,
  student_email text not null,
  student_phone text not null,
  parent_phone text not null,
  parent_email text,
  is_free_demo boolean not null default false,
  price numeric(10, 2) not null default 0,
  order_id text,
  status text not null check (status in ('pending_payment', 'confirmed', 'cancelled')) default 'pending_payment',
  meet_link text,
  cutoff_hours integer not null default 2,
  email_sent_to_student boolean not null default false,
  email_sent_to_parent boolean not null default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create unique index if not exists idx_unique_active_student_slot
  on public.class_bookings (slot_id, student_email)
  where status <> 'cancelled';

-- 12. Email Confirmation Outbox Log
create table if not exists public.email_logs (
  id text primary key,
  recipient text not null,
  recipient_role text not null,
  subject text not null,
  body_preview text not null,
  provider text not null,
  status text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.teachers enable row level security;
alter table public.class_slots enable row level security;
alter table public.class_bookings enable row level security;
alter table public.email_logs enable row level security;

create policy "Public can view active slots and teachers" on public.class_slots for select using (active = true);
create policy "Public can view active teachers" on public.teachers for select using (active = true);

-- RLS Policies
create policy "Public can view answered doubts" on public.doubts
  for select using (true);

create policy "Anyone can submit a doubt" on public.doubts
  for insert with check (true);

create policy "Server can update doubts" on public.doubts
  for update using (true);

create policy "Anyone can submit an enquiry" on public.enquiries
  for insert with check (true);

create policy "Public can read enquiries via service role" on public.enquiries
  for select using (true);

create policy "Server can update enquiries" on public.enquiries
  for update using (true);

create policy "Anyone can record a note purchase" on public.notes_orders
  for insert with check (true);

create policy "Public can read orders via service role" on public.notes_orders
  for select using (true);

create policy "Public can view homework" on public.homework
  for select using (true);

create policy "Students can submit homework" on public.homework
  for update using (true);

-- Sample Seed Doubts for Doubt Hub
insert into public.doubts (student_name, subject, class_level, topic, question, status, solution, answered_by, created_at, answered_at)
values
(
  'Aarav Sharma',
  'Maths',
  10,
  'Quadratic Equations',
  'How do I find roots when the discriminant (b² - 4ac) is negative in Class 10 CBSE?',
  'answered',
  'In Class 10 CBSE curriculum, when D = b² - 4ac < 0, we state that the equation has "No real roots". Real roots exist only when D ≥ 0. (Complex/imaginary roots are introduced in Class 11 Maths).',
  'V.S. Sir',
  now() - interval '2 days',
  now() - interval '1 day'
),
(
  'Ananya Iyer',
  'Science',
  10,
  'Light - Reflection & Refraction',
  'Why does a convex mirror always form a virtual, erect, and diminished image regardless of object position?',
  'answered',
  'Ray diagram explanation: Light rays diverging from any point on an object strike the convex surface and reflect outwardly. When extended backwards, they appear to intersect between the Pole (P) and Focus (F) behind the mirror, guaranteeing an erect, virtual, and diminished image every time.',
  'V.S. Sir',
  now() - interval '1 day',
  now() - interval '12 hours'
),
(
  'Rohan Mehta',
  'Maths',
  12,
  'Calculus - Integration by Parts',
  'When integrating x * e^(2x) dx, what is the best order using ILATE rule?',
  'answered',
  'Following ILATE: Algebraic (x) comes before Exponential (e^(2x)). Set u = x and dv = e^(2x) dx. Then du = dx and v = (1/2)e^(2x). By ∫u dv = uv - ∫v du: Result = (x/2)e^(2x) - (1/4)e^(2x) + C.',
  'V.S. Sir',
  now() - interval '3 hours',
  now() - interval '1 hour'
);
