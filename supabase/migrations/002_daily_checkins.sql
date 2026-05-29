create table daily_checkins (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  date date not null,
  scores jsonb not null default '{}',
  total_score integer not null default 0,
  reflection_priorities text,
  reflection_proud text,
  reflection_distraction text,
  reflection_tomorrow text,
  mood integer check (mood between 1 and 5),
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique(user_id, date)
);

alter table daily_checkins enable row level security;

create policy "Users can manage own checkins"
  on daily_checkins for all using (auth.uid() = user_id);

create index on daily_checkins(user_id, date desc);
