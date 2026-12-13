import Image from "next/image";
import { Cpu, ShieldCheck, UserCheck } from "lucide-react";
import { assetPath } from "@/lib/assets";

export function AppFooter() {
  return (
    <footer className="mt-auto border-t-2 border-amber-100 bg-white">
      <div className="mx-auto flex max-w-5xl flex-col gap-5 px-4 py-7 sm:px-6 md:flex-row md:items-center md:justify-between">
        {/* Institutional Identity: American School of Bilbao + Authorship */}
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
          <div className="shrink-0 rounded-2xl border-2 border-[#00008c]/20 bg-white px-4 py-2 shadow-xs">
            <Image
              src={assetPath("/images/asb-logo-color.png")}
              alt="Logotipo del American School of Bilbao"
              width={2365}
              height={1106}
              className="h-14 w-auto object-contain sm:h-16"
            />
          </div>

          <div className="space-y-1 text-xs leading-relaxed text-slate-600">
            <p className="flex items-center gap-1.5 text-sm font-extrabold text-slate-900">
              <UserCheck className="h-4 w-4 shrink-0 text-sky-600" />
              <span>
                Autoría y dirección pedagógica: Jokin Bitorika · American School
                of Bilbao
              </span>
            </p>
            <p className="font-semibold text-slate-600">
              Aplicación educativa piloto para 5.º de Educación Primaria
              (LOMLOE · Tercer Ciclo).
            </p>
          </div>
        </div>

        {/* AI Assistance Transparency & Student Safety Distinction */}
        <div className="max-w-md rounded-3xl border-2 border-amber-200/80 bg-[#FFF9E8] px-4 py-3.5 text-[11px] leading-relaxed text-slate-700">
          <p className="flex items-center gap-1.5 font-extrabold text-slate-900">
            <Cpu className="h-3.5 w-3.5 shrink-0 text-amber-600" />
            <span>Transparencia sobre el uso de Inteligencia Artificial</span>
          </p>
          <p className="mt-1 font-semibold">
            Desarrollo técnico, estructuración curricular y redacción inicial de
            retos asistidos por IA (Gemini / Antigravity) bajo supervisión y
            criterio docente de Jokin Bitorika.
          </p>
          <p className="mt-1 flex items-start gap-1 font-extrabold text-emerald-800">
            <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
            <span>
              En uso con el alumnado no emplea IA generativa en tiempo real:
              funciona de forma 100 % local y determinista.
            </span>
          </p>
        </div>
      </div>
    </footer>
  );
}
