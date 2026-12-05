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
