create table profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  name text not null,
  start_date date not null default current_date,
  goal_statement text,
  created_at timestamptz default now()
);

alter table profiles enable row level security;

create policy "Users can read own profile"
  on profiles for select using (auth.uid() = id);

create policy "Users can update own profile"
  on profiles for update using (auth.uid() = id);

create policy "Users can insert own profile"
  on profiles for insert with check (auth.uid() = id);
