create table if not exists public.dday_widgets_v2 (
  widget_id text primary key,
  title text not null,
  target_date date not null,
  color text not null default '#FFFFFF',
  dark_mode boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint dday_widgets_v2_id_format check (widget_id ~ '^[A-Za-z0-9_-]{3,64}$'),
  constraint dday_widgets_v2_color_format check (color ~ '^#[0-9A-Fa-f]{6}$')
);

alter table public.dday_widgets_v2 enable row level security;

-- 브라우저에서 Supabase를 직접 호출하지 않습니다.
-- 공개 정책을 만들지 않고 Vercel 서버의 Secret/service_role 키만 사용합니다.

create or replace function public.set_dday_widgets_v2_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_dday_widgets_v2_updated_at on public.dday_widgets_v2;
create trigger trg_dday_widgets_v2_updated_at
before update on public.dday_widgets_v2
for each row execute function public.set_dday_widgets_v2_updated_at();
