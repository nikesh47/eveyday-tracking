create table resources (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  title text not null,
  type text check (type in ('course', 'book', 'paper', 'video', 'other')) not null,
  url text,
  total_units integer,
  current_unit integer default 0,
  unit_label text default 'chapter',
  hours_invested numeric(6,2) default 0,
  understanding_avg numeric(3,2),
  linked_subject text,
  status text check (status in ('not_started', 'in_progress', 'completed', 'paused')) default 'not_started',
  notes text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table resources enable row level security;

create policy "Users can manage own resources"
  on resources for all using (auth.uid() = user_id);
