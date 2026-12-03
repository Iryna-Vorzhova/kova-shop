import { cn } from "@/lib/cn";

// Figma: 📒UI KIT → „Separator „albo”” (1092:647).
// Linia z tekstem pomiędzy dwiema alternatywnymi drogami (hasło / link na maila).

export function SeparatorAlbo({ tekst, className }: { tekst: string; className?: string }) {
  return (
    <div className={cn("flex w-full items-center gap-m", className)}>
      <span aria-hidden className="h-px min-w-0 flex-1 bg-border-default" />
      <span className="type-label text-text-secondary">{tekst}</span>
      <span aria-hidden className="h-px min-w-0 flex-1 bg-border-default" />
    </div>
  );
}
