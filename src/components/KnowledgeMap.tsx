"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookOpen,
  Clock,
  Cloud,
  Compass,
  HelpCircle,
  Lock,
  LogIn,
  Quote,
  RefreshCw,
  Scale,
  Sparkles,
  SpellCheck,
  Type,
} from "lucide-react";
import { useAppSession } from "@/components/AppProviders";
import { WaveDivider } from "@/components/WaveDivider";
import { assetPath } from "@/lib/assets";
import { SABER_CATALOG } from "@/lib/pedagogy-data";
import type { SaberModuleCatalog } from "@/types/pedagogy";

const ICON_MAP = {
  Compass,
  HelpCircle,
  Sparkles,
  SpellCheck,
  Type,
  BookOpen,
  Quote,
  Scale,
};

const ACTIVE_CARD_STYLES: Record<
  SaberModuleCatalog["accentColor"],
  {
    cardBg: string;
    badgeBg: string;
    iconBg: string;
    barBg: string;
    buttonBg: string;
  }
> = {
  amber: {
    cardBg:
      "border-amber-300 bg-gradient-to-br from-[#FFF6DC] via-white to-[#FFFBEB]",
    badgeBg: "bg-amber-500 text-white",
    iconBg: "bg-amber-500 text-white shadow-amber-200",
    barBg: "bg-gradient-to-r from-amber-400 to-orange-500",
    buttonBg:
      "bg-amber-500 border-b-4 border-amber-700 hover:bg-amber-400 text-white active:border-b-0 active:translate-y-1",
  },
  rose: {
    cardBg:
      "border-rose-300 bg-gradient-to-br from-[#FFF0F3] via-white to-[#FFF5F7]",
    badgeBg: "bg-rose-500 text-white",
    iconBg: "bg-rose-500 text-white shadow-rose-200",
    barBg: "bg-gradient-to-r from-rose-400 to-pink-500",
    buttonBg:
      "bg-rose-500 border-b-4 border-rose-700 hover:bg-rose-400 text-white active:border-b-0 active:translate-y-1",
  },
  sky: {
    cardBg:
      "border-sky-300 bg-gradient-to-br from-[#EAF6FF] via-white to-[#F0F9FF]",
    badgeBg: "bg-sky-500 text-white",
    iconBg: "bg-sky-500 text-white shadow-sky-200",
    barBg: "bg-gradient-to-r from-sky-400 to-cyan-500",
    buttonBg:
      "bg-sky-500 border-b-4 border-sky-700 hover:bg-sky-400 text-white active:border-b-0 active:translate-y-1",
  },
  emerald: {
    cardBg:
      "border-emerald-300 bg-gradient-to-br from-[#E9FBF3] via-white to-[#F0FDF4]",
    badgeBg: "bg-emerald-500 text-white",
    iconBg: "bg-emerald-500 text-white shadow-emerald-200",
    barBg: "bg-gradient-to-r from-emerald-400 to-teal-500",
    buttonBg:
      "bg-emerald-500 border-b-4 border-emerald-700 hover:bg-emerald-400 text-white active:border-b-0 active:translate-y-1",
  },
  violet: {
    cardBg:
      "border-violet-300 bg-gradient-to-br from-[#F5F3FF] via-white to-[#FAF5FF]",
    badgeBg: "bg-violet-500 text-white",
    iconBg: "bg-violet-500 text-white shadow-violet-200",
    barBg: "bg-gradient-to-r from-violet-400 to-purple-500",
    buttonBg:
      "bg-violet-500 border-b-4 border-violet-700 hover:bg-violet-400 text-white active:border-b-0 active:translate-y-1",
  },
  indigo: {
    cardBg:
      "border-indigo-300 bg-gradient-to-br from-[#EEF2FF] via-white to-[#F5F7FF]",
    badgeBg: "bg-indigo-500 text-white",
    iconBg: "bg-indigo-500 text-white shadow-indigo-200",
    barBg: "bg-gradient-to-r from-indigo-400 to-blue-500",
    buttonBg:
      "bg-indigo-500 border-b-4 border-indigo-700 hover:bg-indigo-400 text-white active:border-b-0 active:translate-y-1",
  },
};

const COMING_SOON_STYLES: Record<
  SaberModuleCatalog["accentColor"],
  { card: string; icon: string; badge: string }
