create table study_sessions (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  date date not null,
  subject text not null,
  resource_id uuid,
  started_at timestamptz not null,
  ended_at timestamptz,
  duration_seconds integer,
  distraction_count integer default 0,
  focus_score integer check (focus_score between 0 and 100),
  notes text,
  understanding_rating integer check (understanding_rating between 1 and 5),
  mode text check (mode in ('pomodoro', 'custom', 'stopwatch')) default 'pomodoro',
  created_at timestamptz default now()
);

alter table study_sessions enable row level security;

create policy "Users can manage own sessions"
  on study_sessions for all using (auth.uid() = user_id);

create index on study_sessions(user_id, date desc);
