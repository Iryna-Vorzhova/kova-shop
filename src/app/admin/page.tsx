import { redirect } from "next/navigation";
import { Suspense } from "react";
import { pobierzUzytkownika } from "@/lib/konto/sesja";

// /admin: admin od razu na Produkty. Gościa i konto bez roli obsługuje układ (bramka).

async function Przekierowanie() {
  const u = await pobierzUzytkownika();
  if (u?.admin) redirect("/admin/produkty");
  return null;
}

export default function Admin() {
  return (
    <Suspense>
      <Przekierowanie />
    </Suspense>
  );
}
