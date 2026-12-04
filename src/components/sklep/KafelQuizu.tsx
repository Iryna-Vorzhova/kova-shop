import { ButtonSplit } from "@/components/ui/ButtonSplit";
import { cn } from "@/lib/cn";

// Figma: „Kafel — dobór wagi” w siatce Sklepu (desktop 1052:4246, mobile 1054:3633).
// Gradient Żeliwo → Iskra, label, H1 „3 pytania. Minuta. / Twoja waga.”, opis, chipy wag
// (tylko informacyjnie) i Button — split „Dobierz wagę” → /dobierz-wage.

export function KafelQuizu({
  wagi,
  poziom: Naglowek = "h2",
  className,
}: {
  wagi: number[];
  poziom?: "h2" | "h3";
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col justify-between gap-xl rounded-tile bg-(image:--gradient-zeliwo-iskra) p-3xl text-text-on-image",
        className,
      )}
    >
      <div className="flex flex-col gap-m">
        <p className="type-label opacity-72">Nie wiesz, którą wagę?</p>
        <Naglowek className="flex flex-col type-h1">
          <span>3 pytania. Minuta.</span>
          <span className="text-text-on-image-muted">Twoja waga.</span>
        </Naglowek>
        <p className="type-body-l opacity-85">
          Powiedz nam, ile trenujesz i gdzie. Podpowiemy wagę i wyjaśnimy dlaczego. Nie trafimy?
          Wymienisz za darmo w 30 dni.
        </p>
      </div>
      <div className="flex flex-col items-start gap-s md:flex-row md:items-center md:justify-between">
        <ul className="flex flex-wrap gap-s" aria-label="Dostępne wagi">
          {wagi.map((w) => (
            <li
              key={w}
              className="rounded-pill border border-(--glass-border) px-m py-s type-label"
            >
              {w} kg
            </li>
          ))}
        </ul>
        <ButtonSplit href="/dobierz-wage" wariant="secondary">
          Dobierz wagę
        </ButtonSplit>
      </div>
    </div>
  );
}
