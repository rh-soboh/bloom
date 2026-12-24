-- Existing habits keep the original sprout icon.
alter table public.habits
  add column if not exists icon text not null default 'sprout';
