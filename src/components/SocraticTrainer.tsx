"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Compass,
  GraduationCap,
  HelpCircle,
  Lightbulb,
  RefreshCw,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { useStudentProgress } from "@/hooks/useStudentProgress";
import { assetPath } from "@/lib/assets";
import { getModuleCatalogItem } from "@/lib/pedagogy-data";
import {
  applyAttemptResult,
  buildInitialSessionQueue,
  POINTS_DIRECT,
  POINTS_REINFORCEMENT_DIRECT,
  POINTS_REINFORCEMENT_SOCRATIC,
  POINTS_SOCRATIC,
  scheduleReinforcementInQueue,
  shuffleWithSeed,
} from "@/lib/socratic-engine";
import type {
  ActiveSessionTask,
  ChallengePrompt,
  SaberId,
  SaberModuleCatalog,
  SocraticOption,
  StudentProgressStore,
} from "@/types/pedagogy";

type TrainerPhase =
  | "active"
  | "direct_success"
  | "socratic_dialogue"
  | "socratic_resolved"
  | "completed";

interface CompletedSocraticTrailItem {
  stepId: string;
  question: string;
  chosenAnswer: string;
}

interface SessionStats {
  directHits: number;
  socraticSolved: number;
  reinforcementsMastered: number;
  pointsEarned: number;
}

function renderResolvedSentence(prompt: ChallengePrompt) {
  if (prompt.type === "choice-gap") {
    return (
      <p className="text-xl font-bold leading-relaxed text-slate-800 sm:text-2xl">
        {prompt.sentenceBefore}{" "}
        <span className="inline-block rounded-2xl border-2 border-emerald-400 bg-emerald-100 px-3.5 py-0.5 font-extrabold text-emerald-900">
          {prompt.correctOption}
        </span>{" "}
        {prompt.sentenceAfter}
      </p>
    );
  }

  return (
    <p className="text-xl font-bold leading-relaxed text-slate-800 sm:text-2xl">
      {prompt.tokens.map((tok, idx) => (
        <span key={`${tok.text}-${idx}`}>
          {tok.isErrorTarget ? (
            <span className="inline-block rounded-2xl border-2 border-emerald-400 bg-emerald-100 px-3 py-0.5 font-extrabold text-emerald-900">
              {tok.correction ?? prompt.correctWord}
            </span>
          ) : (
            <span>{tok.text}</span>
          )}
          {tok.suffix ?? ""}
          {idx < prompt.tokens.length - 1 ? " " : ""}
        </span>
      ))}
    </p>
  );
}

export function SocraticTrainer({ moduleId }: { moduleId: SaberId }) {
  const catalogItem = getModuleCatalogItem(moduleId);
  const { store, hydrated, updateStore } = useStudentProgress();

  if (!catalogItem || catalogItem.status !== "active") {
    return (
      <main className="flex flex-1 flex-col items-center justify-center bg-gradient-to-b from-[#EAF6FF] to-[#FFFDF7] px-4 py-12 text-center">
        <div className="rounded-[2rem] border-2 border-b-4 border-sky-200 bg-white p-8 shadow-sm">
          <h1 className="font-display text-2xl font-extrabold text-slate-900">
            Módulo no disponible todavía
          </h1>
          <p className="mt-2 font-medium text-slate-600">
            Este saber básico estará disponible en la próxima fase curricular.
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex items-center gap-2 rounded-full border-b-4 border-sky-700 bg-sky-500 px-6 py-3 font-extrabold text-white hover:bg-sky-400"
          >
            <ArrowLeft className="h-4 w-4" />
            Volver al Mapa de Saberes
          </Link>
        </div>
      </main>
    );
  }

  if (!hydrated) {
    return (
      <main className="flex flex-1 items-center justify-center bg-gradient-to-b from-[#EAF6FF] to-[#FFFDF7] px-4 py-16">
        <div className="rounded-3xl border-2 border-amber-200 bg-white px-8 py-6 text-center shadow-xs">
          <p className="text-base font-extrabold text-slate-700">
            Preparando tus retos de {catalogItem.title}...
          </p>
        </div>
      </main>
    );
  }

  return (
    <ActiveTrainerSession
      key={moduleId}
      moduleId={moduleId}
      catalogItem={catalogItem}
      store={store}
      updateStore={updateStore}
    />
  );
}

