create table if not exists rent_data (
  user_id uuid primary key references auth.users(id) on delete cascade,
  json text not null,
  updated_at timestamptz not null default now()
);

alter table rent_data enable row level security;

create policy "own data" on rent_data
  for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());
