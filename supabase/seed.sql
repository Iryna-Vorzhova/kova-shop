-- KOVA — dane startowe: 9 produktów, warianty, zestawy, FAQ, plan treningowy.
-- Źródło: Figma (ekrany „— Ślady”: Sklep, PDP, PDP zestawu, Pomoc — FAQ, Mój plan 30 dni, Admin).
-- Czego brakuje w Figmie — oznaczone „TODO(Figma)” i wypisane w docs/decyzje.md F.
-- Ceny w groszach. Skrypt można uruchomić drugi raz: istniejące wiersze zostają.

-- ─── Wykończenia ───────────────────────────────────────────────────────────────

insert into public.finishes (id, name, hex, sort_order) values
  ('czarny-mat', 'Czarny mat', '#171717', 1),
  ('surowa-stal', 'Surowa stal', '#9e9e99', 2),   -- kolor z próbki w ramce „PDP — Ślady”
  ('kredowa-biel', 'Kredowa biel', '#f0ede5', 3)  -- kolor z próbki w ramce „PDP — Ślady”
on conflict (id) do nothing;

-- ─── Kettlebelle ───────────────────────────────────────────────────────────────

insert into public.products
  (slug, kind, name, short_name, tagline, description, badge, rating, review_count, specs, sort_order)
values
  ('kova-kettlebell-16', 'kettlebell', 'KOVA Kettlebell', 'Kettlebell 16 kg', 'Żeliwo',
   'Jeden odlew, płaska podstawa i uchwyt, który dobrze trzyma się z magnezją. 16 kg to waga, na której zrobisz swingi, tureckie wstawanie i wyciskania.',
   'Najczęściej wybierany', 4.9, 847,
   '{"material": "Żeliwo, jeden odlew, powłoka proszkowa", "handle_diameter_mm": 35, "tolerance_pct": 1}', 1),
  -- TODO(Figma): opis, liczba opinii i średnica uchwytu dla 12 / 8 / 24 kg.
  ('kova-kettlebell-12', 'kettlebell', 'KOVA Kettlebell', 'Kettlebell 12 kg', null, null,
   'Pierwszy kettle', 4.9, 0,
   '{"material": "Żeliwo, jeden odlew, powłoka proszkowa", "tolerance_pct": 1}', 2),
  ('kova-kettlebell-8', 'kettlebell', 'KOVA Kettlebell', 'Kettlebell 8 kg', null, null,
   'Lekki początek', 4.8, 0,
   '{"material": "Żeliwo, jeden odlew, powłoka proszkowa", "tolerance_pct": 1}', 3),
  ('kova-kettlebell-20', 'kettlebell', 'KOVA Kettlebell', 'Kettlebell 20 kg', null, null,
   'Dla zaawansowanych', 4.9, 0,
   '{"material": "Żeliwo, jeden odlew, powłoka proszkowa", "handle_diameter_mm": 38, "tolerance_pct": 1}', 4),
  ('kova-kettlebell-24', 'kettlebell', 'KOVA Kettlebell', 'Kettlebell 24 kg', null, null,
   null, 4.9, 0,
   '{"material": "Żeliwo, jeden odlew, powłoka proszkowa", "tolerance_pct": 1}', 5)
on conflict (slug) do nothing;

-- Każda waga w trzech wykończeniach, ta sama cena.
-- TODO(Figma): stany magazynu znamy tylko z panelu admina (16 kg Czarny mat: 42, 24 kg: 3). Reszta: 20 roboczo.
insert into public.variants (product_id, sku, weight_kg, finish_id, price_grosze, stock, sort_order)
select p.id,
       'KB-' || w.kg || '-' || upper(left(f.id, 1)) || upper(substr(f.id, strpos(f.id, '-') + 1, 1)),
       w.kg, f.id, w.cena,
       case
         when w.kg = 16 and f.id = 'czarny-mat' then 42
         when w.kg = 24 then 3
         else 20
       end,
       f.sort_order
from (values (8, 34900), (12, 42900), (16, 51900), (20, 60900), (24, 69900)) as w (kg, cena)
join public.products p on p.slug = 'kova-kettlebell-' || w.kg
cross join public.finishes f
on conflict (sku) do nothing;

-- ─── Mata ──────────────────────────────────────────────────────────────────────

insert into public.products (slug, kind, name, short_name, tagline, specs, sort_order)
values ('mata-kova', 'akcesorium', 'Mata KOVA', 'Mata KOVA', '6 mm · naturalna guma',
        '{"thickness_mm": 6, "material": "Naturalna guma"}', 6)