function ActiveTrainerSession({
  moduleId,
  catalogItem,
  store,
  updateStore,
}: {
  moduleId: SaberId;
  catalogItem: SaberModuleCatalog;
  store: StudentProgressStore;
  updateStore: (
    updater: (prev: StudentProgressStore) => StudentProgressStore
  ) => void;
}) {
  const [sessionSeed, setSessionSeed] = useState<number>(() =>
    Math.floor(Math.random() * 2_147_483_647)
  );
  const [queue, setQueue] = useState<ActiveSessionTask[]>(() =>
    buildInitialSessionQueue(moduleId, store)
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [phase, setPhase] = useState<TrainerPhase>("active");

  const [wrongSelection, setWrongSelection] = useState<string | null>(null);
  const [clickedWordIndex, setClickedWordIndex] = useState<number | null>(null);

  const [socraticStepIndex, setSocraticStepIndex] = useState(0);
  const [socraticTrail, setSocraticTrail] = useState<
    CompletedSocraticTrailItem[]
  >([]);
  const [stepHint, setStepHint] = useState<string | null>(null);
  const [lastPointsEarned, setLastPointsEarned] = useState(0);

  const [sessionStats, setSessionStats] = useState<SessionStats>({
    directHits: 0,
    socraticSolved: 0,
    reinforcementsMastered: 0,
    pointsEarned: 0,
  });

  const startNewRound = () => {
    const freshQueue = buildInitialSessionQueue(moduleId, store);
    setSessionSeed(Math.floor(Math.random() * 2_147_483_647));
    setQueue(freshQueue);
    setCurrentIndex(0);
    setPhase("active");
    setWrongSelection(null);
    setClickedWordIndex(null);
    setSocraticStepIndex(0);
    setSocraticTrail([]);
    setStepHint(null);
    setSessionStats({
      directHits: 0,
      socraticSolved: 0,
      reinforcementsMastered: 0,
      pointsEarned: 0,
    });
  };

  if (phase === "completed" || currentIndex >= queue.length) {
    const modProgress = store.moduleProgress[moduleId];
    const completedTotal = modProgress?.completedChallengeIds.length ?? 0;

    return (
      <main className="flex-1 bg-gradient-to-b from-[#EAF6FF] via-[#FFFDF7] to-[#EAF8F2] px-4 py-8 sm:px-6">
        <div className="mx-auto max-w-3xl">
          <div className="animate-gentle-pop rounded-[2rem] border-2 border-b-4 border-emerald-300 bg-white p-6 shadow-sm sm:p-10">
            <div className="flex flex-col items-center text-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-emerald-100 text-emerald-600 shadow-xs">
                <Award className="h-11 w-11" />
              </div>
              <span className="mt-4 rounded-full bg-emerald-500 px-4 py-1 text-xs font-extrabold uppercase tracking-wide text-white">
                ¡Sesión completada!
              </span>
              <h1 className="font-display mt-3 text-2xl font-extrabold text-slate-900 sm:text-3xl">
                ¡Buen trabajo en {catalogItem.title}!
              </h1>
              <p className="mt-2 max-w-lg text-base font-semibold text-slate-600">
                Cada palabra que razonaste te ayuda a recordar la norma sin
                tener que memorizarla sin sentido.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-2xl border-2 border-emerald-200 bg-emerald-50 p-4 text-center">
                <div className="text-2xl font-extrabold text-emerald-700">
                  {sessionStats.directHits}
                </div>
                <div className="mt-1 text-xs font-extrabold text-emerald-900">
                  Aciertos directos
                </div>
              </div>
              <div className="rounded-2xl border-2 border-amber-200 bg-amber-50 p-4 text-center">
                <div className="text-2xl font-extrabold text-amber-700">
                  {sessionStats.socraticSolved}
                </div>
                <div className="mt-1 text-xs font-extrabold text-amber-900">
                  Con guía socrática
                </div>
              </div>
              <div className="rounded-2xl border-2 border-sky-200 bg-sky-50 p-4 text-center">
                <div className="text-2xl font-extrabold text-sky-700">
                  {sessionStats.reinforcementsMastered}
                </div>
                <div className="mt-1 text-xs font-extrabold text-sky-900">
                  Refuerzos superados
                </div>
              </div>
              <div className="rounded-2xl border-2 border-indigo-200 bg-indigo-50 p-4 text-center">
                <div className="text-2xl font-extrabold text-indigo-700">
                  +{sessionStats.pointsEarned}
                </div>
                <div className="mt-1 text-xs font-extrabold text-indigo-900">
                  Puntos ganados
                </div>
              </div>
            </div>

            {modProgress?.badgeEarned && (
              <div className="mt-6 flex items-center justify-center gap-3 rounded-2xl border-2 border-emerald-300 bg-gradient-to-r from-emerald-50 to-amber-50 p-4 text-emerald-900">
                <Award className="h-7 w-7 shrink-0 text-amber-500" />
                <div className="text-sm font-bold">
                  Medalla de dominio desbloqueada:{" "}
                  <span className="font-extrabold">
                    {catalogItem.badgeName}
                  </span>{" "}
                  ({completedTotal}/{catalogItem.totalChallenges} retos)
                </div>
              </div>
            )}

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <Link
                href="/"
                className="inline-flex items-center justify-center gap-2 rounded-full border-b-4 border-sky-700 bg-sky-500 px-6 py-3.5 text-base font-extrabold text-white shadow-xs transition-all hover:bg-sky-400 active:translate-y-1 active:border-b-0"
              >
                <Compass className="h-5 w-5" />
                <span>Volver al Mapa de Saberes</span>
              </Link>
              <button
                type="button"
                onClick={startNewRound}
                className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border-2 border-b-4 border-amber-300 bg-amber-100 px-6 py-3.5 text-base font-extrabold text-amber-950 transition-all hover:bg-amber-200 active:translate-y-1 active:border-b-2"
              >
                <RotateCcw className="h-5 w-5" />
                <span>Practicar otra ronda</span>
              </button>
              <Link
                href="/docente"
                className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-slate-200 bg-slate-50 px-5 py-3.5 text-sm font-extrabold text-slate-700 transition-colors hover:bg-slate-100"
              >
                <GraduationCap className="h-4 w-4" />
                <span>Ver Panel Docente</span>
              </Link>
            </div>
          </div>
        </div>
      </main>
    );
  }

  const currentTask = queue[currentIndex];
  const { challenge, isReinforcement } = currentTask;
  const activePrompt = isReinforcement
    ? challenge.reinforcementPrompt
    : challenge.prompt;
  const progressPercent = Math.round(((currentIndex + 1) / queue.length) * 100);
  const currentSocraticStep = challenge.socraticTree[socraticStepIndex];
  const promptSeedBase = `${sessionSeed}:${currentIndex}:${challenge.id}:${
    isReinforcement ? "r" : "p"
  }`;
  const displayedChoiceOptions =
    activePrompt.type === "choice-gap"
      ? shuffleWithSeed(activePrompt.options, promptSeedBase)
      : [];
  const displayedSocraticOptions = currentSocraticStep
    ? shuffleWithSeed(
        currentSocraticStep.options,
        `${promptSeedBase}:${currentSocraticStep.id}`
      )
    : [];
  const isPunctuationModule = moduleId === "puntuacion";

  const handleDirectSuccess = () => {
    const earned = isReinforcement
      ? POINTS_REINFORCEMENT_DIRECT
      : POINTS_DIRECT;
    updateStore((prev) =>
      applyAttemptResult(prev, {
        challenge,
        isReinforcement,
        neededSocraticHelp: false,
        socraticStepsUsed: 0,
      })
    );
    setLastPointsEarned(earned);
    setSessionStats((prev) => ({
      directHits: prev.directHits + 1,
      socraticSolved: prev.socraticSolved,
      reinforcementsMastered:
        prev.reinforcementsMastered + (isReinforcement ? 1 : 0),
      pointsEarned: prev.pointsEarned + earned,
    }));
    setPhase("direct_success");
  };

  const triggerSocraticTutor = (
    wrongText: string,
    wordIdx: number | null = null
  ) => {
    setWrongSelection(wrongText);
    setClickedWordIndex(wordIdx);
    setSocraticStepIndex(0);
    setSocraticTrail([]);
    setStepHint(null);
    setPhase("socratic_dialogue");
  };

  const handleChoiceGapClick = (option: string) => {
    if (phase !== "active" || activePrompt.type !== "choice-gap") return;
    if (option === activePrompt.correctOption) {
      handleDirectSuccess();
    } else {
      triggerSocraticTutor(option);
    }
  };

  const handleWordTokenClick = (idx: number) => {
    if (phase !== "active" || activePrompt.type !== "click-error") return;
    const token = activePrompt.tokens[idx];
    if (token.isErrorTarget) {
      handleDirectSuccess();
    } else {
      triggerSocraticTutor(token.text, idx);
    }
  };

  const handleSocraticOptionClick = (option: SocraticOption) => {
    if (!currentSocraticStep) return;
    if (!option.isCorrect) {
      setStepHint(
        option.gentleHint ||
          "Prueba a fijarte de nuevo en la pista de la pregunta."
      );
      return;
    }

    setStepHint(null);
    const nextTrail = [
      ...socraticTrail,
      {
        stepId: currentSocraticStep.id,
        question: currentSocraticStep.question,
        chosenAnswer: option.text,
      },
    ];
    setSocraticTrail(nextTrail);

    if (socraticStepIndex + 1 < challenge.socraticTree.length) {
      setSocraticStepIndex(socraticStepIndex + 1);
      return;
    }

    const earned = isReinforcement
      ? POINTS_REINFORCEMENT_SOCRATIC
      : POINTS_SOCRATIC;

    updateStore((prev) =>
      applyAttemptResult(prev, {
        challenge,
        isReinforcement,
        neededSocraticHelp: true,
        socraticStepsUsed: challenge.socraticTree.length,
        initialWrongSelection: wrongSelection ?? undefined,
      })
    );

    setQueue((prevQueue) =>
      scheduleReinforcementInQueue(prevQueue, currentIndex, challenge)
    );

    setLastPointsEarned(earned);
    setSessionStats((prev) => ({
      directHits: prev.directHits,
      socraticSolved: prev.socraticSolved + 1,
      reinforcementsMastered: prev.reinforcementsMastered,
      pointsEarned: prev.pointsEarned + earned,
    }));
    setPhase("socratic_resolved");
  };

  const handleNextChallenge = () => {
    const nextIdx = currentIndex + 1;
    if (nextIdx >= queue.length) {
      setPhase("completed");
      return;
    }
    setCurrentIndex(nextIdx);
    setPhase("active");
    setWrongSelection(null);
    setClickedWordIndex(null);
    setSocraticStepIndex(0);
    setSocraticTrail([]);
    setStepHint(null);
  };

  return (
    <main className="flex-1 bg-gradient-to-b from-[#EAF6FF] via-[#FFFDF7] to-[#FEF9EC] px-4 py-6 sm:px-6 sm:py-8">
      <div className="mx-auto max-w-3xl">
        {/* Top navigation & session progress */}
        <div className="mb-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full border-2 border-sky-200 bg-white px-4 py-2 text-sm font-extrabold text-sky-900 shadow-2xs transition-colors hover:bg-sky-50"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Mapa de Saberes</span>
            </Link>

            <div className="text-right">
              <span className="inline-block rounded-full bg-amber-100 px-3 py-0.5 text-[11px] font-extrabold uppercase tracking-wide text-amber-800">
                Módulo {catalogItem.order}
              </span>
              <h1 className="font-display mt-0.5 text-lg font-extrabold text-slate-900 sm:text-xl">
                {catalogItem.title}
              </h1>
            </div>
          </div>

          <div className="mt-4 rounded-3xl border-2 border-sky-200/80 bg-white p-4 shadow-xs">
            <div className="mb-2 flex items-center justify-between gap-2 text-xs font-extrabold text-slate-700">
              <span>
                Reto {currentIndex + 1} de {queue.length}
              </span>
              {isReinforcement ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-0.5 text-[11px] font-extrabold text-amber-900">
                  <RefreshCw className="h-3 w-3" />
                  Refuerzo adaptativo · Frase nueva
                </span>
              ) : (
                <span className="text-sky-700">
                  {progressPercent}% de la sesión
                </span>
              )}
            </div>
            <div className="h-3.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-400 via-emerald-400 to-sky-500 transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* Main Challenge Card */}
        <section
          className={`rounded-[2rem] border-2 border-b-4 bg-white p-6 shadow-sm transition-colors sm:p-8 ${
            phase === "socratic_dialogue"
              ? "border-amber-300"
              : phase === "direct_success" || phase === "socratic_resolved"
                ? "border-emerald-300"
                : "border-sky-200"
          }`}
        >
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-100 px-3.5 py-1 text-xs font-extrabold text-sky-900">
              <HelpCircle className="h-3.5 w-3.5 text-sky-600" />
              {activePrompt.type === "choice-gap"
                ? "Elige la respuesta correcta"
                : isPunctuationModule
                  ? "Haz clic sobre la palabra con el signo incorrecto"
                  : "Haz clic sobre la palabra mal escrita"}
            </span>

            {isReinforcement && (
              <span className="inline-flex items-center gap-1 rounded-full border-2 border-amber-200 bg-amber-50 px-3 py-1 text-xs font-extrabold text-amber-900">
                <RefreshCw className="h-3.5 w-3.5 text-amber-600" />
                ¡Demuestra lo que dedujiste!
              </span>
            )}
          </div>

          {/* Active / Socratic Sentence Presentation */}
          {phase === "direct_success" || phase === "socratic_resolved" ? (
            renderResolvedSentence(activePrompt)
          ) : activePrompt.type === "choice-gap" ? (
            <div>
              <p className="text-xl font-bold leading-relaxed text-slate-900 sm:text-2xl">
                {activePrompt.sentenceBefore}{" "}
                <span
                  className={`inline-flex min-w-[116px] items-center justify-center rounded-2xl border-2 border-dashed px-3.5 py-0.5 text-lg font-extrabold ${
                    phase === "socratic_dialogue"
                      ? "border-amber-400 bg-amber-50 text-amber-900"
                      : "border-sky-400 bg-sky-50 text-sky-800"
                  }`}
                >
                  {phase === "socratic_dialogue" && wrongSelection
                    ? `${wrongSelection} ?`
                    : "_____"}
                </span>{" "}
                {activePrompt.sentenceAfter}
              </p>

              {phase === "active" && (
                <div className="mt-7 grid gap-4 sm:grid-cols-2">
                  {displayedChoiceOptions.map((option) => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => handleChoiceGapClick(option)}
                      className="cursor-pointer rounded-full border-2 border-b-4 border-sky-300 bg-sky-50 px-6 py-4 text-xl font-extrabold text-slate-900 shadow-xs transition-all hover:-translate-y-0.5 hover:border-sky-400 hover:bg-sky-100 active:translate-y-1 active:border-b-2"
                    >
                      {option}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div>
              <p className="mb-3 text-sm font-bold text-slate-600">
                {isPunctuationModule
                  ? "Lee la oración con atención y pulsa directamente en la palabra cuyo signo de puntuación necesita corrección:"
                  : "Lee la oración con atención y pulsa directamente en la palabra que necesita corrección:"}
              </p>
              <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-2 rounded-3xl border-2 border-sky-100 bg-[#F4FAFF] p-4 text-xl font-bold leading-relaxed text-slate-900 sm:p-5 sm:text-2xl">
                {activePrompt.tokens.map((tok, idx) => {
                  const isSelectedWrong =
                    phase === "socratic_dialogue" && clickedWordIndex === idx;
                  return (
                    <span
                      key={`${tok.text}-${idx}`}
                      className="inline-flex items-baseline"
                    >
                      <button
                        type="button"
                        disabled={phase !== "active"}
                        onClick={() => handleWordTokenClick(idx)}
                        className={`rounded-xl px-2 py-0.5 font-bold transition-all ${
                          phase === "active"
                            ? "cursor-pointer hover:bg-amber-200/70 hover:text-slate-950 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
                            : isSelectedWrong
                              ? "border-2 border-amber-400 bg-amber-100 text-amber-950"
                              : "cursor-default"
                        }`}
                      >
                        {tok.text}
                      </button>
                      {tok.suffix && <span>{tok.suffix}</span>}
                    </span>
                  );
                })}
              </div>
            </div>
          )}

          {/* Direct Success Feedback */}
          {phase === "direct_success" && (
            <div className="animate-gentle-pop mt-6 rounded-3xl border-2 border-emerald-300 bg-emerald-50 p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 text-emerald-900">
                  <CheckCircle2 className="h-7 w-7 shrink-0 text-emerald-600" />
                  <span className="font-display text-xl font-extrabold">
                    {isReinforcement
                      ? "¡Regla interiorizada!"
                      : "¡Acertaste a la primera!"}
                  </span>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-white px-3.5 py-1 text-xs font-extrabold text-emerald-800 shadow-2xs">
                  <Sparkles className="h-3.5 w-3.5 text-amber-500" />+
                  {lastPointsEarned} pts
                </span>
              </div>

              <p className="mt-3 text-sm font-bold leading-relaxed text-emerald-950 sm:text-base">
                {challenge.deducedRuleSummary}
              </p>

              <div className="mt-5 flex justify-end">
                <button
                  type="button"
                  onClick={handleNextChallenge}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-full border-b-4 border-emerald-700 bg-emerald-500 px-6 py-3 text-base font-extrabold text-white shadow-xs transition-all hover:bg-emerald-400 active:translate-y-1 active:border-b-0"
                >
                  <span>
                    {currentIndex + 1 >= queue.length
                      ? "Ver resumen de la sesión"
                      : "Siguiente reto"}
                  </span>
                  <ArrowRight className="h-5 w-5" />
                </button>
              </div>
            </div>
          )}

          {/* Socratic Dialogue Panel (Warm Sunny Amber/Orange tones - NO aggressive red!) */}
          {phase === "socratic_dialogue" && currentSocraticStep && (
            <div className="animate-gentle-pop mt-6 rounded-3xl border-2 border-amber-300 bg-[#FFF7DF] p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Image
                    src={assetPath("/images/tutor-buho.jpg")}
                    alt="Búho tutor socrático"
                    width={1024}
                    height={1024}
                    className="h-14 w-14 shrink-0 rounded-2xl border-2 border-amber-300 object-cover shadow-2xs"
                  />
                  <div>
                    <h2 className="font-display text-xl font-extrabold text-amber-950">
                      ¡Pensemos juntos!
                    </h2>
                    <p className="text-xs font-extrabold text-amber-800">
                      Paso {socraticStepIndex + 1} de{" "}
                      {challenge.socraticTree.length} · Razonamiento guiado
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  {challenge.socraticTree.map((step, idx) => (
                    <span
                      key={step.id}
                      className={`h-3 w-8 rounded-full transition-colors ${
                        idx < socraticStepIndex
                          ? "bg-emerald-500"
                          : idx === socraticStepIndex
                            ? "bg-amber-500"
                            : "bg-amber-200"
                      }`}
                    />
                  ))}
                </div>
              </div>

              {activePrompt.type === "click-error" &&
                wrongSelection &&
                socraticStepIndex === 0 && (
                  <p className="mt-3 rounded-2xl border border-amber-200 bg-white/90 px-4 py-2.5 text-xs font-bold text-amber-950">
                    {isPunctuationModule
                      ? `«${wrongSelection}» está bien escrito. Vamos a revisar juntos qué signo necesita corrección:`
                      : `La palabra «${wrongSelection}» está bien escrita. Vamos a analizar juntos la palabra que necesita corrección:`}
                  </p>
                )}

              {socraticTrail.length > 0 && (
                <div className="mt-4 space-y-2">
                  {socraticTrail.map((item, idx) => (
                    <div
                      key={item.stepId}
                      className="flex items-start gap-2 rounded-2xl border border-emerald-200 bg-white/90 px-4 py-2.5 text-xs font-bold text-slate-700"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                      <div>
                        <span className="font-extrabold text-emerald-700">
                          Paso {idx + 1}:
                        </span>{" "}
                        {item.chosenAnswer}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-4 rounded-3xl border-2 border-amber-200 bg-white p-5">
                <p className="text-base font-extrabold text-slate-900 sm:text-lg">
                  {currentSocraticStep.question}
                </p>

                {stepHint && (
                  <div className="mt-3 rounded-2xl border-2 border-orange-200 bg-orange-50 px-4 py-2.5 text-sm font-bold text-orange-950">
                    💡 {stepHint}
                  </div>
                )}

                <div className="mt-4 grid gap-3">
                  {displayedSocraticOptions.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleSocraticOptionClick(opt)}
                      className="cursor-pointer rounded-2xl border-2 border-b-4 border-amber-300 bg-amber-50/70 px-5 py-3.5 text-left text-sm font-extrabold text-slate-900 transition-all hover:border-amber-400 hover:bg-amber-100 active:translate-y-0.5 active:border-b-2 sm:text-base"
                    >
                      {opt.text}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Socratic Resolved Celebration */}
          {phase === "socratic_resolved" && (
            <div className="animate-gentle-pop mt-6 rounded-3xl border-2 border-emerald-300 bg-emerald-50 p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 text-emerald-900">
                  <Lightbulb className="h-7 w-7 shrink-0 text-amber-500" />
                  <span className="font-display text-xl font-extrabold">
                    ¡Lo has deducido paso a paso!
                  </span>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-white px-3.5 py-1 text-xs font-extrabold text-emerald-800 shadow-2xs">
                  <Sparkles className="h-3.5 w-3.5 text-amber-500" />+
                  {lastPointsEarned} pts
                </span>
              </div>

              <p className="mt-3 text-sm font-bold leading-relaxed text-emerald-950 sm:text-base">
                {challenge.deducedRuleSummary}
              </p>

              <div className="mt-3 inline-flex items-center gap-2 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-2 text-xs font-extrabold text-amber-950">
                <RefreshCw className="h-3.5 w-3.5 text-amber-700" />
                <span>
                  Guardado en tu cola de refuerzo: volverá más adelante en esta
                  sesión con otra frase distinta.
                </span>
              </div>

              <div className="mt-5 flex justify-end">
                <button
                  type="button"
                  onClick={handleNextChallenge}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-full border-b-4 border-emerald-700 bg-emerald-500 px-6 py-3 text-base font-extrabold text-white shadow-xs transition-all hover:bg-emerald-400 active:translate-y-1 active:border-b-0"
                >
                  <span>
                    {currentIndex + 1 >= queue.length
                      ? "Ver resumen de la sesión"
                      : "Continuar"}
                  </span>
                  <ArrowRight className="h-5 w-5" />
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
