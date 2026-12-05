// Szkielet kroku kasy na czas odczytu koszyka (ciasteczka są dynamiczne).
export function SzkieletKasy() {
  return (
    <div aria-busy className="flex flex-col gap-s md:flex-row">
      <div className="h-160 flex-1 rounded-tile bg-surface-card" />
      <div className="hidden h-160 w-118 rounded-tile bg-surface-card md:block" />
    </div>
  );
}