on conflict (slug) do nothing;

-- TODO(Figma): stan maty — w panelu admina „Brak · 0, Ukryty”, a w sklepie mata jest w sprzedaży. Roboczo 20.
insert into public.variants (product_id, sku, price_grosze, stock)
select id, 'MATA-6MM', 34900, 20 from public.products where slug = 'mata-kova'
on conflict (sku) do nothing;

-- ─── Zestawy ───────────────────────────────────────────────────────────────────

insert into public.products
  (slug, kind, name, short_name, tagline, badge, rating, review_count, specs, sort_order)
values
  -- TODO(Figma): podtytuł, oceny i opinie dla Startera i Pełnego zestawu (jest tylko PDP Performance).
  ('starter', 'zestaw', 'Zestaw Starter', 'Zestaw Starter', null, null, null, 0,
   '{"material": "Żeliwo, jeden odlew, powłoka proszkowa", "tolerance_pct": 1}', 7),
  ('performance', 'zestaw', 'Zestaw Performance', 'Zestaw Performance',
   'Para na co dzień, gdy trenujesz już regularnie.', 'Najpopularniejszy', 4.9, 312,
   '{"material": "Żeliwo, jeden odlew, powłoka proszkowa", "handle_diameter_mm": {"16": 35, "20": 38}, "tolerance_pct": 1}', 8),
  ('pelny', 'zestaw', 'Pełny zestaw', 'Pełny zestaw', null, null, null, 0,
   '{"material": "Żeliwo, jeden odlew, powłoka proszkowa", "tolerance_pct": 1}', 9)
on conflict (slug) do nothing;

insert into public.set_items (set_id, product_id, quantity, sort_order)
select s.id, p.id, 1, x.poz
from (values
  ('starter', 'kova-kettlebell-8', 1), ('starter', 'kova-kettlebell-12', 2),
  ('performance', 'kova-kettlebell-16', 1), ('performance', 'kova-kettlebell-20', 2),
  ('pelny', 'kova-kettlebell-16', 1), ('pelny', 'kova-kettlebell-20', 2), ('pelny', 'mata-kova', 3)
) as x (zestaw, produkt, poz)
join public.products s on s.slug = x.zestaw
join public.products p on p.slug = x.produkt
on conflict do nothing;

-- Zestaw w każdym wykończeniu (obie wagi w tym samym — Figma: „Wykończenie obu wag”).
-- „Cena przed promocją” = suma cen osobno (Figma: 1049 zł, przekreślone 1128 zł). Zob. decyzje F (Omnibus).
-- TODO(Figma): stan znany tylko dla Performance (18 szt.). Reszta: 10 roboczo.
insert into public.variants (product_id, sku, finish_id, price_grosze, compare_at_grosze, stock, sort_order)
select p.id,
       'SET-' || upper(z.slug) || '-' || upper(left(f.id, 1)) || upper(substr(f.id, strpos(f.id, '-') + 1, 1)),
       f.id, z.cena, z.osobno,
       case when z.slug = 'performance' and f.id = 'czarny-mat' then 18 else 10 end,
       f.sort_order
from (values
  ('starter', 72900, 77800),
  ('performance', 104900, 112800),
  ('pelny', 129900, 147700)
) as z (slug, cena, osobno)
join public.products p on p.slug = z.slug
cross join public.finishes f
on conflict (sku) do nothing;

-- ─── FAQ ───────────────────────────────────────────────────────────────────────
-- Strona /pomoc/faq ma tag 'strona-faq'. Przy produktach Figma pokazuje część pytań w innej,
-- dłuższej wersji — te są osobnymi wierszami tylko z tagiem produktu (zob. decyzje F).

