import { cn } from "@/lib/cn";

// Figma: „Podpis” na zdjęciach (O marce, 404) — szklana pigułka z kropką Iskry i etykietą.

export function PodpisZdjecia({ children, className }: { children: string; className?: string }) {
  return (
    <p
      className={cn(
        "flex items-center gap-s self-start rounded-pill px-m py-s type-label whitespace-nowrap text-text-on-image glass",
        className,
      )}
    >
      <span aria-hidden className="size-2 shrink-0 rounded-pill bg-action-primary" />
      {children}
    </p>
  );
}
