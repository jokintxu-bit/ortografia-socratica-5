"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Cloud,
  Database,
  Download,
  Lightbulb,
  Lock,
  LogIn,
  RefreshCw,
  ShieldCheck,
  Trash2,
  Users,
} from "lucide-react";
import { useAppSession } from "@/components/AppProviders";
import { assetPath } from "@/lib/assets";
import {
  buildClassCsvContent,
  computeClassTeacherMetrics,
  subscribeAllStudentsProgress,
} from "@/lib/firestore-repository";
import { computeTeacherMetrics } from "@/lib/socratic-engine";
import type { StudentProgressStore } from "@/types/pedagogy";

export function TeacherDashboard() {
  const {
    store,
    hydrated,
    firebaseConfigured,
    authLoading,
    user,
    isTeacher,
    authError,
    signInWithGoogle,
    signOutUser,
    resetProgress,
  } = useAppSession();

  const [confirmReset, setConfirmReset] = useState(false);
  const [cloudStudents, setCloudStudents] = useState<StudentProgressStore[]>(
    []
  );
  const [cloudError, setCloudError] = useState<string | null>(null);
  const [selectedStudentId, setSelectedStudentId] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    if (!firebaseConfigured || !isTeacher) {
      return;
    }

    const unsubscribe = subscribeAllStudentsProgress(
      (students) => {
        setCloudStudents(students);
        setCloudError(null);
      },
      () => {
        setCloudError(
          "No se pudieron leer los datos de clase en Firestore. Comprueba las reglas de seguridad y que tu correo esté autorizado."
        );
      }
    );

    return () => unsubscribe();
  }, [firebaseConfigured, isTeacher]);

  const handleReset = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    resetProgress();
    setConfirmReset(false);
  };

  // Cloud Gate 1: Firebase is active, waiting for auth check
  if (firebaseConfigured && authLoading) {
    return (
      <main className="flex flex-1 items-center justify-center bg-gradient-to-b from-[#EAF6FF]/70 via-[#FFFDF7] to-[#FFFDF7] px-4 py-16">
        <div className="rounded-3xl border-2 border-sky-200 bg-white px-8 py-6 text-center shadow-xs">
          <p className="text-base font-extrabold text-slate-700">
            Verificando sesión docente...
          </p>
        </div>
      </main>
    );
  }

  // Cloud Gate 2: Firebase is active, user not signed in
  if (firebaseConfigured && !user) {
    return (
      <main className="flex flex-1 items-center justify-center bg-gradient-to-b from-[#EAF6FF]/70 via-[#FFFDF7] to-[#FFFDF7] px-4 py-12">
        <div className="w-full max-w-lg rounded-[2rem] border-2 border-b-4 border-sky-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-sky-100 text-sky-700">
            <Lock className="h-8 w-8" />
          </div>
          <h1 className="font-display mt-4 text-2xl font-extrabold text-slate-900">
            Panel Docente · Acceso restringido
          </h1>
          <p className="mt-2 text-sm font-semibold leading-relaxed text-slate-600">
            Inicia sesión con tu cuenta Google de profesorado autorizada para
            consultar el rendimiento de toda tu clase de 5.º de Primaria.
          </p>

          {authError && (
            <div className="mt-4 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs font-bold text-amber-900">
              {authError}
            </div>
          )}

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <button
              type="button"
              onClick={() => void signInWithGoogle()}
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border-b-4 border-sky-700 bg-sky-500 px-6 py-3 text-sm font-extrabold text-white transition-all hover:bg-sky-400 active:translate-y-0.5 active:border-b-0"
            >
              <LogIn className="h-4 w-4" />
              <span>Entrar con Google (Docente)</span>
            </button>
            <Link
              href="/"
              className="inline-flex items-center justify-center gap-1.5 rounded-full border-2 border-slate-200 bg-white px-5 py-3 text-sm font-extrabold text-slate-700 hover:bg-slate-50"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Volver al Mapa</span>
            </Link>
          </div>
        </div>
      </main>
    );
  }

  // Cloud Gate 3: Signed in as a student (not teacher)
  if (firebaseConfigured && user && !isTeacher) {
    return (
      <main className="flex flex-1 items-center justify-center bg-gradient-to-b from-[#EAF6FF]/70 via-[#FFFDF7] to-[#FFFDF7] px-4 py-12">
        <div className="w-full max-w-lg rounded-[2rem] border-2 border-b-4 border-amber-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-amber-100 text-amber-700">
            <ShieldCheck className="h-8 w-8" />
          </div>
          <h1 className="font-display mt-4 text-2xl font-extrabold text-slate-900">
            Acceso reservado al profesorado
          </h1>
          <p className="mt-2 text-sm font-semibold leading-relaxed text-slate-600">
            Has iniciado sesión como <strong>{user.email}</strong>. Por
            privacidad del alumnado, las métricas grupales solo son visibles
            para la cuenta docente autorizada.
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Link
              href="/"
              className="inline-flex items-center justify-center gap-1.5 rounded-full border-b-4 border-sky-700 bg-sky-500 px-6 py-3 text-sm font-extrabold text-white hover:bg-sky-400"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Seguir practicando</span>
            </Link>
            <button
              type="button"
              onClick={() => void signOutUser()}
              className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full border-2 border-slate-200 bg-white px-5 py-3 text-sm font-extrabold text-slate-700 hover:bg-slate-50"
            >
              <span>Cambiar de cuenta</span>
            </button>
          </div>
        </div>
      </main>
    );
  }

  // Cloud Mode (Teacher authenticated) vs Local Fallback Mode
  const isCloudTeacherMode = firebaseConfigured && isTeacher;
  const classMetrics = computeClassTeacherMetrics(cloudStudents);
  const selectedStudent =
    selectedStudentId !== "all"
      ? cloudStudents.find((s) => s.studentProfile.id === selectedStudentId)
      : undefined;

  const activeMetrics = isCloudTeacherMode
    ? selectedStudent
      ? computeTeacherMetrics(selectedStudent)
      : classMetrics
    : computeTeacherMetrics(store);

  const filteredStudentRows = classMetrics.studentRows.filter((row) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      row.displayName.toLowerCase().includes(q) ||
      row.email.toLowerCase().includes(q) ||
      row.classroom.toLowerCase().includes(q)
    );
  });

  const handleExportCsv = () => {
    const csvSource = isCloudTeacherMode
      ? classMetrics
      : computeClassTeacherMetrics([store]);
    const csv = buildClassCsvContent(csvSource);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ortografia-socratica-5p-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <main className="flex-1 bg-gradient-to-b from-[#EAF6FF]/70 via-[#FFFDF7] to-[#FFFDF7] px-4 py-8 sm:px-6">
      <div className="mx-auto w-full max-w-5xl">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="hidden shrink-0 rounded-2xl border-2 border-[#00008c]/15 bg-white px-3 py-1.5 shadow-2xs sm:block">
              <Image
                src={assetPath("/images/asb-logo-color.png")}
                alt="American School of Bilbao"
                width={2365}
                height={1106}
                className="h-12 w-auto object-contain"
              />
            </div>
            <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-indigo-100 px-3 py-0.5 text-xs font-extrabold uppercase tracking-wide text-indigo-800">
                Panel Docente · 5.º Primaria
              </span>
              {isCloudTeacherMode ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
                  <Cloud className="h-3.5 w-3.5" />
                  Sincronización de clase en tiempo real (Firestore UE)
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-900">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Modo local (navegador actual)
                </span>
              )}
            </div>
            <h1 className="font-display mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">
              {isCloudTeacherMode
                ? selectedStudent
                  ? `Detalle de ${selectedStudent.studentProfile.displayName}`
                  : "Seguimiento del alumnado en tiempo real"
                : "Seguimiento de la sesión local"}
            </h1>
            <p className="mt-1 text-sm font-medium text-slate-600">
              Autoría: Jokin Bitorika (American School of Bilbao) ·{" "}
              {isCloudTeacherMode
                ? `Conectado como ${user?.email}`
                : "Configura Firebase siguiendo FIREBASE_SETUP.md para ver a toda tu clase desde tu ordenador."}
            </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 transition-colors hover:bg-slate-50"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Mapa de Saberes</span>
            </Link>

            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-bold text-emerald-800 transition-colors hover:bg-emerald-100"
            >
              <Download className="h-4 w-4" />
              <span>Exportar CSV</span>
            </button>

            {!isCloudTeacherMode && (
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
                  {confirmReset ? "Confirmar reinicio" : "Reiniciar local"}
                </span>
              </button>
            )}
          </div>
        </div>

        {cloudError && (
          <div className="mb-6 rounded-2xl border-2 border-amber-300 bg-amber-50 px-5 py-4 text-sm font-bold text-amber-950">
            {cloudError}
          </div>
        )}

        {/* KPI Cards */}
        <section className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border-2 border-slate-200/80 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between text-xs font-extrabold uppercase tracking-wide text-slate-400">
              <span>Aciertos directos</span>
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            </div>
            <div className="mt-2 text-3xl font-extrabold text-slate-900">
              {hydrated ? activeMetrics.totalDirectHits : 0}
            </div>
            <p className="mt-1 text-xs font-semibold text-emerald-700">
              {hydrated ? activeMetrics.overallDirectRate : 0}% sin ayuda
              socrática
            </p>
          </div>

          <div className="rounded-2xl border-2 border-slate-200/80 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between text-xs font-extrabold uppercase tracking-wide text-slate-400">
              <span>Tras guía socrática</span>
              <Lightbulb className="h-4 w-4 text-amber-500" />
            </div>
            <div className="mt-2 text-3xl font-extrabold text-slate-900">
              {hydrated ? activeMetrics.totalSocraticHits : 0}
            </div>
            <p className="mt-1 text-xs font-semibold text-amber-800">
              Resueltos mediante diálogo guiado
            </p>
          </div>

          <div className="rounded-2xl border-2 border-slate-200/80 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between text-xs font-extrabold uppercase tracking-wide text-slate-400">
              <span>Cola de refuerzo</span>
              <RefreshCw className="h-4 w-4 text-sky-600" />
            </div>
            <div className="mt-2 text-3xl font-extrabold text-slate-900">
              {hydrated ? activeMetrics.pendingReinforcementCount : 0}
            </div>
            <p className="mt-1 text-xs font-semibold text-slate-500">
              Ítems pendientes de verificación
            </p>
          </div>

          <div className="rounded-2xl border-2 border-slate-200/80 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between text-xs font-extrabold uppercase tracking-wide text-slate-400">
              <span>
                {isCloudTeacherMode ? "Alumnado conectado" : "Almacenamiento"}
              </span>
              {isCloudTeacherMode ? (
                <Users className="h-4 w-4 text-indigo-600" />
              ) : (
                <Database className="h-4 w-4 text-indigo-600" />
              )}
            </div>
            <div className="mt-2 text-2xl font-extrabold text-slate-900">
              {isCloudTeacherMode
                ? `${classMetrics.studentCount} alumnos`
                : `localStorage v${store.schemaVersion}`}
            </div>
            <p className="mt-1 text-xs font-semibold text-slate-500">
              {isCloudTeacherMode
                ? `${classMetrics.totalAttempts} retos registrados`
                : `${hydrated ? store.sessionLogs.length : 0} eventos locales`}
            </p>
          </div>
        </section>

        {/* Cloud Student Roster Table */}
        {isCloudTeacherMode && (
          <section className="mb-8 overflow-hidden rounded-3xl border-2 border-sky-200/80 bg-white shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-6 py-4">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">
                  Listado del alumnado (5.º Primaria)
                </h2>
                <p className="text-xs font-medium text-slate-500">
                  Pulsa sobre un alumno/a para filtrar las tablas de abajo con
                  su detalle individual
                </p>
              </div>

              <div className="flex items-center gap-2">
                {selectedStudentId !== "all" && (
                  <button
                    type="button"
                    onClick={() => setSelectedStudentId("all")}
                    className="cursor-pointer rounded-xl bg-sky-100 px-3 py-1.5 text-xs font-extrabold text-sky-900 hover:bg-sky-200"
                  >
                    Ver toda la clase
                  </button>
                )}
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar alumno o grupo..."
                  className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 focus:border-sky-400 focus:outline-none"
                />
              </div>
            </div>

            {filteredStudentRows.length === 0 ? (
              <div className="px-6 py-10 text-center text-sm font-bold text-slate-500">
                Todavía no hay alumnado registrado en Firestore. En cuanto un
                alumno entre con su cuenta Google y resuelva su primer reto,
                aparecerá aquí automáticamente.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[720px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50/80 text-xs font-extrabold uppercase tracking-wide text-slate-500">
                      <th className="px-6 py-3.5">Alumno/a</th>
                      <th className="px-4 py-3.5">Grupo</th>
                      <th className="px-4 py-3.5 text-center">Puntos</th>
                      <th className="px-4 py-3.5 text-center">Medallas</th>
                      <th className="px-4 py-3.5 text-center">Directos</th>
                      <th className="px-4 py-3.5 text-center">Socráticos</th>
                      <th className="px-4 py-3.5 text-center">Tasa directa</th>
                      <th className="px-6 py-3.5 text-center">En refuerzo</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredStudentRows.map((row) => {
                      const isSelected = selectedStudentId === row.uid;
                      return (
                        <tr
                          key={row.uid}
                          onClick={() =>
                            setSelectedStudentId(isSelected ? "all" : row.uid)
                          }
                          className={`cursor-pointer transition-colors ${
                            isSelected
                              ? "bg-sky-50/90"
                              : "hover:bg-slate-50/70"
                          }`}
                        >
                          <td className="px-6 py-3.5">
                            <div className="font-extrabold text-slate-900">
                              {row.displayName}
                            </div>
                            <div className="text-[11px] font-medium text-slate-400">
                              {row.email}
                            </div>
                          </td>
                          <td className="px-4 py-3.5 text-xs font-bold text-slate-600">
                            {row.classroom}
                          </td>
                          <td className="px-4 py-3.5 text-center font-extrabold text-amber-700">
                            {row.totalPoints}
                          </td>
                          <td className="px-4 py-3.5 text-center font-extrabold text-emerald-700">
                            {row.badgesEarned}
                          </td>
                          <td className="px-4 py-3.5 text-center font-bold text-emerald-700">
                            {row.directHits}
                          </td>
                          <td className="px-4 py-3.5 text-center font-bold text-amber-700">
                            {row.socraticHits}
                          </td>
                          <td className="px-4 py-3.5 text-center font-extrabold text-slate-800">
                            {row.totalAttempts > 0
                              ? `${row.directRatePercent}%`
                              : "—"}
                          </td>
                          <td className="px-6 py-3.5 text-center">
                            {row.pendingReinforcements > 0 ? (
                              <span className="inline-flex rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-extrabold text-amber-900">
                                {row.pendingReinforcements}
                              </span>
                            ) : (
                              <span className="text-xs font-bold text-slate-400">
                                0
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {/* Table 1: Metrics by Saber Basico */}
        <section className="mb-8 overflow-hidden rounded-3xl border-2 border-slate-200/80 bg-white shadow-xs">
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
                {activeMetrics.moduleRows.map((row) => (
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
        <section className="overflow-hidden rounded-3xl border-2 border-slate-200/80 bg-white shadow-xs">
          <div className="border-b border-slate-100 px-6 py-4">
            <h2 className="text-lg font-extrabold text-slate-900">
              Palabras más falladas y evolución del refuerzo adaptativo
            </h2>
            <p className="text-xs font-medium text-slate-500">
              Detalle de términos en los que se activó el tutor socrático y si ya
              fueron superados en una frase distinta
            </p>
          </div>

          {!hydrated || activeMetrics.failedWords.length === 0 ? (
            <div className="px-6 py-10 text-center">
              <p className="text-sm font-bold text-slate-500">
                Todavía no se han registrado fallos. Cuando el alumnado active
                el tutor socrático, aparecerán aquí las palabras y su patrón
                ortográfico.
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
                  {activeMetrics.failedWords.map((item) => (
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
