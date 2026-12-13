"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Award,
  Cloud,
  GraduationCap,
  LogIn,
  LogOut,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useAppSession } from "@/components/AppProviders";
import { assetPath } from "@/lib/assets";
import { SABER_CATALOG } from "@/lib/pedagogy-data";

export function AppHeader() {
  const pathname = usePathname();
  const {
    store,
    hydrated,
    firebaseConfigured,
    user,
    syncStatus,
    signInWithGoogle,
    signOutUser,
  } = useAppSession();

  const totalPoints = Object.values(store.moduleProgress).reduce(
    (sum, mod) => sum + mod.masteryPoints,
    0
  );
  const totalBadges = SABER_CATALOG.filter(
    (m) => store.moduleProgress[m.id]?.badgeEarned
  ).length;

  const isTeacherView = pathname === "/docente";

  return (
    <header className="sticky top-0 z-30 border-b-2 border-amber-200/70 bg-white/95 backdrop-blur-md">
      {/* Playful rainbow ribbon */}
      <div className="h-1.5 w-full bg-gradient-to-r from-amber-400 via-emerald-400 via-sky-400 to-rose-400" />

      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="group flex items-center gap-3 rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
          >
            <Image
              src={assetPath("/images/tutor-buho.jpg")}
              alt="Búho tutor socrático"
              width={1024}
              height={1024}
              priority
              className="h-11 w-11 shrink-0 rounded-full border-2 border-amber-300 object-cover shadow-2xs transition-transform group-hover:scale-105 group-hover:-rotate-3"
            />
            <div>
              <div className="flex items-center gap-2">
                <span className="font-display text-lg font-extrabold text-slate-900 sm:text-xl">
                  Ortografía Socrática 5.º
                </span>
                <span className="hidden rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-extrabold text-amber-800 sm:inline-flex">
                  LOMLOE
                </span>
              </div>
              <p className="text-[11px] font-bold text-slate-500 sm:text-xs">
                Jokin Bitorika · American School of Bilbao
              </p>
            </div>
          </Link>

          <div
            className="flex items-center rounded-2xl border-2 border-[#00008c]/15 bg-white px-2.5 py-1 shadow-2xs sm:px-3.5 sm:py-1.5"
            title="American School of Bilbao"
          >
            <Image
              src={assetPath("/images/asb-logo-color.png")}
              alt="American School of Bilbao"
              width={2365}
              height={1106}
              priority
              className="h-8 w-auto object-contain sm:h-11"
            />
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-2.5">
          {hydrated && (
            <div className="hidden items-center gap-2 lg:flex">
              <div
                className="flex items-center gap-1.5 rounded-full border-2 border-amber-200 bg-amber-50 px-3.5 py-1 text-xs font-extrabold text-amber-900"
                title="Puntos de dominio acumulados"
              >
                <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                <span>{totalPoints} pts</span>
              </div>
              <div
                className="flex items-center gap-1.5 rounded-full border-2 border-emerald-200 bg-emerald-50 px-3.5 py-1 text-xs font-extrabold text-emerald-900"
                title="Medallas de dominio desbloqueadas"
              >
                <Award className="h-3.5 w-3.5 text-emerald-600" />
                <span>{totalBadges} medallas</span>
              </div>
            </div>
          )}

          {firebaseConfigured &&
            (user ? (
              <div className="flex items-center gap-1.5 rounded-full border-2 border-sky-200 bg-sky-50 px-3 py-1 text-xs font-extrabold text-sky-900">
                <Cloud
                  className={`h-3.5 w-3.5 ${
                    syncStatus === "error"
                      ? "text-amber-600"
                      : syncStatus === "syncing"
                        ? "animate-pulse text-sky-500"
                        : "text-emerald-600"
                  }`}
                />
                <span className="hidden max-w-[110px] truncate sm:inline">
                  {user.displayName?.split(" ")[0] || "Conectado"}
                </span>
                <button
                  type="button"
                  onClick={() => void signOutUser()}
                  title="Cerrar sesión"
                  className="ml-0.5 cursor-pointer rounded-full p-1 text-slate-500 transition-colors hover:bg-sky-200/70 hover:text-slate-900"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => void signInWithGoogle()}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border-2 border-sky-300 bg-sky-500 px-3.5 py-1.5 text-xs font-extrabold text-white transition-colors hover:bg-sky-400 sm:text-sm"
              >
                <LogIn className="h-3.5 w-3.5" />
                <span>Entrar</span>
              </button>
            ))}

          <Link
            href={isTeacherView ? "/" : "/docente"}
            className={`inline-flex items-center gap-1.5 rounded-full border-2 px-3.5 py-1.5 text-xs font-extrabold transition-all sm:text-sm ${
              isTeacherView
                ? "border-sky-300 bg-sky-100 text-sky-900 hover:bg-sky-200"
                : "border-slate-200 bg-white text-slate-700 hover:border-sky-300 hover:bg-sky-50 hover:text-sky-900"
            }`}
          >
            <GraduationCap className="h-4 w-4" />
            <span>{isTeacherView ? "Volver al Mapa" : "Panel Docente"}</span>
          </Link>
        </div>
      </div>

      {/* Subtle safety/compliance strip */}
      <div className="border-t border-amber-100/80 bg-[#fff9e6] px-4 py-1 text-center text-[11px] font-bold text-slate-600">
        <span className="inline-flex items-center gap-1">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
          {firebaseConfigured && user
            ? "Entorno escolar seguro: sincronizado con tu cuenta Google escolar (sin IA generativa en tiempo real)."
            : "Entorno escolar seguro: 100 % local y determinista en aula (sin conexión a APIs de IA generativa)."}
        </span>
      </div>
    </header>
  );
}