insert into public.faq (category, question, answer, tags, sort_order)
select * from (values
  ('Zamówienie i płatność', 'Jak mogę zapłacić?',
   'BLIK-iem, kartą albo szybkim przelewem. Płatność obsługuje operator płatności — nie widzimy danych twojej karty.',
   array['strona-faq'], 10),
  ('Zamówienie i płatność', 'Czy dostanę fakturę?',
   'Tak. Paragon albo fakturę wysyłamy mailem razem z potwierdzeniem wysyłki. Kupujesz na firmę? Podaj NIP przy zamówieniu, a wystawimy fakturę VAT.',
   array['strona-faq'], 20),
  ('Zamówienie i płatność', 'Mogę zmienić albo anulować zamówienie?',
   'Tak, dopóki paczka nie wyjedzie. Napisz do nas jak najszybciej — zamówienia opłacone do 13:00 wysyłamy jeszcze tego samego dnia. Po wysyłce możesz skorzystać ze zwrotu.',
   array['strona-faq'], 30),
  ('Dostawa', 'Ile kosztuje dostawa?',
   'Nic. Dostawa jest darmowa przy każdym zamówieniu, w Polsce i w UE.',
   array['strona-faq'], 40),
  ('Dostawa', 'Kiedy dostanę paczkę?',
   'Zamówienia opłacone do 13:00 w dzień roboczy wysyłamy tego samego dnia. W Polsce kurier dowozi w 1–2 dni robocze. Numer przesyłki dostajesz mailem.',
   array['strona-faq'], 50),
  ('Dostawa', 'Wysyłacie za granicę?',
   'Tak, do wszystkich krajów UE, też za darmo. Przewidywaną datę dostawy zobaczysz w kasie, zanim zapłacisz.',
   array['strona-faq'], 60),
  ('Zwroty i wymiana', 'Ile mam czasu na zwrot?',
   '14 dni od dostawy, bez podawania przyczyny. Etykietę zwrotną dostajesz od nas za darmo.',
   array['strona-faq'], 70),
  ('Zwroty i wymiana', 'Czym różni się wymiana od zwrotu?',
   'Zwrot oddaje ci pieniądze — masz na niego 14 dni. Wymiana to zamiana na inną wagę — masz na nią 30 dni, a nową wysyłamy od razu, zanim odbierzemy starą.',
   array['strona-faq'], 80),
  ('Zwroty i wymiana', 'Kiedy dostanę pieniądze?',
   'Zwykle w 5 dni od odbioru paczki zwrotnej, tą samą metodą, którą płacisz.',
   array['strona-faq'], 90),
  ('Produkt i trening', 'Jaką wagę wybrać na start?',
   'Kobiety najczęściej zaczynają od 8 kg, mężczyźni od 12–16 kg. Nie wiesz? Quiz zajmie minutę, a wagę wymienisz za darmo w 30 dni.',
   array['strona-faq'], 100),
  ('Produkt i trening', 'Czy kettlebell nie zniszczy podłogi?',
   'Płaski spód sprawia, że stoi stabilnie, ale żeliwo jest twarde. Odkładaj, nie upuszczaj. Na panelach i płytkach trenuj na macie albo gumowej podkładce.',
   array['strona-faq'], 110),
  ('Produkt i trening', 'Czym różnią się wykończenia?',
   'Tylko kolorem. Każde to powłoka proszkowa na tym samym odlewie: matowa, lekko szorstka, dobrze trzyma magnezję.',
   array['strona-faq'], 120),
  ('Konto', 'Muszę zakładać konto, żeby kupić?',
   'Nie. Możesz kupić jako gość. Konto przydaje się do śledzenia zamówień, wymiany wagi i planu „Pierwsze 30 dni”.',
   array['strona-faq'], 130),
  ('Konto', 'Jak usunąć konto?',
   'W Moim koncie › Dane konta › Usuń konto. Dane zamówień zostają u nas 5 lat, bo wymagają tego przepisy podatkowe — resztę usuwamy od razu.',
   array['strona-faq'], 140),

  -- PDP kettlebella (wersje z ramki „PDP — Ślady”).
  ('Produkt i trening', 'Jaką wagę wybrać na start?',
   'Kobiety najczęściej zaczynają od 8 kg, mężczyźni od 12–16 kg. Masz za sobą siłownię? Weź o krok cięższą. Nie wiesz? Quiz zajmie minutę, a wagę wymienisz za darmo w 30 dni.',
   array['kettlebell'], 200),
  ('Produkt i trening', 'Czy kettlebell nie zniszczy podłogi?',
   'Płaski spód sprawia, że stoi stabilnie, ale żeliwo jest twarde. Odkładaj, nie upuszczaj. Na panelach i płytkach trenuj na macie albo gumowej podkładce.',
   array['kettlebell'], 210),
  ('Produkt i trening', 'Czym różnią się wykończenia?',
   'Tylko kolorem. Każde to powłoka proszkowa na tym samym odlewie: matowa, lekko szorstka, dobrze trzyma magnezję i nie ślizga się w spoconej dłoni.',
   array['kettlebell'], 220),
  ('Dostawa', 'Kiedy dostanę paczkę?',
   'Zamówienia do 13:00 wysyłamy tego samego dnia, kurier dowozi w 1–2 dni robocze. Automaty paczkowe mają limity wagi, więc w kasie pokażemy tylko te sposoby dostawy, które przyjmą twoją wagę.',
   array['kettlebell'], 230),

  -- PDP zestawu (ramka „PDP zestawu — Ślady”).
  ('Zwroty i wymiana', 'Mogę wymienić tylko jedną wagę z zestawu?',
   'Tak. Każdą wagę z zestawu wymienisz za darmo w 30 dni od dostawy, a cena zestawu zostaje.',
   array['zestaw'], 300),
  ('Produkt i trening', 'Mogę wybrać różne wykończenia dla obu wag?',
   'Nie — w zestawie obie wagi mają to samo wykończenie, żeby wyglądały jak para. Chcesz dwa różne kolory? Kup je osobno, wyjdzie 79 zł drożej.',
   array['zestaw'], 310),
  ('Dostawa', 'Przyjdą w jednej paczce?',
   'W dwóch — razem ważą 36 kg, a to więcej, niż przyjmuje jedna przesyłka. Wysyłamy je tego samego dnia. W kasie pokażemy tylko te sposoby dostawy, które przyjmą obie paczki.',
   array['zestaw'], 320),
  ('Zwroty i wymiana', 'Mogę zwrócić cały zestaw?',
   'Tak, masz 14 dni od dostawy. Wagi powinny być nieużywane i w oryginalnych pudełkach. Dostaniesz dwie darmowe etykiety zwrotne, a pieniądze oddamy w 5 dni od odbioru.',
   array['zestaw'], 330)
) as v (category, question, answer, tags, sort_order)
where not exists (select 1 from public.faq);

