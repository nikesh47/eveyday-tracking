create table goals (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  title text not null,
  description text,
  target_description text,
  progress integer default 0 check (progress between 0 and 100),
  status text check (status in ('on_track', 'at_risk', 'behind', 'completed')) default 'on_track',
  milestones jsonb default '[]',
  weekly_tasks jsonb default '[]',
  color text default 'green',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table goals enable row level security;

create policy "Users can manage own goals"
  on goals for all using (auth.uid() = user_id);
