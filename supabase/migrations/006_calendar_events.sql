create table calendar_events (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  date date not null,
  title text not null,
  type text check (type in ('plan', 'goal', 'note', 'deadline')) default 'plan',
  goal_id uuid references goals(id) on delete set null,
  completed boolean default false,
  created_at timestamptz default now()
);

alter table calendar_events enable row level security;

create policy "Users can manage own events"
  on calendar_events for all using (auth.uid() = user_id);

create index on calendar_events(user_id, date);
