-- KOVA — zamówienia, pozycje, historia statusów, zwroty i wymiany wagi. RLS na każdej tabeli.
-- Zamówienia, zwroty i wymiany tworzy tylko serwer (service role) po sprawdzeniu cen, stanów i terminów.
-- Klient czyta swoje; admin czyta wszystko i zmienia statusy.

-- Statusy z Figmy (📒UI KIT → „Wybór statusu”): Opłacone, Spakowane, Wysłane, Dostarczone.
-- „oczekuje_na_platnosc” i „anulowane” to stany techniczne płatności (docs/decyzje.md F).
create type public.status_zamowienia as enum (
  'oczekuje_na_platnosc', 'oplacone', 'spakowane', 'wyslane', 'dostarczone', 'anulowane'
);

-- Numery jak w Figmie: #KV-10482. Kolejne zaczynają się od 10483.
create sequence public.numer_zamowienia_seq start 10483;

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  number text not null unique default ('KV-' || nextval('public.numer_zamowienia_seq')),
  -- null = zakup jako gość.
  user_id uuid references auth.users (id) on delete set null,
  email text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  status public.status_zamowienia not null default 'oczekuje_na_platnosc',
  first_name text not null,
  last_name text not null,
  phone text,
  -- { street, postal_code, city, country } — adres dostawy.
  shipping_address jsonb not null,
  company_name text,
  nip text check (nip is null or nip ~ '^[0-9]{10}$'),
  shipping_method text not null,
  -- Punkt odbioru (paczkomat), gdy metoda go wymaga.
  pickup_point text,
  shipping_grosze int not null default 0 check (shipping_grosze >= 0),
  subtotal_grosze int not null check (subtotal_grosze >= 0),
  discount_grosze int not null default 0 check (discount_grosze >= 0),
  total_grosze int not null check (total_grosze >= 0),
  discount_code text,
  payment_provider text,
  payment_reference text unique,
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (total_grosze = subtotal_grosze + shipping_grosze - discount_grosze)
);

create index orders_user_idx on public.orders (user_id, created_at desc);
create index orders_status_idx on public.orders (status, created_at desc);

create trigger orders_updated_at before update on public.orders
  for each row execute function public.ustaw_updated_at();

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  variant_id uuid references public.variants (id) on delete set null,
  -- Kopia nazwy i ceny z chwili zakupu (produkt może się później zmienić).
  product_name text not null,
  variant_label text,
  unit_price_grosze int not null check (unit_price_grosze >= 0),
  quantity int not null check (quantity > 0)
);

create index order_items_order_idx on public.order_items (order_id);

create table public.order_status_history (
  id bigint generated always as identity primary key,
  order_id uuid not null references public.orders (id) on delete cascade,
  status public.status_zamowienia not null,
  note text,
  changed_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);

create index order_status_history_order_idx on public.order_status_history (order_id, created_at);

-- Każda zmiana statusu trafia do historii (oś czasu w „Szczegółach zamówienia”).
create or replace function public.zapisz_historie_statusu()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'UPDATE' and new.status = old.status then
    return new;
  end if;
  insert into public.order_status_history (order_id, status, changed_by)
  values (new.id, new.status, (select auth.uid()));
  return new;
end;
$$;

create trigger orders_historia_statusu after insert or update of status on public.orders
  for each row execute function public.zapisz_historie_statusu();

-- ─── Zwroty i wymiany ──────────────────────────────────────────────────────────

-- TODO(Figma): brak ekranu i statusów zwrotu — nazwy robocze (docs/decyzje.md F).
create type public.status_zwrotu as enum ('zgloszony', 'odebrany', 'zwrocony', 'odrzucony');

create table public.returns (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  user_id uuid references auth.users (id) on delete set null,
  status public.status_zwrotu not null default 'zgloszony',
  reason text,
  refund_grosze int check (refund_grosze >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index returns_order_idx on public.returns (order_id);

create trigger returns_updated_at before update on public.returns
  for each row execute function public.ustaw_updated_at();

-- Wymiana wagi (30 dni od dostawy). Figma: „Wymiana wagi”, admin „Oznacz nową jako wysłaną”.
create type public.status_wymiany as enum ('zgloszona', 'nowa_wyslana', 'zakonczona', 'anulowana');

create table public.exchanges (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  order_item_id uuid not null references public.order_items (id) on delete cascade,
  user_id uuid references auth.users (id) on delete set null,
  new_variant_id uuid not null references public.variants (id) on delete restrict,
  -- Dzień, w którym kurier odbiera obecną wagę.
  pickup_date date not null,
  -- > 0: zwracamy klientowi różnicę; < 0: dopłata.
  price_difference_grosze int not null default 0,
  status public.status_wymiany not null default 'zgloszona',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index exchanges_order_idx on public.exchanges (order_id);
create index exchanges_status_idx on public.exchanges (status);

create trigger exchanges_updated_at before update on public.exchanges
  for each row execute function public.ustaw_updated_at();

-- ─── RLS ───────────────────────────────────────────────────────────────────────

alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.order_status_history enable row level security;
alter table public.returns enable row level security;
alter table public.exchanges enable row level security;

-- Zamówienia: odczyt własnych albo admin; zmiana tylko admin. Brak insert/delete z klienta.
create policy "zamówienia: odczyt własnych albo admin" on public.orders
  for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));
create policy "zamówienia: admin zmienia" on public.orders
  for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "pozycje: odczyt z widocznych zamówień" on public.order_items
  for select to authenticated
  using (exists (
    select 1 from public.orders o
    where o.id = order_id and (o.user_id = (select auth.uid()) or (select public.is_admin()))
  ));

create policy "historia statusów: odczyt z widocznych zamówień" on public.order_status_history
  for select to authenticated
  using (exists (
    select 1 from public.orders o
    where o.id = order_id and (o.user_id = (select auth.uid()) or (select public.is_admin()))
  ));

create policy "zwroty: odczyt własnych albo admin" on public.returns
  for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));
create policy "zwroty: admin zmienia" on public.returns
  for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "wymiany: odczyt własnych albo admin" on public.exchanges
  for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));
create policy "wymiany: admin zmienia" on public.exchanges
  for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
