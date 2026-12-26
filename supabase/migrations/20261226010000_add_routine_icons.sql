alter table public.routines
  add column if not exists icon text not null default 'sprout';
