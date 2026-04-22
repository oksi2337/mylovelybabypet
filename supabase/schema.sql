-- BabyPet 간소화 스키마 (로그인 없음)
-- Supabase SQL Editor에서 실행하세요

create table if not exists public.generations (
  id uuid primary key default gen_random_uuid(),
  token uuid unique not null default gen_random_uuid(),
  email text,
  original_url text not null,
  species text not null default 'other',
  breed text,
  pet_name text,
  result_urls text[] not null default '{}',
  status text not null default 'pending'
    check (status in ('pending', 'processing', 'completed', 'failed')),
  payment_key text,
  payment_amount integer,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '7 days')
);

-- 만료된 레코드 조회 방지 인덱스
create index if not exists generations_token_idx on public.generations (token);
create index if not exists generations_expires_idx on public.generations (expires_at);

-- RLS: 서비스 롤(service_role)로만 접근 (클라이언트 직접 접근 차단)
alter table public.generations enable row level security;
