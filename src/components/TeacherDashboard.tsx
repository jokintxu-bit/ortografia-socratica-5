"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Database,
  Lightbulb,
  RefreshCw,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { useStudentProgress } from "@/hooks/useStudentProgress";
import { computeTeacherMetrics } from "@/lib/socratic-engine";

export function TeacherDashboard() {
  const { store, hydrated, resetProgress } = useStudentProgress();
  const [confirmReset, setConfirmReset] = useState(false);

  const metrics = computeTeacherMetrics(store);

  const handleReset = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    resetProgress();
    setConfirmReset(false);
  };

  return (
    <main className="flex-1 bg-gradient-to-b from-[#EAF6FF]/70 via-[#FFFDF7] to-[#FFFDF7] px-4 py-8 sm:px-6">
      <div className="mx-auto w-full max-w-5xl">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-indigo-100 px-3 py-0.5 text-xs font-extrabold uppercase tracking-wide text-indigo-800">
              Vista previa · Panel Docente
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
              <ShieldCheck className="h-3.5 w-3.5" />
              Datos locales LOPDGDD
            </span>
          </div>
          <h1 className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">
            Seguimiento de la sesión actual
          </h1>
          <p className="mt-1 text-sm font-medium text-slate-600">
            Métricas en tiempo real del alumnado en 5.º de Primaria · Autoría:
            Jokin Bitorika (American School of Bilbao) · Persistencia local
            preparada para Firebase + Firestore en Fase 2.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 transition-colors hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Mapa de Saberes</span>
          </Link>

          <button
            type="button"
            onClick={handleReset}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-4 py-2.5 text-sm font-bold transition-colors ${
              confirmReset
                ? "border-amber-400 bg-amber-100 text-amber-950 hover:bg-amber-200"
                : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            <Trash2 className="h-4 w-4" />
            <span>
              {confirmReset ? "Confirmar reinicio" : "Reiniciar sesión"}
            </span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <section className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-extrabold uppercase tracking-wide text-slate-400">
            <span>Aciertos directos</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="mt-2 text-3xl font-extrabold text-slate-900">
            {hydrated ? metrics.totalDirectHits : 0}
          </div>
          <p className="mt-1 text-xs font-semibold text-emerald-700">
            {hydrated ? metrics.overallDirectRate : 0}% sin ayuda socrática
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-extrabold uppercase tracking-wide text-slate-400">
            <span>Tras guía socrática</span>
            <Lightbulb className="h-4 w-4 text-amber-500" />
          </div>
          <div className="mt-2 text-3xl font-extrabold text-slate-900">
            {hydrated ? metrics.totalSocraticHits : 0}
          </div>
          <p className="mt-1 text-xs font-semibold text-amber-800">
            Resueltos mediante diálogo guiado
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-extrabold uppercase tracking-wide text-slate-400">
            <span>Cola de refuerzo</span>
            <RefreshCw className="h-4 w-4 text-sky-600" />
          </div>
          <div className="mt-2 text-3xl font-extrabold text-slate-900">
            {hydrated ? metrics.pendingReinforcementCount : 0}
          </div>
          <p className="mt-1 text-xs font-semibold text-slate-500">
            Ítems pendientes de verificación
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-extrabold uppercase tracking-wide text-slate-400">
            <span>Almacenamiento</span>
            <Database className="h-4 w-4 text-indigo-600" />
          </div>
          <div className="mt-2 text-lg font-extrabold text-slate-900">
            localStorage v{store.schemaVersion}
          </div>
          <p className="mt-1 text-xs font-semibold text-slate-500">
            {hydrated ? store.sessionLogs.length : 0} eventos registrados
          </p>
        </div>
      </section>

      {/* Table 1: Metrics by Saber Basico */}
      <section className="mb-8 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xs">
        <div className="border-b border-slate-100 px-6 py-4">
          <h2 className="text-lg font-extrabold text-slate-900">
            Resumen por Saber Básico (LOMLOE)
          </h2>
          <p className="text-xs font-medium text-slate-500">
            Comparativa de aciertos directos frente a resolución con guía
            socrática y detección de refuerzo necesario
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/80 text-xs font-extrabold uppercase tracking-wide text-slate-500">
                <th className="px-6 py-3.5">Saber Básico</th>
                <th className="px-4 py-3.5 text-center">Aciertos directos</th>
                <th className="px-4 py-3.5 text-center">
                  Tras guía socrática
                </th>
                <th className="px-4 py-3.5 text-center">Tasa directa</th>
                <th className="px-4 py-3.5">Estado de refuerzo</th>
                <th className="px-6 py-3.5">Palabras más falladas</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {metrics.moduleRows.map((row) => (
                <tr key={row.moduleId} className="hover:bg-slate-50/60">
                  <td className="px-6 py-4 font-extrabold text-slate-900">
                    {row.title}
                  </td>
                  <td className="px-4 py-4 text-center font-bold text-emerald-700">
                    {hydrated ? row.directHits : 0}
                  </td>
                  <td className="px-4 py-4 text-center font-bold text-amber-700">
                    {hydrated ? row.socraticHits : 0}
                  </td>
                  <td className="px-4 py-4 text-center font-extrabold text-slate-700">
                    {hydrated && row.totalAttempts > 0
                      ? `${row.directRatePercent}%`
                      : "—"}
                  </td>
                  <td className="px-4 py-4">
                    {!hydrated || row.totalAttempts === 0 ? (
                      <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-500">
                        Sin actividad aún
                      </span>
                    ) : row.needsReinforcement ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-extrabold text-amber-900">
                        <AlertCircle className="h-3.5 w-3.5 text-amber-600" />
                        Requiere refuerzo ({row.pendingReinforcements})
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-extrabold text-emerald-800">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                        Consolidado
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-xs font-semibold text-slate-600">
                    {hydrated && row.topFailedWords.length > 0
                      ? row.topFailedWords.join(", ")
                      : "Ninguna todavía"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Table 2: Most Failed Words & Adaptive Reinforcement */}
      <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xs">
        <div className="border-b border-slate-100 px-6 py-4">
          <h2 className="text-lg font-extrabold text-slate-900">
            Palabras más falladas y evolución del refuerzo adaptativo
          </h2>
          <p className="text-xs font-medium text-slate-500">
            Detalle de términos en los que se activó el tutor socrático y si ya
            fueron superados en una frase distinta
          </p>
        </div>

        {!hydrated || metrics.failedWords.length === 0 ? (
          <div className="px-6 py-10 text-center">
            <p className="text-sm font-bold text-slate-500">
              Todavía no se han registrado fallos en esta sesión. Cuando el
              alumnado active el tutor socrático, aparecerán aquí las palabras y
              su patrón ortográfico.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/80 text-xs font-extrabold uppercase tracking-wide text-slate-500">
                  <th className="px-6 py-3.5">Palabra</th>
                  <th className="px-4 py-3.5">Bloque</th>
                  <th className="px-4 py-3.5">Patrón / Norma</th>
                  <th className="px-4 py-3.5 text-center">Fallos</th>
                  <th className="px-4 py-3.5 text-center">
                    Refuerzos superados
                  </th>
                  <th className="px-6 py-3.5">Estado adaptativo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {metrics.failedWords.map((item) => (
                  <tr
                    key={`${item.moduleId}-${item.word}`}
                    className="hover:bg-slate-50/60"
                  >
                    <td className="px-6 py-3.5 font-extrabold text-slate-900">
                      {item.word}
                    </td>
                    <td className="px-4 py-3.5 text-xs font-bold text-slate-600">
                      {item.moduleTitle}
                    </td>
                    <td className="px-4 py-3.5 text-xs font-medium text-slate-600">
                      {item.errorPattern}
                    </td>
                    <td className="px-4 py-3.5 text-center font-extrabold text-amber-700">
                      {item.failCount}
                    </td>
                    <td className="px-4 py-3.5 text-center font-extrabold text-emerald-700">
                      {item.reinforcedSuccessCount}
                    </td>
                    <td className="px-6 py-3.5">
                      {item.pendingReinforcement ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-extrabold text-amber-900">
                          <RefreshCw className="h-3 w-3 text-amber-700" />
                          En cola de refuerzo
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-extrabold text-emerald-800">
                          <CheckCircle2 className="h-3 w-3 text-emerald-700" />
                          Regla interiorizada
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      </div>
    </main>
  );
}

