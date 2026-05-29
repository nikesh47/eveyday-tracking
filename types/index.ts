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
