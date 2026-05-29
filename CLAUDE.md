# Transform Tracker — Full Build Plan for Claude Code

## What you are building
A personal self-improvement web app called **Transform Tracker**. It is a
6-month discipline system with daily habit tracking, a Pomodoro study timer,
goal tracking, resource library, AI-powered analytics, and a monthly personal
letter written by AI. The design is dark-themed, sidebar-navigated, and
professional.

---

## Tech stack (do not deviate from this)
- **Framework:** Next.js 14 with App Router and TypeScript
- **Styling:** Tailwind CSS (no other CSS framework)
- **Charts:** Recharts
- **Database + Auth:** Supabase (Postgres + Supabase Auth)
- **Hosting:** Vercel
- **AI:** Google Gemini API via `@google/generative-ai`
  - Gemini 1.5 Flash → daily insights, weekly summaries, resource insights
  - Gemini 1.5 Pro → monthly letter generation
- **Icons:** Lucide React

---

## Design system (apply everywhere)
```
Background:        #0d1117
Surface cards:     #161b22
Borders:           #30363d  (0.5px)
Subtle borders:    #21262d
Text primary:      #e6edf3
Text secondary:    #8b949e
Text muted:        #6e7681
Text hint:         #484f58

Accent green:      #4ade80  (primary action, success, streaks)
Green dark bg:     #1c2d1e
Green border:      #238636

Amber:             #f0b429
Amber dark bg:     #2d2a1a
Amber border:      #9e6a03

Red:               #f85149
Red dark bg:       #2d1a1a
Red border:        #8b3030

Blue:              #60a5fa
Blue dark bg:      #1a2633
Blue border:       #2563ab

Purple:            #a78bfa
Purple dark bg:    #1c1a33
Purple border:     #6d5fad
```

Font sizes: 13px base, 12px small, 11px label, 10px hint.
Font weights: 400 regular, 500 medium only. Never 600 or 700.
Border radius: 8px cards, 6px elements, 12px for larger cards.

---

## Folder structure (create exactly this)
```
transform-tracker/
├── app/
│   ├── (auth)/
│   │   └── login/
│   │       └── page.tsx
│   ├── (app)/
│   │   ├── layout.tsx          ← sidebar + auth wrapper
│   │   ├── dashboard/
│   │   │   └── page.tsx
│   │   ├── checkin/
│   │   │   └── page.tsx
│   │   ├── timer/
│   │   │   └── page.tsx
│   │   ├── calendar/
│   │   │   └── page.tsx
│   │   ├── weekly-review/
│   │   │   └── page.tsx
│   │   ├── monthly-review/
│   │   │   └── page.tsx
│   │   ├── analytics/
│   │   │   └── page.tsx
│   │   ├── goals/
│   │   │   └── page.tsx
│   │   ├── resources/
│   │   │   └── page.tsx
│   │   ├── letters/
│   │   │   └── page.tsx
│   │   ├── history/
│   │   │   └── page.tsx
│   │   └── settings/
│   │       └── page.tsx
│   └── api/
│       ├── checkin/
│       │   └── route.ts
│       ├── timer/
│       │   └── route.ts
│       ├── goals/
│       │   └── route.ts
│       ├── resources/
│       │   └── route.ts
│       ├── weekly-review/
│       │   └── route.ts
│       ├── monthly-review/
│       │   └── route.ts
│       ├── calendar/
│       │   └── route.ts
│       └── ai/
│           ├── insight/
│           │   └── route.ts
│           ├── weekly-summary/
│           │   └── route.ts
│           ├── monthly-letter/
│           │   └── route.ts
│           ├── resource-insight/
│           │   └── route.ts
│           └── goal-insight/
│               └── route.ts
├── components/
│   ├── layout/
│   │   ├── sidebar.tsx
│   │   └── topbar.tsx
│   ├── ui/
│   │   ├── card.tsx
│   │   ├── badge.tsx
│   │   ├── progress-bar.tsx
│   │   ├── stat-card.tsx
│   │   └── ai-insight-box.tsx
│   ├── dashboard/
│   │   ├── score-stats.tsx
│   │   ├── habit-list.tsx
│   │   ├── score-trend-chart.tsx
│   │   └── weekly-targets.tsx
│   ├── checkin/
│   │   ├── habit-scorer.tsx
│   │   ├── reflection-form.tsx
│   │   └── mood-selector.tsx
│   ├── timer/
│   │   ├── ring-timer.tsx
│   │   ├── subject-selector.tsx
│   │   ├── session-log.tsx
│   │   └── pomo-dots.tsx
│   ├── analytics/
│   │   ├── heatmap.tsx
│   │   ├── consistency-bars.tsx
│   │   └── day-of-week-chart.tsx
│   ├── goals/
│   │   ├── goal-card.tsx
│   │   ├── arc-progress.tsx
│   │   └── milestone-list.tsx
│   └── resources/
│       ├── resource-row.tsx
│       └── resource-form.tsx
├── lib/
│   ├── supabase.ts             ← browser client
│   ├── supabase-server.ts      ← server client
│   └── gemini.ts               ← AI client
├── hooks/
│   ├── use-checkin.ts
│   ├── use-timer.ts
│   └── use-goals.ts
├── types/
│   └── index.ts                ← all TypeScript types
├── supabase/
│   └── migrations/
│       ├── 001_profiles.sql
│       ├── 002_daily_checkins.sql
│       ├── 003_study_sessions.sql
│       ├── 004_goals.sql
│       ├── 005_resources.sql
│       ├── 006_calendar_events.sql
│       ├── 007_weekly_reviews.sql
│       └── 008_monthly_letters.sql
├── middleware.ts               ← auth protection
├── .env.local                  ← never commit this
├── .env.example
└── CLAUDE.md                   ← this file
```

