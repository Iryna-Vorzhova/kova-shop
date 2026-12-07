// Dane sekcji „Miejsca” na Home (Figma: 967:3572 / 1041:3404). Zdjęcia z Figmy
// (public/zdjecia/home/miejsca-*). Szerokość kafla na desktopie: 440 / 560 / 680 (Figma).

export type MiejsceDane = {
  src: string;
  alt: string;
  podpis: string;
  miejsce: string;
  zdanie: string;
  szerokosc: 440 | 560 | 680;
};

export const miejscaHome = {
  etykieta: "Twoja siłownia",
  naglowek: ["Tu trenują", "ludzie z KOVA."] as [string, string],
  kursor: "Przeciągnij",
  miejsca: [
    {
      src: "/zdjecia/home/miejsca-pole-mokotowskie-trawa.webp",
      alt: "Dłoń chwyta kettlebell stojący na trawie",
      podpis: "16 kg · 18:20",
      miejsce: "Pole Mokotowskie",
      zdanie: "Sobota rano. Jeden kettle, cała trawa.",
      szerokosc: 560,
    },
    {
      src: "/zdjecia/home/miejsca-podworko-mokotow.webp",
      alt: "Mężczyzna z kettlebellem na podwórku przed garażem",
      podpis: "12 kg · 6:40",
      miejsce: "Podwórko, Mokotów",
      zdanie: "Zanim miasto się obudzi.",
      szerokosc: 440,
    },
    {
      src: "/zdjecia/home/miejsca-gory-mata.webp",
      alt: "Kobieta z matą pod pachą, w tle góry",
      podpis: "Mata KOVA · 7:00",
      miejsce: "Góry",
      zdanie: "Mata pod pachą, cały szlak przed tobą.",
      szerokosc: 560,
    },
    {
      src: "/zdjecia/home/miejsca-park-skaryszewski.webp",
      alt: "Grupa osób trenuje na trawie w parku",
      podpis: "16 kg · 7:15",
      miejsce: "Park Skaryszewski",
      zdanie: "Trening z sąsiadami, bez karnetu.",
      szerokosc: 680,
    },
    {
      src: "/zdjecia/home/miejsca-garaz.webp",
      alt: "Mężczyzna klęczy przy kettlebellu w otwartym garażu",
      podpis: "16 kg · 19:00",
      miejsce: "Garaż",
      zdanie: "Auto na zewnątrz, trening w środku.",
      szerokosc: 440,
    },
  ] satisfies MiejsceDane[],
};
