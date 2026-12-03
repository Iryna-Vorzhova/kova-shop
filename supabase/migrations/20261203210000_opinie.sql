-- KOVA — opinie klientów (Figma: sekcja „Opinie” na Home i PDP; kartka „Opinie”).
-- Publicznie widać tylko opublikowane opinie z potwierdzonym zakupem.

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  user_id uuid references auth.users (id) on delete set null,
  -- „Michał K.” — imię i inicjał nazwiska.
  author_name text not null,
  city text,
  -- Ścieżka w buckecie „awatary” (bez rozszerzenia, wersje .avif i .webp). Brak → inicjały.
  avatar_path text,
  rating int not null check (rating between 1 and 5),
  body text not null check (char_length(body) between 1 and 2000),
  verified_purchase boolean not null default false,
  -- Wyróżniona opinia (duży kafel w sekcji Opinie).
  is_featured boolean not null default false,
  is_published boolean not null default false,
  created_at timestamptz not null default now()
);

create index reviews_product_idx on public.reviews (product_id, created_at desc)
  where is_published and verified_purchase;

alter table public.reviews enable row level security;

create policy "opinie: odczyt opublikowanych albo admin" on public.reviews
  for select to anon, authenticated
  using ((is_published and verified_purchase) or (select public.is_admin()));
create policy "opinie: admin zapisuje" on public.reviews
  for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- Awatary autorów opinii: publiczny odczyt, zapis tylko admin.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('awatary', 'awatary', true, 1048576, array['image/avif', 'image/webp'])
on conflict (id) do nothing;

create policy "awatary: admin dodaje" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'awatary' and (select public.is_admin()));
create policy "awatary: admin usuwa" on storage.objects
  for delete to authenticated
  using (bucket_id = 'awatary' and (select public.is_admin()));
