-- Faza 7: konto klienta (decyzja L).
-- Zamówienia złożone jako gość dołączają do konta dopiero po potwierdzeniu e-maila
-- (wtedy wiemy, że skrzynka należy do tej osoby). Przed potwierdzeniem nic się nie łączy.

create or replace function public.dolacz_zamowienia_goscia()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.email_confirmed_at is not null
     and (tg_op = 'INSERT' or old.email_confirmed_at is null) then
    update public.orders
       set user_id = new.id
     where user_id is null
       and lower(email) = lower(new.email);
  end if;
  return new;
end;
$$;

comment on function public.dolacz_zamowienia_goscia() is
  'Po potwierdzeniu e-maila przypina do konta zamówienia gościa złożone na ten sam adres.';

revoke execute on function public.dolacz_zamowienia_goscia() from public, anon, authenticated;

create trigger auth_dolacz_zamowienia
  after insert or update of email_confirmed_at on auth.users
  for each row execute function public.dolacz_zamowienia_goscia();

-- Rejestracja (Figma 1093:8668): opcjonalna zgoda „Wysyłajcie mi porady treningowe i nowości”
-- przychodzi w metadanych konta — profil zapisuje ją od razu.
create or replace function public.utworz_profil()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, first_name, marketing_consent)
  values (
    new.id,
    nullif(new.raw_user_meta_data ->> 'first_name', ''),
    coalesce((new.raw_user_meta_data ->> 'marketing_consent')::boolean, false)
  );
  return new;
end;
$$;

-- ─── Dane konta (Figma „Dane konta — Ślady” 1103:12317) ───────────────────────
-- Domyślny adres dostawy ({ street, postal_code, city }) i zdjęcie profilowe (ścieżka w Storage).
alter table public.profiles
  add column default_address jsonb,
  add column avatar_path text;

grant update (default_address, avatar_path) on public.profiles to authenticated;

-- ─── Śledzenie paczki ─────────────────────────────────────────────────────────
-- Link do śledzenia u przewoźnika. Ustawia admin (faza 8); bez linku przycisk „Śledź paczkę” się nie pokazuje.
alter table public.orders
  add column tracking_url text check (tracking_url is null or tracking_url ~ '^https://');

-- ─── Zdjęcia profilowe (Storage) ──────────────────────────────────────────────
-- Publiczny odczyt (adres zawiera losowy identyfikator konta), zapis tylko do własnego folderu.
-- JPG albo PNG, do 2 MB — jak w Figmie („JPG albo PNG, do 2 MB.”).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('zdjecia-profilowe', 'zdjecia-profilowe', true, 2097152, array['image/jpeg', 'image/png'])
on conflict (id) do nothing;

create policy "zdjęcia profilowe: zapis do własnego folderu" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'zdjecia-profilowe' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "zdjęcia profilowe: zmiana własnych" on storage.objects
  for update to authenticated
  using (bucket_id = 'zdjecia-profilowe' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "zdjęcia profilowe: usuwanie własnych" on storage.objects
  for delete to authenticated
  using (bucket_id = 'zdjecia-profilowe' and (storage.foldername(name))[1] = (select auth.uid())::text);