> = {
  sky: {
    card: "border-sky-200 bg-white/90",
    icon: "bg-sky-100 text-sky-600",
    badge: "bg-sky-100 text-sky-800",
  },
  emerald: {
    card: "border-emerald-200 bg-white/90",
    icon: "bg-emerald-100 text-emerald-600",
    badge: "bg-emerald-100 text-emerald-800",
  },
  violet: {
    card: "border-violet-200 bg-white/95",
    icon: "bg-violet-100 text-violet-600",
    badge: "bg-violet-100 text-violet-800",
  },
  amber: {
    card: "border-amber-200 bg-white/95",
    icon: "bg-amber-100 text-amber-600",
    badge: "bg-amber-100 text-amber-800",
  },
  rose: {
    card: "border-rose-200 bg-white/95",
    icon: "bg-rose-100 text-rose-600",
    badge: "bg-rose-100 text-rose-800",
  },
  indigo: {
    card: "border-indigo-200 bg-white/95",
    icon: "bg-indigo-100 text-indigo-600",
    badge: "bg-indigo-100 text-indigo-800",
  },
};

export function KnowledgeMap() {
  const {
    store,
    hydrated,
    firebaseConfigured,
    user,
    authError,
    signInWithGoogle,
    updateClassroom,
  } = useAppSession();

  const activeModules = SABER_CATALOG.filter((m) => m.status === "active");
  const comingSoonModules = SABER_CATALOG.filter(
    (m) => m.status === "coming_soon"
  );
  const totalPoints = Object.values(store.moduleProgress).reduce(
    (sum, mod) => sum + mod.masteryPoints,
    0
  );
  const earnedBadgesCount = activeModules.filter(
    (m) => store.moduleProgress[m.id]?.badgeEarned
  ).length;
  const reinforcementCount = store.reinforcementQueue.length;

  return (
    <main className="flex flex-1 flex-col">
      {/* Band 1: Sunny Playful Hero Section */}
      <section className="relative bg-gradient-to-b from-[#FFF4D2] via-[#FFF9E8] to-[#EAF6FF] pt-8 sm:pt-10">
        <div className="mx-auto max-w-5xl px-4 pb-6 sm:px-6 sm:pb-8">
          <div className="grid items-center gap-8 md:grid-cols-[1.25fr_0.95fr]">
            <div>
              <div className="mb-4 flex flex-wrap items-center gap-3">
                <div className="inline-flex items-center rounded-2xl border-2 border-[#00008c]/20 bg-white px-4 py-2 shadow-sm">
                  <Image
                    src={assetPath("/images/asb-logo-color.png")}
                    alt="American School of Bilbao"
                    width={2365}
                    height={1106}
                    priority
                    className="h-12 w-auto object-contain sm:h-14"
                  />
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-amber-300 bg-white px-4 py-1.5 text-xs font-extrabold uppercase tracking-wide text-amber-800 shadow-2xs">
                  <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                  5.º de Primaria · LOMLOE
                </span>
              </div>

              <h1 className="font-display mt-4 text-3xl font-extrabold leading-tight text-slate-900 sm:text-4xl lg:text-[2.65rem]">
                ¡Descubre las reglas de ortografía{" "}
                <span className="text-sky-600">pensando paso a paso</span>!
              </h1>

              <p className="mt-3 max-w-xl text-base font-semibold leading-relaxed text-slate-700 sm:text-lg">
                Elige un módulo y supera los retos. Si dudas en alguna palabra,
                nuestro búho tutor te guiará con pistas para que deduzcas la
                norma por ti mismo.
              </p>

              {/* Cheerful tactile stat badges */}
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2.5 rounded-2xl border-2 border-amber-300 bg-white px-4 py-2.5 shadow-xs">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-400 text-white">
                    <Sparkles className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-[11px] font-extrabold uppercase tracking-wide text-slate-400">
                      Puntos de dominio
                    </div>
                    <div className="text-lg font-extrabold text-amber-700">
                      {hydrated ? totalPoints : 0} pts
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 rounded-2xl border-2 border-emerald-300 bg-white px-4 py-2.5 shadow-xs">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500 text-white">
                    <Award className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-[11px] font-extrabold uppercase tracking-wide text-slate-400">
                      Medallas ganadas
                    </div>
                    <div className="text-lg font-extrabold text-emerald-700">
                      {hydrated ? earnedBadgesCount : 0} de{" "}
                      {activeModules.length}
                    </div>
                  </div>
                </div>
              </div>

              {firebaseConfigured && !user && (
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-sky-300 bg-white/95 px-4 py-3 shadow-xs">
                  <div className="flex items-center gap-2.5 text-xs font-bold text-slate-700 sm:text-sm">
                    <Cloud className="h-5 w-5 shrink-0 text-sky-600" />
                    <span>
                      Inicia sesión con Google para guardar tus medallas y que
                      tu profe vea tu progreso.
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => void signInWithGoogle()}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border-b-4 border-sky-700 bg-sky-500 px-4 py-2 text-xs font-extrabold text-white transition-all hover:bg-sky-400 active:translate-y-0.5 active:border-b-0"
                  >
                    <LogIn className="h-3.5 w-3.5" />
                    <span>Entrar con Google</span>
                  </button>
                </div>
              )}

              {firebaseConfigured && user && (
                <div className="mt-5 flex flex-wrap items-center gap-3 rounded-2xl border-2 border-emerald-200 bg-white/90 px-4 py-2.5 text-xs font-bold text-slate-700">
                  <Cloud className="h-4 w-4 shrink-0 text-emerald-600" />
                  <span>
                    Hola,{" "}
                    <strong className="text-slate-900">
                      {store.studentProfile.displayName}
                    </strong>
                    . Tu grupo:
                  </span>
                  <select
                    aria-label="Seleccionar grupo de clase"
                    value={store.studentProfile.classroom ?? "5.º Primaria"}
                    onChange={(e) => updateClassroom(e.target.value)}
                    className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-extrabold text-slate-800 focus:border-sky-400 focus:outline-none"
                  >
                    <option value="5.º Primaria">5.º Primaria</option>
                    <option value="5.º A">5.º A</option>
                    <option value="5.º B">5.º B</option>
                    <option value="5.º C">5.º C</option>
                  </select>
                </div>
              )}

              {authError && (
                <div className="mt-3 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs font-bold text-amber-950">
                  {authError}
                </div>
              )}

              {hydrated && reinforcementCount > 0 && (
                <div className="mt-4 inline-flex flex-wrap items-center gap-2 rounded-2xl border-2 border-amber-300 bg-amber-100/80 px-4 py-2.5 text-sm font-bold text-amber-950">
                  <RefreshCw className="h-4 w-4 shrink-0 text-amber-700" />
                  <span>
                    Tienes{" "}
                    <strong>
                      {reinforcementCount}{" "}
                      {reinforcementCount === 1 ? "palabra" : "palabras"}
                    </strong>{" "}
                    listas para repasar con frases nuevas en su módulo.
                  </span>
                </div>
              )}
            </div>

            <div className="flex justify-center md:justify-end">
              <div className="overflow-hidden rounded-[2rem] border-4 border-white bg-[#FFF8E7] shadow-md">
                <Image
                  src={assetPath("/images/hero-ortografia.jpg")}
                  alt="Ilustración de cuaderno abierto, lupa, brújula y vocales acentuadas"
                  width={1152}
                  height={864}
                  priority
                  className="h-auto w-full max-w-[400px] object-cover"
                />
              </div>
            </div>
          </div>
        </div>

        <WaveDivider fillClassName="fill-[#fffdf7]" />
      </section>

      {/* Band 2: Active Playable Modules */}
      <section className="bg-[#fffdf7] py-8 sm:py-10">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-2">
            <div>
              <span className="inline-block rounded-full bg-emerald-100 px-3 py-1 text-xs font-extrabold uppercase tracking-wide text-emerald-800">
                ¡A jugar y deducir!
              </span>
              <h2 className="font-display mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">
                Mapa completo de saberes ({activeModules.length} módulos)
              </h2>
              <p className="mt-1 text-sm font-semibold text-slate-600">
                Itinerario de 5.º de Primaria (Tercer Ciclo LOMLOE) con retos
                interactivos y tutoría socrática
              </p>
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {activeModules.map((mod) => {
              const Icon = ICON_MAP[mod.icon];
              const styles = ACTIVE_CARD_STYLES[mod.accentColor];
              const prog = store.moduleProgress[mod.id];
              const completedCount = hydrated
                ? prog?.completedChallengeIds.length ?? 0
                : 0;
              const percent = Math.round(
                (completedCount / mod.totalChallenges) * 100
              );
              const moduleReinforcements = hydrated
                ? store.reinforcementQueue.filter((r) => r.moduleId === mod.id)
                    .length
                : 0;

              return (
                <article
                  key={mod.id}
                  className={`flex flex-col justify-between rounded-[2rem] border-2 border-b-4 p-6 shadow-sm transition-transform duration-200 hover:-translate-y-1 sm:p-7 ${styles.cardBg}`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3.5">
                        <div
                          className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl shadow-md ${styles.iconBg}`}
                        >
                          <Icon className="h-7 w-7" />
                        </div>
                        <div>
                          <span
                            className={`inline-block rounded-full px-3 py-0.5 text-[11px] font-extrabold uppercase tracking-wide ${styles.badgeBg}`}
                          >
                            Módulo {mod.order} · Activo
                          </span>
                          <h3 className="font-display mt-1 text-xl font-extrabold text-slate-900 sm:text-2xl">
                            {mod.title}
                          </h3>
                        </div>
                      </div>

                      {hydrated && prog?.badgeEarned && (
                        <div
                          className="flex items-center gap-1 rounded-full border-2 border-emerald-300 bg-white px-3 py-1 text-xs font-extrabold text-emerald-700 shadow-2xs"
                          title={`Medalla obtenida: ${mod.badgeName}`}
                        >
                          <Award className="h-4 w-4 text-amber-500" />
                          <span className="hidden sm:inline">
                            {mod.badgeName}
                          </span>
                        </div>
                      )}
                    </div>

                    <p className="mt-4 text-sm font-extrabold text-slate-800">
                      {mod.subtitle}
                    </p>
                    <p className="mt-1.5 text-sm font-semibold leading-relaxed text-slate-600">
                      {mod.description}
                    </p>

                    {/* Progress bar */}
                    <div className="mt-5 rounded-2xl border border-slate-200/70 bg-white/90 p-3.5">
                      <div className="mb-1.5 flex items-center justify-between text-xs font-extrabold text-slate-700">
                        <span>
                          Retos superados: {completedCount} de{" "}
                          {mod.totalChallenges}
                        </span>
                        <span className="text-amber-700">
                          {hydrated ? prog?.masteryPoints ?? 0 : 0} pts
                        </span>
                      </div>
                      <div className="h-3.5 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${styles.barBg}`}
                          style={{ width: `${Math.min(100, percent)}%` }}
                        />
                      </div>
                    </div>

                    {moduleReinforcements > 0 && (
                      <div className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-100/80 px-3.5 py-1 text-xs font-extrabold text-amber-900">
                        <RefreshCw className="h-3.5 w-3.5 text-amber-700" />
                        <span>
                          {moduleReinforcements}{" "}
                          {moduleReinforcements === 1
                            ? "reto pendiente de repaso"
                            : "retos pendientes de repaso"}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="mt-6">
                    <Link
                      href={`/practica/${mod.id}`}
                      className={`flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 text-base font-extrabold shadow-sm transition-all ${styles.buttonBg}`}
                    >
                      <span>
                        {completedCount > 0
                          ? "Seguir entrenando"
                          : "¡Entrenar ahora!"}
                      </span>
                      <ArrowRight className="h-5 w-5" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
        {comingSoonModules.length === 0 && (
          <div className="mt-8">
            <WaveDivider fillClassName="fill-white" />
          </div>
        )}
      </section>

      {/* Band 3: Soft Mint Catalog Band with Wavy Borders (only when upcoming modules exist) */}
      {comingSoonModules.length > 0 && (
        <section className="flex-1 bg-[#EAF8F2]">
          <WaveDivider fillClassName="fill-[#fffdf7]" flip />

          <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
            <div className="mb-6">
              <span className="inline-block rounded-full bg-white px-3 py-1 text-xs font-extrabold uppercase tracking-wide text-teal-800 shadow-2xs">
                Currículo completo
              </span>
              <h2 className="font-display mt-2 text-2xl font-extrabold text-slate-900">
                Próximos saberes · Tercer Ciclo LOMLOE
              </h2>
              <p className="mt-1 text-sm font-semibold text-slate-600">
                Bloques previstos para el itinerario de 5.º de Primaria
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {comingSoonModules.map((mod) => {
                const Icon = ICON_MAP[mod.icon];
                const tone = COMING_SOON_STYLES[mod.accentColor];
                return (
                  <article
                    key={mod.id}
                    className={`flex flex-col justify-between rounded-3xl border-2 border-dashed p-5 shadow-2xs ${tone.card}`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <div
                          className={`flex h-11 w-11 items-center justify-center rounded-2xl ${tone.icon}`}
                        >
                          <Icon className="h-5 w-5" />
                        </div>
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-extrabold ${tone.badge}`}
                        >
                          <Clock className="h-3 w-3" />
                          Próximamente
                        </span>
                      </div>
                      <h3 className="mt-3.5 text-base font-extrabold text-slate-800">
                        {mod.title}
                      </h3>
                      <p className="mt-1 text-xs font-bold text-slate-500">
                        {mod.subtitle}
                      </p>
                      <p className="mt-2 text-xs font-medium leading-relaxed text-slate-600">
                        {mod.description}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center gap-1.5 text-xs font-extrabold text-slate-400">
                      <Lock className="h-3.5 w-3.5" />
                      <span>Medalla: {mod.badgeName}</span>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          <WaveDivider fillClassName="fill-white" />
        </section>
      )}
    </main>
  );
}
