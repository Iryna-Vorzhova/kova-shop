-- Zdjęcie na kaflu w Sklepie bywa inne niż pierwsze zdjęcie galerii PDP (Figma: Sklep vs PDP).
alter table public.product_images
  add column is_tile boolean not null default false;

create unique index product_images_one_tile_idx on public.product_images (product_id) where is_tile;