---

## Environment variables
Create `.env.local` with:
```bash
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
GEMINI_API_KEY=your_gemini_api_key
```

Create `.env.example` with the same keys but empty values.
Never hardcode any of these values in source files.

---

## Database schema (run these migrations in order in Supabase)

### 001_profiles.sql
```sql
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
```

### 002_daily_checkins.sql
```sql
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
```

### 003_study_sessions.sql
```sql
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
```

### 004_goals.sql
```sql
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
```

### 005_resources.sql
```sql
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
```

### 006_calendar_events.sql
```sql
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
```

### 007_weekly_reviews.sql
```sql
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
```

### 008_monthly_letters.sql
```sql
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
```

---

## TypeScript types (create types/index.ts)
```typescript
export type HabitScores = {
  wake_up: number
  deep_work_1: number
  deep_work_2: number
  cooked_meals: number
  workout: number
  ai_skill: number
  job_search: number
  german: number
  relaxation: number
  sleep: number
  [key: string]: number
}

export type Habit = {
  key: keyof HabitScores
  label: string
  maxScore: number
}

export const HABITS: Habit[] = [
  { key: 'wake_up', label: 'Wake up on time (≤7:30)', maxScore: 3 },
  { key: 'deep_work_1', label: 'Deep work block 1 (9–11)', maxScore: 3 },
  { key: 'deep_work_2', label: 'Deep work block 2 (11:30–1)', maxScore: 3 },
  { key: 'cooked_meals', label: 'Cooked healthy meals', maxScore: 3 },
  { key: 'workout', label: 'Workout / exercise', maxScore: 3 },
  { key: 'ai_skill', label: 'AI skill / project work', maxScore: 3 },
  { key: 'job_search', label: 'Job search / applications', maxScore: 3 },
  { key: 'german', label: 'Learned German', maxScore: 3 },
  { key: 'relaxation', label: 'Relaxation (intentional)', maxScore: 3 },
  { key: 'sleep', label: 'Slept by 11 PM', maxScore: 3 },
]

export const MAX_DAILY_SCORE = HABITS.reduce((sum, h) => sum + h.maxScore, 0) // 30

export type DailyCheckin = {
  id: string
  user_id: string
  date: string
  scores: HabitScores
  total_score: number
  reflection_priorities: string | null
  reflection_proud: string | null
  reflection_distraction: string | null
  reflection_tomorrow: string | null
  mood: number | null
  created_at: string
  updated_at: string
}

export type StudySession = {
  id: string
  user_id: string
  date: string
  subject: StudySubject
  resource_id: string | null
  started_at: string
  ended_at: string | null
  duration_seconds: number | null
  distraction_count: number
  focus_score: number | null
  notes: string | null
  understanding_rating: number | null
  mode: 'pomodoro' | 'custom' | 'stopwatch'
}

export type StudySubject = 'deep_work' | 'ai_coding' | 'german' | 'university' | 'job_search'

export const SUBJECTS: { key: StudySubject; label: string; color: string }[] = [
  { key: 'deep_work', label: 'Deep work', color: '#238636' },
  { key: 'ai_coding', label: 'AI / coding', color: '#2563ab' },
  { key: 'german', label: 'German', color: '#9e6a03' },
  { key: 'university', label: 'University', color: '#6d5fad' },
  { key: 'job_search', label: 'Job search', color: '#0f766e' },
]

export type Goal = {
  id: string
  user_id: string
  title: string
  description: string | null
  target_description: string | null
  progress: number
  status: 'on_track' | 'at_risk' | 'behind' | 'completed'
  milestones: Milestone[]
  weekly_tasks: WeeklyTask[]
  color: string
}

export type Milestone = {
  id: string
  label: string
  done: boolean
}

export type WeeklyTask = {
  id: string
  label: string
  done: boolean
  goal_tag: string
}

export type Resource = {
  id: string
  user_id: string
  title: string
  type: 'course' | 'book' | 'paper' | 'video' | 'other'
  url: string | null
  total_units: number | null
  current_unit: number
  unit_label: string
  hours_invested: number
  understanding_avg: number | null
  linked_subject: StudySubject | null
  status: 'not_started' | 'in_progress' | 'completed' | 'paused'
  notes: string | null
}

export type CalendarEvent = {
  id: string
  user_id: string
  date: string
  title: string
  type: 'plan' | 'goal' | 'note' | 'deadline'
  goal_id: string | null
  completed: boolean
}

export type WeeklyReview = {
  id: string
  user_id: string
  week_start: string
  week_end: string
  deep_work_hours: number | null
  study_hours: number | null
  ai_coding_hours: number | null
  applications_sent: number | null
  gym_sessions: number | null
  cooked_meals: number | null
  german_hours: number | null
  social_hours: number | null
  sleep_nights: number | null
  focus_score: number | null
  reflection_wins: string | null
  reflection_blockers: string | null
  reflection_differently: string | null
  reflection_next_week: string | null
  ai_summary: string | null
}

export type MonthlyLetter = {
  id: string
  user_id: string
  month_start: string
  month_label: string
  letter_text: string | null
  avg_daily_score: number | null
  total_study_hours: number | null
  best_week_score: number | null
  toughest_day: string | null
  growth_score: number | null
  stats_snapshot: Record<string, unknown> | null
  generated_at: string | null
}
```

