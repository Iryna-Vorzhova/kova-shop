-- KOVA — wiadomości z formularza kontaktowego i limit zapytań (rate limit) w Postgresie.

-- ─── Wiadomości kontaktowe ─────────────────────────────────────────────────────

create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete set null,
  name text not null check (char_length(name) between 1 and 100),
  email text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  -- „Numer zamówienia (opcjonalnie)”, np. KV-10482.
  order_number text check (order_number is null or order_number ~ '^KV-[0-9]+$'),
  message text not null check (char_length(message) between 1 and 5000),
  handled_at timestamptz,
  created_at timestamptz not null default now()
);

create index contact_messages_created_idx on public.contact_messages (created_at desc);

alter table public.contact_messages enable row level security;

-- Zapis tylko przez akcję serwera (service role, z limitem zapytań). Odczyt i oznaczanie — admin.
create policy "kontakt: admin czyta" on public.contact_messages
  for select to authenticated using ((select public.is_admin()));
create policy "kontakt: admin oznacza" on public.contact_messages
  for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- ─── Limit zapytań ─────────────────────────────────────────────────────────────
-- Stałe okno: klucz (np. „newsletter:<ip>”) + początek okna → licznik.

create table public.rate_limits (
  key text not null,
  window_start timestamptz not null,
  hits int not null default 0,
  primary key (key, window_start)
);

alter table public.rate_limits enable row level security;
-- Brak polityk: tabelę zmienia tylko funkcja poniżej.

-- Zwraca true, gdy zapytanie mieści się w limicie (i liczy je); false, gdy limit przekroczony.
create or replace function public.rate_limit_hit(p_key text, p_limit int, p_window_seconds int)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_start timestamptz := to_timestamp(
    floor(extract(epoch from now()) / p_window_seconds) * p_window_seconds
  );
  v_hits int;
begin
  insert into public.rate_limits as r (key, window_start, hits)
  values (p_key, v_start, 1)
  on conflict (key, window_start) do update set hits = r.hits + 1
  returning hits into v_hits;

  -- Sprzątanie starych okien (rzadko, ~1% wywołań).
  if random() < 0.01 then
    delete from public.rate_limits where window_start < now() - interval '1 day';
  end if;

  return v_hits <= p_limit;
end;
$$;

-- Tylko serwer (service role). Klient nie może ani czytać, ani nabijać liczników.
revoke execute on function public.rate_limit_hit(text, int, int) from public, anon, authenticated;
grant execute on function public.rate_limit_hit(text, int, int) to service_role;
