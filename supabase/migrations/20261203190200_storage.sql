-- KOVA — bucket „produkty” na zdjęcia (AVIF + WebP). Publiczny odczyt, zapis tylko admin.
-- Panel admina przyjmuje JPG/PNG do 5 MB (Figma: „Admin — Edytuj produkt”); serwer zamienia je na AVIF/WebP.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'produkty',
  'produkty',
  true,
  5242880,
  array['image/avif', 'image/webp', 'image/jpeg', 'image/png']
)
on conflict (id) do nothing;

create policy "produkty: admin dodaje zdjęcia" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'produkty' and (select public.is_admin()));

create policy "produkty: admin zmienia zdjęcia" on storage.objects
  for update to authenticated
  using (bucket_id = 'produkty' and (select public.is_admin()))
  with check (bucket_id = 'produkty' and (select public.is_admin()));

create policy "produkty: admin usuwa zdjęcia" on storage.objects
  for delete to authenticated
  using (bucket_id = 'produkty' and (select public.is_admin()));