-- ─── Plan „Pierwsze 30 dni” — 12 treningów ─────────────────────────────────────
-- TODO(Figma): treść jest tylko dla treningu 6.

insert into public.training_plan (workout_number, title, description, duration_min, rounds)
select n, null, null, null, null from generate_series(1, 12) as n
on conflict (workout_number) do nothing;

update public.training_plan
set title = 'Swing i przysiad.',
    description = 'Rozgrzewka jest w środku. Jeśli coś boli — zwolnij albo zrób dzień przerwy.',
    duration_min = 20,
    rounds = 3
where workout_number = 6 and title is null;

-- ─── Opinie (Figma: Home, PDP 16 kg, PDP zestawu Performance) ──────────────────
-- Awatary: bucket „awatary” (scripts/zdjecia.mjs). Daty robocze — Figma ich nie pokazuje; ustawione tak,
-- żeby Home pokazywał kolejność z Figmy: Kasia W. (wyróżniona), Michał K., Andrzej P.

insert into public.reviews
  (product_id, author_name, city, avatar_path, rating, body, verified_purchase, is_featured, is_published, created_at)
select p.id, o.autor, o.miasto, o.awatar, 5, o.tresc, true, o.wyrozniona, true, now() - o.dni * interval '1 day'
from (values
  ('kova-kettlebell-16', 'Michał K.', 'Wrocław', '914da543',
   'Jedno narzędzie i naprawdę nic więcej nie potrzebuję. Karnet wypowiedziany. Uchwyt dobrze leży w dłoni nawet z magnezją.', false, 3),
  ('starter', 'Kasia W.', 'Łódź', '80d99dda',
   'Pracuję na zmiany i na siłownię nigdy nie zdążałam. Teraz trenuję w przedpokoju o szóstej rano. Po trzech miesiącach wzięłam drugi kettle.', true, 2),
  ('kova-kettlebell-12', 'Andrzej P.', 'Gdańsk', 'd54573ab',
   'Mam 54 lata, jestem po operacji kolana. Fizjoterapeuta polecił kettlebell — czuję się silniejszy niż przed kontuzją.', false, 8),
  ('performance', 'Tomek L.', 'Gdynia', '914da543',
   'Trenujemy z żoną w garażu. Ona na 16, ja na 20 — zero kłótni o sprzęt.', false, 10),
  ('performance', 'Magda R.', 'Kraków', '80d99dda',
   'Po trzech miesiącach 16 kg zrobiło się za lekkie. Dobrze, że od razu wzięłam zestaw. Teraz 20 kg to moje swingi, a 16 kg — wyciskania.', false, 11),
  ('performance', 'Bartek S.', 'Lublin', 'd54573ab',
   'Dwie ciężkie paczki przyszły następnego dnia, porządnie zapakowane.', false, 12)
) as o (slug, autor, miasto, awatar, tresc, wyrozniona, dni)
join public.products p on p.slug = o.slug
where not exists (select 1 from public.reviews);
