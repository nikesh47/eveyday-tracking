create table monthly_letters (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  month_start date not null,
  month_label text not null,
  letter_text text,
  avg_daily_score numeric(4,2),
  total_study_hours numeric(6,2),
  best_week_score integer,
  toughest_day date,
  growth_score integer,
  stats_snapshot jsonb,
  generated_at timestamptz,
  created_at timestamptz default now(),
  unique(user_id, month_start)
);

alter table monthly_letters enable row level security;

create policy "Users can manage own letters"
  on monthly_letters for all using (auth.uid() = user_id);
