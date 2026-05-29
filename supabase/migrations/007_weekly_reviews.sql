create table weekly_reviews (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  week_start date not null,
  week_end date not null,
  deep_work_hours numeric(5,2),
  study_hours numeric(5,2),
  ai_coding_hours numeric(5,2),
  applications_sent integer,
  gym_sessions integer,
  cooked_meals integer,
  german_hours numeric(5,2),
  social_hours numeric(5,2),
  sleep_nights integer,
  focus_score integer,
  reflection_wins text,
  reflection_blockers text,
  reflection_differently text,
  reflection_next_week text,
  ai_summary text,
  created_at timestamptz default now(),
  unique(user_id, week_start)
);

alter table weekly_reviews enable row level security;

create policy "Users can manage own weekly reviews"
  on weekly_reviews for all using (auth.uid() = user_id);
