import { getChallengesForModule, SABER_CATALOG } from "@/lib/pedagogy-data";
import type {
  ActiveSessionTask,
  AttemptLog,
  AttemptOutcome,
  ChallengeItem,
  ModuleProgress,
  SaberId,
  StudentProgressStore,
} from "@/types/pedagogy";

export const POINTS_DIRECT = 10;
export const POINTS_SOCRATIC = 6;
export const POINTS_REINFORCEMENT_DIRECT = 12;
export const POINTS_REINFORCEMENT_SOCRATIC = 4;

/**
 * Deterministically shuffles a list using a string seed (FNV-1a + Mulberry32 + Fisher-Yates).
 * Keeps option order stable across re-renders of the same step while varying across sessions.
 */
export function shuffleWithSeed<T>(items: readonly T[], seed: string): T[] {
  const result = [...items];
  if (result.length <= 1) return result;

  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  let state = hash >>> 0;
  const nextRandom = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(nextRandom() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
}

export function createInitialModuleProgress(): Record<SaberId, ModuleProgress> {
  return {
    "acentuacion-base": {
      masteryPoints: 0,
      directHits: 0,
      socraticHits: 0,
      completedChallengeIds: [],
      badgeEarned: false,
      lastPracticedAt: null,
    },
    "interrogativos-exclamativos": {
      masteryPoints: 0,
      directHits: 0,
      socraticHits: 0,
      completedChallengeIds: [],
      badgeEarned: false,
      lastPracticedAt: null,
    },
    "diptongos-hiatos": {
      masteryPoints: 0,
      directHits: 0,
      socraticHits: 0,
      completedChallengeIds: [],
      badgeEarned: false,
      lastPracticedAt: null,
    },
    "grafias-dudosas": {
      masteryPoints: 0,
      directHits: 0,
      socraticHits: 0,
      completedChallengeIds: [],
      badgeEarned: false,
      lastPracticedAt: null,
    },
    "tilde-diacritica": {
      masteryPoints: 0,
      directHits: 0,
      socraticHits: 0,
      completedChallengeIds: [],
      badgeEarned: false,
      lastPracticedAt: null,
    },
    "uso-h": {
      masteryPoints: 0,
      directHits: 0,
      socraticHits: 0,
      completedChallengeIds: [],
      badgeEarned: false,
      lastPracticedAt: null,
    },
    puntuacion: {
      masteryPoints: 0,
      directHits: 0,
      socraticHits: 0,
      completedChallengeIds: [],
      badgeEarned: false,
      lastPracticedAt: null,
    },
    homofonas: {
      masteryPoints: 0,
      directHits: 0,
      socraticHits: 0,
      completedChallengeIds: [],
      badgeEarned: false,
      lastPracticedAt: null,
    },
  };
}

export function createInitialStore(): StudentProgressStore {
  return {
    schemaVersion: 1,
    studentProfile: {
      id: "alumno-local-5p",
      displayName: "Alumno/a de 5.º",
      grade: "5.º Primaria",
    },
    moduleProgress: createInitialModuleProgress(),
    sessionLogs: [],
    reinforcementQueue: [],
  };
}

/**
 * Builds an ordered list of challenges for a practice session.
 * Pending reinforcement items from prior sessions are interleaved early
 * using their alternative sentence (`reinforcementPrompt`).
 */
export function buildInitialSessionQueue(
  moduleId: SaberId,
  store: StudentProgressStore
): ActiveSessionTask[] {
  const allChallenges = getChallengesForModule(moduleId);
  if (allChallenges.length === 0) return [];

  const pendingReinforcementIds = new Set(
    store.reinforcementQueue
      .filter((item) => item.moduleId === moduleId)
      .map((item) => item.challengeId)
  );

  // Order uncompleted challenges first, then completed ones if replaying
  const currentProgress = store.moduleProgress[moduleId];
  const completedSet = new Set(currentProgress?.completedChallengeIds ?? []);

  const uncompleted = allChallenges.filter((c) => !completedSet.has(c.id));
  const completed = allChallenges.filter((c) => completedSet.has(c.id));
  const orderedBase: ChallengeItem[] =
    uncompleted.length > 0 ? [...uncompleted, ...completed] : [...allChallenges];

  // Keep full scaffolded progression when module has <= 12 challenges
  const sessionLimit = allChallenges.length <= 12 ? allChallenges.length : 8;
  const sessionBase = orderedBase.slice(0, sessionLimit);

  const tasks: ActiveSessionTask[] = sessionBase.map((challenge) => ({
    challenge,
    isReinforcement: false,
  }));

  // If there were leftover reinforcement items from a previous session that aren't
  // already scheduled as base challenges, weave them in around position 2-4
  const extraReinforcements = allChallenges.filter(
    (c) =>
      pendingReinforcementIds.has(c.id) &&
      !sessionBase.some((b) => b.id === c.id)
  );

  extraReinforcements.forEach((challenge, idx) => {
    const insertAt = Math.min(2 + idx * 2, tasks.length);
    tasks.splice(insertAt, 0, {
      challenge,
      isReinforcement: true,
    });
  });

  return tasks;
}

/**
 * Schedules a missed item later in the active session with a distinct sentence
 * so the student can verify they internalized the deduced rule.
 */
export function scheduleReinforcementInQueue(
  queue: ActiveSessionTask[],
  currentIndex: number,
  challenge: ChallengeItem
): ActiveSessionTask[] {
  // Avoid duplicating if the same challenge is already queued as reinforcement ahead
  const alreadyQueuedAhead = queue
    .slice(currentIndex + 1)
    .some(
      (task) => task.challenge.id === challenge.id && task.isReinforcement
    );
  if (alreadyQueuedAhead) {
    return queue;
  }

  const nextQueue = [...queue];
  // Place 2-3 challenges ahead (or at the end if near the end of the session)
  const insertIndex = Math.min(currentIndex + 3, nextQueue.length);
  nextQueue.splice(insertIndex, 0, {
    challenge,
    isReinforcement: true,
  });
  return nextQueue;
}

export function applyAttemptResult(
  store: StudentProgressStore,
  params: {
    challenge: ChallengeItem;
    isReinforcement: boolean;
    neededSocraticHelp: boolean;
    socraticStepsUsed: number;
    initialWrongSelection?: string;
  }
): StudentProgressStore {
  const {
    challenge,
    isReinforcement,
    neededSocraticHelp,
    socraticStepsUsed,
    initialWrongSelection,
  } = params;

  const now = new Date().toISOString();
  const outcome: AttemptOutcome = isReinforcement
    ? neededSocraticHelp
      ? "reinforcement_socratic"
      : "reinforcement_direct"
    : neededSocraticHelp
      ? "socratic_guided"
      : "direct";

  const pointsEarned =
    outcome === "direct"
      ? POINTS_DIRECT
      : outcome === "socratic_guided"
        ? POINTS_SOCRATIC
        : outcome === "reinforcement_direct"
          ? POINTS_REINFORCEMENT_DIRECT
          : POINTS_REINFORCEMENT_SOCRATIC;

  const prevModule = store.moduleProgress[challenge.moduleId];
  const catalogItem = SABER_CATALOG.find((m) => m.id === challenge.moduleId);
  const totalInModule = catalogItem?.totalChallenges ?? 10;

  const nextCompleted = prevModule.completedChallengeIds.includes(challenge.id)
    ? prevModule.completedChallengeIds
    : [...prevModule.completedChallengeIds, challenge.id];

  const nextDirectHits =
    prevModule.directHits + (neededSocraticHelp ? 0 : 1);
  const nextSocraticHits =
    prevModule.socraticHits + (neededSocraticHelp ? 1 : 0);
  const nextMasteryPoints = Math.min(
    totalInModule * POINTS_DIRECT,
    prevModule.masteryPoints + pointsEarned
  );

  // Badge earned once student completes at least 8 challenges in the module
  const badgeEarned =
    prevModule.badgeEarned || nextCompleted.length >= Math.min(8, totalInModule);

  const newLog: AttemptLog = {
    id: `${challenge.id}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: now,
    moduleId: challenge.moduleId,
    challengeId: challenge.id,
    targetWord: challenge.targetWord,
    errorPattern: challenge.errorPattern,
    outcome,
    socraticStepsUsed,
    initialWrongSelection,
  };

  let nextQueue = [...store.reinforcementQueue];
  if (neededSocraticHelp) {
    const exists = nextQueue.some((item) => item.challengeId === challenge.id);
    if (!exists) {
      nextQueue.push({
        challengeId: challenge.id,
        moduleId: challenge.moduleId,
        targetWord: challenge.targetWord,
        errorPattern: challenge.errorPattern,
        queuedAt: now,
      });
    }
  } else if (isReinforcement) {
    // Student solved the reinforcement variant directly -> internalized!
    nextQueue = nextQueue.filter((item) => item.challengeId !== challenge.id);
  }

  return {
    ...store,
    moduleProgress: {
      ...store.moduleProgress,
      [challenge.moduleId]: {
        masteryPoints: nextMasteryPoints,
        directHits: nextDirectHits,
        socraticHits: nextSocraticHits,
        completedChallengeIds: nextCompleted,
        badgeEarned,
        lastPracticedAt: now,
      },
    },
    sessionLogs: [newLog, ...store.sessionLogs].slice(0, 200),
    reinforcementQueue: nextQueue,
  };
}

export interface ModuleTeacherRow {
  moduleId: SaberId;
  title: string;
  directHits: number;
  socraticHits: number;
  totalAttempts: number;
  directRatePercent: number;
  pendingReinforcements: number;
  needsReinforcement: boolean;
  topFailedWords: string[];
}

export interface FailedWordSummary {
  word: string;
  moduleId: SaberId;
  moduleTitle: string;
  errorPattern: string;
  failCount: number;
  reinforcedSuccessCount: number;
  pendingReinforcement: boolean;
}

export interface TeacherDashboardMetrics {
  totalDirectHits: number;
  totalSocraticHits: number;
  totalAttempts: number;
  overallDirectRate: number;
  pendingReinforcementCount: number;
  moduleRows: ModuleTeacherRow[];
  failedWords: FailedWordSummary[];
}

export function computeTeacherMetrics(
  store: StudentProgressStore
): TeacherDashboardMetrics {
  const activeModules = SABER_CATALOG.filter((m) => m.status === "active");

  let totalDirectHits = 0;
  let totalSocraticHits = 0;

  const wordMap = new Map<string, FailedWordSummary>();

  for (const log of store.sessionLogs) {
    const modTitle =
      SABER_CATALOG.find((m) => m.id === log.moduleId)?.title ?? log.moduleId;
    const isFail =
      log.outcome === "socratic_guided" ||
      log.outcome === "reinforcement_socratic";
    const isReinforcedDirect = log.outcome === "reinforcement_direct";

    if (isFail || isReinforcedDirect) {
      const key = `${log.moduleId}:${log.targetWord}`;
      const existing = wordMap.get(key) ?? {
        word: log.targetWord,
        moduleId: log.moduleId,
        moduleTitle: modTitle,
        errorPattern: log.errorPattern,
        failCount: 0,
        reinforcedSuccessCount: 0,
        pendingReinforcement: store.reinforcementQueue.some(
          (r) => r.challengeId === log.challengeId
        ),
      };
      if (isFail) existing.failCount += 1;
      if (isReinforcedDirect) existing.reinforcedSuccessCount += 1;
      existing.pendingReinforcement = store.reinforcementQueue.some(
        (r) => r.challengeId === log.challengeId
      );
      wordMap.set(key, existing);
    }
  }

  const failedWords = Array.from(wordMap.values())
    .filter((w) => w.failCount > 0)
    .sort((a, b) => b.failCount - a.failCount);

  const moduleRows: ModuleTeacherRow[] = activeModules.map((mod) => {
    const prog = store.moduleProgress[mod.id];
    const directHits = prog?.directHits ?? 0;
    const socraticHits = prog?.socraticHits ?? 0;
    const totalAttempts = directHits + socraticHits;
    const directRatePercent =
      totalAttempts > 0 ? Math.round((directHits / totalAttempts) * 100) : 0;
    const pendingReinforcements = store.reinforcementQueue.filter(
      (r) => r.moduleId === mod.id
    ).length;

    totalDirectHits += directHits;
    totalSocraticHits += socraticHits;

    const topFailedWords = failedWords
      .filter((w) => w.moduleId === mod.id)
      .slice(0, 3)
      .map((w) => `${w.word} (${w.failCount})`);

    return {
      moduleId: mod.id,
      title: mod.title,
      directHits,
      socraticHits,
      totalAttempts,
      directRatePercent,
      pendingReinforcements,
      needsReinforcement:
        pendingReinforcements > 0 ||
        (totalAttempts > 0 && directRatePercent < 75),
      topFailedWords,
    };
  });

  const totalAttempts = totalDirectHits + totalSocraticHits;
  const overallDirectRate =
    totalAttempts > 0 ? Math.round((totalDirectHits / totalAttempts) * 100) : 0;

  return {
    totalDirectHits,
    totalSocraticHits,
    totalAttempts,
    overallDirectRate,
    pendingReinforcementCount: store.reinforcementQueue.length,
    moduleRows,
    failedWords,
  };
}

