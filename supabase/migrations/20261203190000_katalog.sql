-- KOVA — katalog: profile, wykończenia, produkty, warianty, zestawy, zdjęcia, historia cen (Omnibus),
-- FAQ, plan treningowy, newsletter. RLS na każdej tabeli.
-- Zasada: sklep czyta publicznie tylko to, co aktywne; zapis tylko admin (RLS) albo serwer (service role).

-- ─── Funkcje pomocnicze ────────────────────────────────────────────────────────

create or replace function public.ustaw_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ─── Profile i role ────────────────────────────────────────────────────────────

create type public.rola as enum ('klient', 'admin');

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role public.rola not null default 'klient',
  first_name text,
  last_name text,
  phone text,
  marketing_consent boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.profiles is 'Profil klienta. Rola admin daje dostęp do /admin (sprawdzane na serwerze i przez RLS).';

create trigger profiles_updated_at before update on public.profiles
  for each row execute function public.ustaw_updated_at();

-- Profil powstaje sam przy rejestracji.
create or replace function public.utworz_profil()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, first_name)
  values (new.id, nullif(new.raw_user_meta_data ->> 'first_name', ''));
  return new;
end;
$$;

create trigger auth_utworz_profil after insert on auth.users
  for each row execute function public.utworz_profil();

-- Czy zalogowana osoba ma rolę admin. security definer, żeby polityki nie wpadały w rekurencję na profiles.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  );
$$;

alter table public.profiles enable row level security;

create policy "profil: odczyt własnego albo admin" on public.profiles
  for select to authenticated
  using (id = (select auth.uid()) or (select public.is_admin()));

create policy "profil: zmiana własnego" on public.profiles
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- Klient zmienia tylko swoje dane, nigdy roli. Rolę nadaje się z SQL / service role.
revoke update on public.profiles from anon, authenticated;
grant update (first_name, last_name, phone, marketing_consent) on public.profiles to authenticated;

-- ─── Wykończenia ───────────────────────────────────────────────────────────────

create table public.finishes (
  id text primary key,
  name text not null,
  -- TODO(Figma): brak kolorów dla „Surowa stal” i „Kredowa biel” (docs/decyzje.md E2.7).
  hex text check (hex ~ '^#[0-9a-fA-F]{6}$'),
  sort_order int not null default 0
);

alter table public.finishes enable row level security;

create policy "wykończenia: odczyt dla wszystkich" on public.finishes
  for select to anon, authenticated using (true);
create policy "wykończenia: admin zapisuje" on public.finishes
  for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- ─── Produkty i warianty ───────────────────────────────────────────────────────

create type public.rodzaj_produktu as enum ('kettlebell', 'zestaw', 'akcesorium');

create table public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  kind public.rodzaj_produktu not null,
  name text not null,
  -- Nazwa krótka na kaflu, np. „Kettlebell 16 kg”.
  short_name text not null,
  tagline text,
  description text,
  badge text,
  rating numeric(2, 1) check (rating between 0 and 5),
  review_count int not null default 0 check (review_count >= 0),
  specs jsonb not null default '{}'::jsonb,
  is_active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index products_kind_idx on public.products (kind) where is_active;

create trigger products_updated_at before update on public.products
  for each row execute function public.ustaw_updated_at();

create table public.variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  sku text not null unique,
  weight_kg numeric(4, 1) check (weight_kg > 0),
  finish_id text references public.finishes (id),
  price_grosze int not null check (price_grosze >= 0),
  -- „Cena przed promocją (opcjonalnie)” z panelu admina. Gdy jest, sklep pokazuje Omnibus.
  compare_at_grosze int check (compare_at_grosze is null or compare_at_grosze > price_grosze),
  stock int not null default 0 check (stock >= 0),
  is_active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (product_id, finish_id)
);

create index variants_product_idx on public.variants (product_id);

create trigger variants_updated_at before update on public.variants
  for each row execute function public.ustaw_updated_at();

-- Skład zestawu: zestaw (products.kind = 'zestaw') → produkty składowe.
create table public.set_items (
  set_id uuid not null references public.products (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete restrict,
  quantity int not null default 1 check (quantity > 0),
  sort_order int not null default 0,
  primary key (set_id, product_id),
  check (set_id <> product_id)
);

create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  finish_id text references public.finishes (id),
  -- Ścieżka w buckecie Storage „produkty”, bez rozszerzenia (są wersje .avif i .webp).
  storage_path text not null,
  alt text not null,
  width int not null check (width > 0),
  height int not null check (height > 0),
  position int not null default 0,
  created_at timestamptz not null default now()
);

create index product_images_product_idx on public.product_images (product_id, position);

alter table public.products enable row level security;
alter table public.variants enable row level security;
alter table public.set_items enable row level security;
alter table public.product_images enable row level security;

create policy "produkty: odczyt aktywnych albo admin" on public.products
  for select to anon, authenticated
  using (is_active or (select public.is_admin()));
create policy "produkty: admin zapisuje" on public.products
  for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "warianty: odczyt aktywnych albo admin" on public.variants
  for select to anon, authenticated
  using (
    (is_active and exists (select 1 from public.products p where p.id = product_id and p.is_active))
    or (select public.is_admin())
  );
