import { AppFooter } from "@/components/AppFooter";
import { AppHeader } from "@/components/AppHeader";
import { SocraticTrainer } from "@/components/SocraticTrainer";
import { SABER_CATALOG } from "@/lib/pedagogy-data";
import type { SaberId } from "@/types/pedagogy";

export function generateStaticParams() {
  return SABER_CATALOG.filter((m) => m.status === "active").map((m) => ({
    moduleId: m.id,
  }));
}

export default async function PracticeModulePage({
  params,
}: PageProps<"/practica/[moduleId]">) {
  const { moduleId } = await params;

  return (
    <div className="flex min-h-screen flex-col">
      <AppHeader />
      <SocraticTrainer moduleId={moduleId as SaberId} />
      <AppFooter />
    </div>
  );
}