---

## Core library files

### lib/supabase.ts (browser client)
```typescript
import { createBrowserClient } from '@supabase/ssr'

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}
```

### lib/supabase-server.ts (server client)
```typescript
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

export function createServerSupabaseClient() {
  const cookieStore = cookies()
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) { return cookieStore.get(name)?.value },
        set(name, value, options) { cookieStore.set({ name, value, ...options }) },
        remove(name, options) { cookieStore.set({ name, value: '', ...options }) },
      },
    }
  )
}
```

### lib/gemini.ts
```typescript
import { GoogleGenerativeAI } from '@google/generative-ai'

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!)

export const flashModel = genAI.getGenerativeModel({
  model: 'gemini-1.5-flash',
  generationConfig: { maxOutputTokens: 1000, temperature: 0.7 },
})

export const proModel = genAI.getGenerativeModel({
  model: 'gemini-1.5-pro',
  generationConfig: { maxOutputTokens: 2000, temperature: 0.8 },
})
```

---

## middleware.ts (protects all app routes)
```typescript
import { createServerClient } from '@supabase/ssr'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request: { headers: request.headers } })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name) { return request.cookies.get(name)?.value },
        set(name, value, options) {
          request.cookies.set({ name, value, ...options })
          response = NextResponse.next({ request: { headers: request.headers } })
          response.cookies.set({ name, value, ...options })
        },
        remove(name, options) {
          request.cookies.set({ name, value: '', ...options })
          response = NextResponse.next({ request: { headers: request.headers } })
          response.cookies.set({ name, value: '', ...options })
        },
      },
    }
  )

  const { data: { session } } = await supabase.auth.getSession()

  const isAppRoute = request.nextUrl.pathname.startsWith('/dashboard') ||
    request.nextUrl.pathname.startsWith('/checkin') ||
    request.nextUrl.pathname.startsWith('/timer') ||
    request.nextUrl.pathname.startsWith('/analytics') ||
    request.nextUrl.pathname.startsWith('/goals') ||
    request.nextUrl.pathname.startsWith('/resources') ||
    request.nextUrl.pathname.startsWith('/calendar') ||
    request.nextUrl.pathname.startsWith('/letters') ||
    request.nextUrl.pathname.startsWith('/history') ||
    request.nextUrl.pathname.startsWith('/settings') ||
    request.nextUrl.pathname.startsWith('/weekly-review') ||
    request.nextUrl.pathname.startsWith('/monthly-review')

  if (!session && isAppRoute) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  if (session && request.nextUrl.pathname === '/login') {
    return NextResponse.redirect(new URL('/dashboard', request.url))
  }

  return response
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
}
```

---

## Page-by-page build instructions

---

### PAGE 1: Login (/login)

**File:** `app/(auth)/login/page.tsx`

