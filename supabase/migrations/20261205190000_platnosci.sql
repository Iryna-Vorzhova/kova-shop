-- KOVA — płatności (faza 6, decyzja K: Stripe w trybie testowym).
-- Zamówienie tworzy serwer (service role) ze statusem „oczekuje_na_platnosc”. Po potwierdzeniu płatności
-- (webhook Stripe albo powrót klienta) — jedna transakcja: status „opłacone” i zdjęcie sztuk ze stanu.
-- Idempotentnie: drugie wywołanie (webhook + powrót) nic nie zmienia i zwraca false.

create or replace function public.oplac_zamowienie(p_order uuid, p_reference text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.orders
     set status = 'oplacone', paid_at = now()
   where id = p_order
     and status = 'oczekuje_na_platnosc'
     and payment_reference = p_reference;
  if not found then
    return false;
  end if;

  update public.variants v
     set stock = greatest(v.stock - i.quantity, 0)
    from public.order_items i
   where i.order_id = p_order
     and i.variant_id = v.id;

  return true;
end;
$$;

revoke all on function public.oplac_zamowienie(uuid, text) from public, anon, authenticated;
grant execute on function public.oplac_zamowienie(uuid, text) to service_role;

-- Sposób płatności do potwierdzenia („Karta •••• 4242 (test)”, „BLIK (test)”).
alter table public.orders add column if not exists payment_label text;