create policy "warianty: admin zapisuje" on public.variants
  for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "zestawy: odczyt dla wszystkich" on public.set_items
  for select to anon, authenticated using (true);
create policy "zestawy: admin zapisuje" on public.set_items
  for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "zdjęcia: odczyt dla wszystkich" on public.product_images
  for select to anon, authenticated using (true);
create policy "zdjęcia: admin zapisuje" on public.product_images
  for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- ─── Historia cen (Omnibus) ────────────────────────────────────────────────────

create table public.price_history (
  id bigint generated always as identity primary key,
  variant_id uuid not null references public.variants (id) on delete cascade,
  price_grosze int not null check (price_grosze >= 0),
  valid_from timestamptz not null default now(),
  valid_to timestamptz,
  check (valid_to is null or valid_to > valid_from)
);

create index price_history_variant_idx on public.price_history (variant_id, valid_from desc);

-- Każda zmiana ceny wariantu zamyka poprzedni okres i otwiera nowy.
create or replace function public.zapisz_historie_ceny()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'UPDATE' and new.price_grosze = old.price_grosze then
    return new;
  end if;
  update public.price_history
    set valid_to = now()
    where variant_id = new.id and valid_to is null;
  insert into public.price_history (variant_id, price_grosze) values (new.id, new.price_grosze);
  return new;
end;
$$;

create trigger variants_historia_ceny after insert or update of price_grosze on public.variants
  for each row execute function public.zapisz_historie_ceny();

-- Najniższa cena z 30 dni przed obecną ceną (dyrektywa Omnibus).
-- Liczymy okresy, które zachodzą na 30 dni przed wejściem obecnej ceny. Brak historii → obecna cena.
create or replace function public.lowest_price_30d(p_variant_id uuid)
returns int
language sql
stable
security definer
set search_path = ''
as $$
  with obecna as (
    select price_grosze, valid_from from public.price_history
    where variant_id = p_variant_id and valid_to is null
    order by valid_from desc limit 1
  )
  select coalesce(
    (select min(h.price_grosze) from public.price_history h, obecna o
      where h.variant_id = p_variant_id
        and h.valid_from < o.valid_from
        and coalesce(h.valid_to, o.valid_from) > o.valid_from - interval '30 days'),
    (select price_grosze from obecna)
  );
$$;

alter table public.price_history enable row level security;

create policy "historia cen: odczyt dla wszystkich" on public.price_history
  for select to anon, authenticated using (true);
-- Zapis tylko przez wyzwalacz (security definer) — brak polityk insert/update/delete.

-- ─── FAQ ───────────────────────────────────────────────────────────────────────

create table public.faq (
  id uuid primary key default gen_random_uuid(),
  -- Grupa na stronie /pomoc/faq, np. „Dostawa”.
  category text not null,
  question text not null,
  answer text not null,
  -- Gdzie pytanie się pokazuje: 'strona-faq', 'kettlebell', 'zestaw', 'akcesorium'.
  tags text[] not null default '{}',
  sort_order int not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index faq_tags_idx on public.faq using gin (tags);

create trigger faq_updated_at before update on public.faq
  for each row execute function public.ustaw_updated_at();

alter table public.faq enable row level security;

create policy "faq: odczyt opublikowanych albo admin" on public.faq
  for select to anon, authenticated
  using (is_published or (select public.is_admin()));
create policy "faq: admin zapisuje" on public.faq
  for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- ─── Plan „Pierwsze 30 dni” ────────────────────────────────────────────────────

create table public.training_plan (
  workout_number int primary key check (workout_number between 1 and 99),
  -- TODO(Figma): tytuły i opisy są tylko dla treningu 6 (ramka „Mój plan 30 dni”).
  title text,
  description text,
  duration_min int check (duration_min > 0),
  rounds int check (rounds > 0),
  video_url text
);

create table public.training_progress (
  user_id uuid not null references auth.users (id) on delete cascade,
  workout_number int not null references public.training_plan (workout_number),
  completed_at timestamptz not null default now(),
  primary key (user_id, workout_number)
);

alter table public.training_plan enable row level security;
alter table public.training_progress enable row level security;

create policy "plan: odczyt dla zalogowanych" on public.training_plan
  for select to authenticated using (true);
create policy "plan: admin zapisuje" on public.training_plan
  for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "postęp: odczyt własnego" on public.training_progress
  for select to authenticated using (user_id = (select auth.uid()));
create policy "postęp: dodanie własnego" on public.training_progress
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "postęp: usunięcie własnego" on public.training_progress
  for delete to authenticated using (user_id = (select auth.uid()));

-- ─── Newsletter ────────────────────────────────────────────────────────────────

create table public.newsletter (
  id uuid primary key default gen_random_uuid(),
  email text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  confirmed_at timestamptz,
  unsubscribed_at timestamptz,
  created_at timestamptz not null default now()
);

create unique index newsletter_email_idx on public.newsletter (lower(email));

alter table public.newsletter enable row level security;

-- Zapis tylko przez akcję serwera (service role, z limitem zapytań). Klient nie czyta listy.
create policy "newsletter: admin czyta" on public.newsletter
  for select to authenticated using ((select public.is_admin()));