Build a centered login form on a dark background (#0d1117).
- App logo/name "Transform" in green (#4ade80) top center
- Tagline: "Discipline today. Freedom tomorrow."
- Email input and password input
- "Sign in" button in green
- No "Sign up" link — this is invite-only
- On submit: call `supabase.auth.signInWithPassword({ email, password })`
- On success: redirect to `/dashboard`
- On error: show error message in red
- Show loading spinner on submit button while signing in

---

### PAGE 2: App layout with sidebar

**File:** `app/(app)/layout.tsx`

This wraps every authenticated page. It must:
- Fetch the current user session server-side
- Redirect to `/login` if no session
- Render a sidebar on the left (190px wide) and main content on the right

**Sidebar component** (`components/layout/sidebar.tsx`):

Fixed left sidebar with dark surface (#161b22), right border (#30363d).

Top section:
- Logo: "Transform" in green (#4ade80), 14px medium
- Subtext: "6 months · day X" where X = days since start_date from profiles

Navigation sections and items:
```
MAIN
  Dashboard         (ti-layout-dashboard or home icon)
  Daily check-in    (ti-checkbox or check-square icon)
  Study timer       (ti-timer or clock icon)
  Calendar          (ti-calendar icon)

REVIEW
  Weekly review     (ti-calendar-week icon)
  Monthly review    (ti-calendar-month icon)
  History log       (ti-history icon)

GROWTH
  Goal tracker      (ti-target icon)
  Resource library  (ti-books icon)
  Monthly letter    (ti-mail icon)

INSIGHTS
  Analytics         (ti-chart-line icon)

SYSTEM
  Settings          (ti-settings icon)
```

Active item style: green left border (2px), green text (#4ade80), green dark background (#1c2d1e).
Inactive item: muted text (#8b949e), no background.

---

### PAGE 3: Dashboard (/dashboard)

**File:** `app/(app)/dashboard/page.tsx`

Fetch on server: last 30 daily_checkins, current week's study_sessions, goals, today's checkin if exists.

**Top bar:**
- Left: current date (full format), greeting "Good morning/afternoon/evening, [name]"
- Right: streak badge (consecutive days with a check-in, shown in amber), "Start today's check-in" green button → links to /checkin

**Stats row (4 cards):**
1. Today's score: X/30 with % label and quality label (Poor/Average/Good/Excellent)
2. Week score: X/45 (weekly focus score if review done, else calculated)
3. Month score: X/100
4. Deep work hours this week

**Two column layout:**

Left column:
- "Today's habits" card: list of all 10 habits with their 0–3 score shown as colored badge. If today's check-in not done yet, show dashes. Color coding: 3=green, 2=amber, 1=red, 0=gray
- "Score trend (14 days)" mini bar chart using Recharts BarChart. Bars colored green if score ≥ 70%, amber if 50–69%, red if below 50%

Right column:
- "Weekly targets progress" card: horizontal progress bars for Deep Work (target 20–25h), AI/Coding (8–15h), Applications (10–20), German (4–5h), Gym (4–5 sessions). Color: green if ≥ target min, amber if 70–99%, red if below 70%
- AI insight box (purple border, purple text): calls `/api/ai/insight` on page load, streams result. Show "Analyzing your patterns..." while loading.

---

### PAGE 4: Daily check-in (/checkin)

**File:** `app/(app)/checkin/page.tsx`

Check if today's check-in exists in DB. If yes, pre-fill all values. Show "Already checked in today — editing" banner.

**Top bar:** date, title "Daily check-in", live score badge "Score so far: X/30"

**Two column layout:**

Left column — Habit scorer (`components/checkin/habit-scorer.tsx`):
- Card titled "Rate each habit" with subtitle "0 = none · 3 = fully done"
- For each of the 10 habits: habit name on left, four buttons [0][1][2][3] on right
- Selected button: green background for 3, amber for 2, orange-red for 1, gray for 0
- Total score auto-calculates live at bottom: "24/30" in large green text
- Score guide at bottom: 0–15 Poor, 16–21 Average, 22–26 Good, 27–30 Excellent

Right column:

Reflection form (`components/checkin/reflection-form.tsx`):
- Card with 4 text areas:
  1. "What were your top 3 priorities today?"
  2. "What did you complete that you're proud of?"
  3. "What was your biggest distraction or time waste?"
  4. "What will you do better tomorrow?"
- Each textarea: dark background (#21262d), muted placeholder text, auto-resizes

Mood selector (`components/checkin/mood-selector.tsx`):
- Card with 5 emoji-style buttons: 😞 😕 😐 😊 😄 (Very Bad to Great)
- Selected mood has green border and dark green background
- Show mood label below selected: "Very Bad / Bad / Okay / Good / Great"

Save button (full width, green):
- On click: POST to `/api/checkin` with all scores + reflections + mood
- Show success toast: "Check-in saved! Keep it up."
- Redirect to dashboard after 1.5 seconds

---

### PAGE 5: Study timer (/timer)

**File:** `app/(app)/timer/page.tsx`

This page has three visual states managed by React state: `idle`, `running`, `break`.

**Top bar:** 
- When idle: "Study timer" title, today's total focus time
- When running: session info "Session 4 · Deep work · [resource name]", "Log distraction" red button
- When break: "Break time" in blue, break countdown badge

**State: IDLE**

Two column layout:

Left — Timer setup card:
- Mode selector: three pill buttons "Pomodoro" | "Custom" | "Stopwatch"
- Large circular ring timer (160px diameter) drawn with SVG `<circle>` stroke-dasharray. Show "25:00" / "Ready to start" / "select a subject"
- Subject selector: pill buttons for each subject (Deep work / AI coding / German / University / Job search). One active at a time. Color matches subject (green/blue/amber/purple/teal)
- Resource link: dropdown of user's in-progress resources filtered by selected subject. Optional.
- Three control buttons: settings (gray), large play button (green circle, 52px), history (gray)
- Pomodoro settings: two selects — Focus duration (25/50 min) and Break duration (5/10/15 min)

Right — Today's stats + session log:
- 4 stat cards: Focus hours today, Pomos done, Distractions today, Avg focus score
- Session log card: list of today's sessions with subject dot color, session name, time range, distraction count, duration. Each session shows 5 mini colored squares indicating quality (green/amber/red)
- "Time by subject today" card: horizontal bars per subject

**State: RUNNING**

Left — Active timer card:
- Pomodoro dots row at top (8 dots, filled/active/empty)
- Large ring timer counting down with colored arc (color = selected subject's color)
- Subject name and linked resource name
- Three control buttons: coffee break (blue), pause (red circle), stop (red square)
- Quick note textarea: auto-saves on type with 1s debounce

Right — Live stats:
- 4 stats: this session elapsed, distractions this pomo, total today, avg focus score
- Session timeline bar chart: time blocks colored by subject with break gaps
- Past pomos list for this session

Timer logic:
- Use `setInterval` with `useEffect` for countdown
- On pomodoro completion: auto-transition to break state, save session to DB via POST `/api/timer`
- Distraction button: increments local counter, stored with session on save
- Quick notes auto-saved to localStorage during session, saved to DB on completion

**State: BREAK**

- Blue banner at top: "Step away from the screen" + "Next pomodoro in X:XX · You've done N of 8 today"
- Skip break button + Long break (15m) button
- Break ring timer (blue)
- Pomo wrap-up card:
  - Pomo stats: duration, distractions, focus score, subject
  - Micro-log textarea: "What did you work on?" — required before starting next pomo
  - Understanding check: 5 buttons 1–5 (Lost / Shaky / OK / Clear / Solid)
- Resource progress auto-update card: shows linked resource with progress bar, lets user mark current unit

---

### PAGE 6: Calendar (/calendar)

**File:** `app/(app)/calendar/page.tsx`

Fetch: all daily_checkins for current month, all calendar_events for current month.

**Top bar:** Month/year navigation (← April 2026 →), "Add plan" button, toggle between "Score view" and "Plan view"

**Calendar grid:**
- 7 columns (Mon–Sun), rows for each week
- Each day cell (min 80px tall):
  - Day number top-left
  - Score view: cell background tinted by score (dark red → amber → green, 5 intensity levels)
  - If check-in exists: show score badge bottom-right
  - If calendar events exist: show colored dot per event
  - Today: green border outline
  - Future days: slightly dimmer
  - Click past day → open side panel with full check-in data
  - Click future day → open "Add plan" modal

**Side panel (opens on click, slides in from right):**
Past day: show all habit scores, reflections, mood, study sessions for that day
Future day: form to add a plan/note/goal task with title, type selector, optional goal link

**Week row summary:** on the right side of each week row, show that week's total score out of 45

---

### PAGE 7: Weekly review (/weekly-review)

**File:** `app/(app)/weekly-review/page.tsx`

Show current week dates (Mon–Sun). Fetch existing review if any.
Pre-fill study hours from study_sessions table automatically.

**Two column layout:**

Left — Metrics input:
Card "Weekly metrics" with target vs actual for each:
- Deep work hours (target: 20–30h)
- Study / university hours (target: 15–25h)
- AI project / coding hours (target: 8–15h)
- Applications sent (target: 10–20)
- Gym sessions (target: 4–5)
- Cooked meals (target: 5–7)
- German hours (target: 4–5h)
- Social / personal hours (target: 5–8h)
- Sleep consistency, nights ≤11PM (target: 5–7)

For each row: metric name, target range shown in muted text, number input for actual value, color indicator (green/amber/red based on whether actual meets target).
Weekly Focus Score auto-calculates out of 45 at bottom.

Right — Reflection questions:
6 questions as textareas:
1. What were your 3 biggest wins this week?
2. What tasks took more time than expected?
3. What is blocking your progress right now?
4. What will you do differently next week?
5. Am I moving towards my goals? (Yes / Somewhat / No radio)
6. What is my main focus for next week?

Below reflections: "Generate AI week summary" green button.
On click: POST to `/api/ai/weekly-summary` with all metrics + reflections.
Show streaming AI response in purple AI insight box below.

Save button saves everything to weekly_reviews table.

---

### PAGE 8: Monthly review (/monthly-review)

**File:** `app/(app)/monthly-review/page.tsx`

Similar to weekly review but for the month. Fetch aggregated data automatically from study_sessions and daily_checkins.

**Metrics (auto-filled where possible):**
- Deep work hours (target: 80–120h)
- Total study hours (target: 60–100h)
- AI projects completed / milestones (target: 2–4)
- GitHub contributions (target: 20–40)
- Applications / networking (target: 40–80)
- New skills learned (target: 2–4)
- Gym sessions (target: 16–22)
- German hours (target: 16–20h)
- Books / papers read (target: 2–4)
Monthly Growth Score out of 100.

**Reflection questions (7):**
1. Top 5 achievements this month?
2. Which area improved most?
3. Which area needs most improvement?
4. What patterns are helping you grow?
5. What patterns are holding you back?
6. What is your #1 goal for next month?
7. Am I becoming the person I want to be in 1 year? (Yes / On track / Not really)

---

### PAGE 9: Analytics (/analytics)

**File:** `app/(app)/analytics/page.tsx`

Fetch last 90 days of daily_checkins and study_sessions.

**Top bar:** time range selector (30 / 60 / 90 days), "Analyze last X days ↗" purple button

**Stats row (3 cards):**
- Average daily score with trend vs previous period
- Best habit (highest consistency %)
- Needs focus (lowest consistency %)

**Two column layout:**

Left column:
- "Habit consistency" horizontal bar chart: one bar per habit showing % of days scored ≥ 2. Color: green ≥ 80%, amber 50–79%, red < 50%. Sorted worst to best.
- "Daily score over time" line chart using Recharts LineChart. X axis = dates, Y axis = score. Reference line at 70%.

Right column:
- "Score heatmap" GitHub-style grid: 13 columns × N rows. Each cell = one day. Color intensity = score (5 levels from #21262d to #39d353). Legend: Less → More.
- "Best day of week" horizontal bar chart: Mon–Sun, bar = average score. Highlights best day in green, worst in amber.

Below the grid:
- "Study hours by subject" stacked area chart over time
- AI analysis box with "Analyze" button → calls `/api/ai/insight` with full 30-day data, streams response

---

### PAGE 10: Goal tracker (/goals)

**File:** `app/(app)/goals/page.tsx`

Fetch all goals for user.

**Top bar:** "6-month mission", month X of 6 badge, days-in counter

**6-month progress bar:** full width, shows % of 180 days elapsed with month markers

**Two column layout:**

Left — Goals list card:
For each goal:
- Circular arc progress indicator (SVG circle with stroke-dasharray) showing % complete
- Goal title and target description
- Status tag (on track / at risk / behind / completed)
- Milestone checklist: each milestone has checkbox (done=green, in_progress=amber, todo=gray), label
- Color of arc matches goal's color field

Below goals list: "Add goal" button

Right column:
- "This week's tasks" card: flat checklist of weekly_tasks from all goals. Each task: checkbox, label, goal color tag. Check/uncheck updates goal's weekly_tasks JSON.
- AI goal insight box (auto-loaded): calls `/api/ai/goal-insight` with goals data, shows which goal is most at risk and what to do this week

---

### PAGE 11: Resource library (/resources)

**File:** `app/(app)/resources/page.tsx`

Fetch all resources for user. Fetch study_sessions to calculate hours per resource.

**Top bar:** "Your learning materials", total hours invested badge, "Add resource" button

**Stats row (3 cards):**
- Total resources count, how many in progress
- Hours this month
- Completed count

**Filter pills:** All | Courses | Books | Papers | Videos | In progress | Completed

**Resource list:**

Two sections: "In progress" and "Completed"

For each resource row (`components/resources/resource-row.tsx`):
- Type icon (book/video/file/laptop) in colored square matching type
- Resource title (truncated if long)
- Meta: type · linked subject · linked session count
- Progress bar: current_unit / total_units with % label. Color matches type.
- Hours invested badge
- Understanding rating: 5 small colored squares (filled = understood, empty = not)
- Click to expand: shows notes, URL link, all linked study sessions

"Add resource" modal/form:
- Title, type selector, URL (optional), total units + unit label, linked subject, notes
- On save: POST to `/api/resources`

AI resource insight box at bottom: calls `/api/ai/resource-insight` with resources + study hours data.

---

### PAGE 12: Monthly letter (/letters)

**File:** `app/(app)/letters/page.tsx`

Fetch all monthly_letters for user.

**Top bar:** "Letters from your past self", letters written count

**Pending banner:** if current month letter not yet generated, show purple card:
"Month X letter — generating in N days. Complete your daily check-ins to give the AI more to write about."
Show countdown to month end.

**Letters list:**

Most recent first. For each letter:
- Card with top section: month name, stats summary (avg score, days logged, total study hours)
- Status tag: Completed (green) | In progress (muted)
- For completed letters: show first 3 sentences of letter text in italic, muted style
- "Read full letter" button → expands full letter text
- Footer: best week score, toughest day

Locked future months shown as faded cards with "Keep going..." placeholder.

---

### PAGE 13: History log (/history)

**File:** `app/(app)/history/page.tsx`

Fetch all daily_checkins sorted by date desc.

Calendar view showing all past months. Each day cell colored by score. Click any day → side panel with full that-day data (habits, reflections, study sessions, mood).

Also show: list view toggle — a scrollable list of all past check-ins with date, score badge, mood, top habit achievements.

---

### PAGE 14: Settings (/settings)

**File:** `app/(app)/settings/page.tsx`

Sections:
1. **Profile:** name field, start date (read-only after set), goal statement textarea. Save button → PATCH `/api/profile`
2. **Habits:** list of 10 default habits with toggle to show/hide in daily check-in. Ability to add custom habit with name and max score (1–3).
3. **Pomodoro defaults:** default focus duration, default break duration, long break after N pomos
4. **Export data:** "Export all data as JSON" button → downloads all user data as JSON file
5. **Account:** show logged-in email, "Sign out" button → calls `supabase.auth.signOut()` → redirect to /login

---

## API routes

### POST /api/checkin
```
Body: { date, scores, total_score, reflection_priorities, reflection_proud, reflection_distraction, reflection_tomorrow, mood }
Action: upsert into daily_checkins (conflict on user_id + date)
Returns: { success: true, checkin }
```

### POST /api/timer
```
Body: { subject, resource_id, started_at, ended_at, duration_seconds, distraction_count, focus_score, notes, understanding_rating, mode }
Action: insert into study_sessions. If resource_id provided, update resources.hours_invested
Returns: { success: true, session }
```

### GET+POST+PATCH /api/goals
```
GET: fetch all goals for user
POST: create new goal
PATCH: update goal (progress, milestones, weekly_tasks, status)
```

### GET+POST+PATCH /api/resources
```
GET: fetch all resources
POST: create new resource
PATCH: update resource (current_unit, hours_invested, status, notes)
```

### POST /api/weekly-review
```
Body: all weekly review fields
Action: upsert into weekly_reviews
```

### POST /api/monthly-review
```
Body: all monthly review fields
Action: upsert or update monthly_letters stats_snapshot
```

### POST /api/calendar
```
Body: { date, title, type, goal_id }
Action: insert into calendar_events
```

---

## AI API routes

### POST /api/ai/insight
```typescript
// Reads last 30 days of daily_checkins for user
// Builds prompt with scores, habit breakdown, patterns
// Calls Gemini Flash
// Returns streaming text response

const prompt = `
You are an AI coach analyzing a user's self-improvement data.

Last 30 days of habit data:
${JSON.stringify(checkins)}

Habit consistency (% of days scoring ≥ 2):
${JSON.stringify(consistency)}

In 2-3 sentences, give a specific, actionable insight. Name their actual
strongest habit and their actual weakest habit. Suggest one concrete
change they can make tomorrow. Be direct, not generic. No fluff.
`
```

### POST /api/ai/weekly-summary
```typescript
// Reads weekly metrics + reflections submitted by user
// Calls Gemini Flash
// Returns 1 paragraph summary

const prompt = `
You are writing a brief weekly summary for a self-improvement tracker.

This week's data:
${JSON.stringify(weeklyData)}

Write 1 short paragraph (4-5 sentences) summarizing the week honestly.
Mention what went well, what struggled, and one thing to focus on next week.
Be specific — use the actual numbers provided. Write in second person ("You...").
`
```

### POST /api/ai/monthly-letter
```typescript
// Reads entire month of daily_checkins, study_sessions, goals, weekly_reviews
// Calls Gemini Pro (large context)
// Saves result to monthly_letters table
// This route is called by Vercel Cron on 1st of each month

const prompt = `
You are writing a personal monthly letter to someone who has been tracking
their self-improvement for the past month.

Month: ${monthLabel}
Daily check-ins: ${JSON.stringify(checkins)}
Study sessions: ${JSON.stringify(sessions)}
Goal progress: ${JSON.stringify(goals)}
Weekly reviews: ${JSON.stringify(weeklyReviews)}

Write a personal letter in second person ("You...") that is:
- 3-4 paragraphs long
- Honest about both wins and struggles
- Specific — mention actual best day score, actual worst day, what they
  studied, how many gym sessions, real numbers
- Emotionally resonant but not sappy
- Ends with one motivating thought about the month ahead
- Written as if from a wise, caring coach who has watched their entire month

Do NOT use generic phrases like "you should be proud." Be specific.
`
```

### POST /api/ai/resource-insight
```typescript
// Reads resources + hours invested per resource from study_sessions
// Calls Gemini Flash
// Returns 2-3 sentence insight about learning efficiency

const prompt = `
Analyze this person's resource usage and give a 2-3 sentence insight.
Focus on: which resource is giving best ROI (hours vs understanding rating),
which resource they are neglecting, one specific recommendation.

Resources with hours: ${JSON.stringify(resourcesWithHours)}
`
```

### POST /api/ai/goal-insight
```typescript
// Reads all goals with milestones + progress
// Calls Gemini Flash
// Returns 2-3 sentence insight about most at-risk goal

const prompt = `
Analyze these 6-month goals and give a 2-3 sentence insight.
Identify the most at-risk goal based on progress %, status, and milestones.
Suggest one specific action this week to get back on track.

Goals: ${JSON.stringify(goals)}
Current date: ${new Date().toISOString()}
`
```

---

## Vercel Cron job (monthly letter)

In `vercel.json`:
```json
{
  "crons": [
    {
      "path": "/api/ai/monthly-letter",
      "schedule": "0 6 1 * *"
    }
  ]
}
```

This runs at 6am on the 1st of every month. The route fetches all users,
generates a letter for each, and saves to monthly_letters table.
Protect this route with a `CRON_SECRET` env var check.

---

## Package.json dependencies
```json
{
  "dependencies": {
    "next": "14.2.0",
    "react": "^18",
    "react-dom": "^18",
    "typescript": "^5",
    "@supabase/supabase-js": "^2",
    "@supabase/ssr": "^0.3",
    "@google/generative-ai": "^0.15",
    "recharts": "^2.12",
    "lucide-react": "^0.400",
    "tailwindcss": "^3.4",
    "autoprefixer": "^10",
    "postcss": "^8",
    "date-fns": "^3.6",
    "clsx": "^2.1"
  }
}
```

---

## Build order — execute in this sequence

1. `npx create-next-app@14 transform-tracker --typescript --tailwind --app --src-dir no --import-alias "@/*"`
2. Install all dependencies above
3. Create all files in `lib/` and `types/`
4. Create `middleware.ts`
5. Run all 8 SQL migrations in Supabase dashboard
6. Build login page
7. Build app layout with sidebar
8. Build daily check-in page + `/api/checkin`
9. Build dashboard with real data
10. Build study timer page + `/api/timer`
11. Build analytics page with charts
12. Build goal tracker + `/api/goals`
13. Build resource library + `/api/resources`
14. Build calendar page
15. Build weekly review + `/api/weekly-review` + `/api/ai/weekly-summary`
16. Build monthly review + `/api/monthly-review`
17. Build monthly letter page + `/api/ai/monthly-letter` + Vercel cron
18. Build history log
19. Build settings page
20. Add AI insight endpoint + wire up to dashboard and analytics
21. Test all RLS policies — verify a user cannot access another user's data
22. Deploy to Vercel, add all env vars in Vercel dashboard
23. Invite first user via Supabase Auth dashboard

---

## Important rules Claude Code must follow

1. Always use TypeScript — no `.js` files anywhere in `app/` or `components/`
2. Never bypass RLS — always use the browser client (not service role) for user-facing queries
3. All AI calls go through API routes — never call Gemini directly from client components
4. All sensitive keys in `.env.local` only — never in source code
5. Every page that fetches data should have a loading state and an error state
6. Use `date-fns` for all date manipulation — never raw Date arithmetic
7. The design system colors in this file are final — do not use Tailwind color classes like `green-500`, use arbitrary values like `bg-[#4ade80]` or define them in `tailwind.config.ts`
8. Keep components small and focused — one component per file
9. `lib/supabase.ts` for client components, `lib/supabase-server.ts` for server components and API routes
10. When in doubt about a feature, refer back to the page-by-page instructions in this file
EOF
echo "Done"