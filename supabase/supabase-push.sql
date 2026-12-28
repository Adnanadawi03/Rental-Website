-- جدول أجهزة الإشعارات (نفس النسخة المفعّلة عند المستخدم)
create table if not exists push_subs (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  endpoint text not null,
  sub jsonb not null,
  created_at timestamptz default now(),
  primary key (user_id, endpoint)
);
alter table push_subs enable row level security;
create policy "own push subs" on push_subs for all using (user_id = auth.uid()) with check (user_id = auth.uid());
