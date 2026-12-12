export type SaberId =
  | "acentuacion-base"
  | "interrogativos-exclamativos"
  | "diptongos-hiatos"
  | "grafias-dudosas"
  | "tilde-diacritica"
  | "uso-h"
  | "puntuacion"
  | "homofonas";

export type ModuleStatus = "active" | "coming_soon";

export type ChallengeType = "choice-gap" | "click-error";

export interface SentenceToken {
  text: string;
  /** Punctuation or character rendered right after the word without space */
  suffix?: string;
  isErrorTarget?: boolean;
  correction?: string;
}

export interface ChoiceGapPrompt {
  type: "choice-gap";
  sentenceBefore: string;
  sentenceAfter: string;
  options: string[];
  correctOption: string;
}

export interface ClickErrorPrompt {
  type: "click-error";
  tokens: SentenceToken[];
  errorWord: string;
  correctWord: string;
}

export type ChallengePrompt = ChoiceGapPrompt | ClickErrorPrompt;

export interface SocraticOption {
  id: string;
  text: string;
  isCorrect: boolean;
  gentleHint: string;
}

export interface SocraticStep {
  id: string;
  question: string;
  options: SocraticOption[];
}

export interface ChallengeItem {
  id: string;
  moduleId: SaberId;
  targetWord: string;
  errorPattern: string;
  prompt: ChallengePrompt;
  deducedRuleSummary: string;
  socraticTree: SocraticStep[];
  /** Alternative sentence shown later in the session if Socratic help was needed */
  reinforcementPrompt: ChallengePrompt;
}

export interface SaberModuleCatalog {
  id: SaberId;
  order: number;
  title: string;
  subtitle: string;
  curriculumRef: string;
  status: ModuleStatus;
  icon:
    | "Compass"
    | "HelpCircle"
    | "Sparkles"
    | "SpellCheck"
    | "Type"
    | "BookOpen"
    | "Quote"
    | "Scale";
  accentColor: "sky" | "emerald" | "violet" | "amber" | "rose" | "indigo";
  description: string;
  badgeName: string;
  totalChallenges: number;
}

export type AttemptOutcome =
  | "direct"
  | "socratic_guided"
  | "reinforcement_direct"
  | "reinforcement_socratic";

export interface AttemptLog {
  id: string;
  timestamp: string;
  moduleId: SaberId;
  challengeId: string;
  targetWord: string;
  errorPattern: string;
  outcome: AttemptOutcome;
  socraticStepsUsed: number;
  initialWrongSelection?: string;
}

export interface ReinforcementItem {
  challengeId: string;
  moduleId: SaberId;
  targetWord: string;
  errorPattern: string;
  queuedAt: string;
}

export interface ModuleProgress {
  masteryPoints: number;
  directHits: number;
  socraticHits: number;
  completedChallengeIds: string[];
  badgeEarned: boolean;
  lastPracticedAt: string | null;
}

export interface StudentProfile {
  id: string;
  displayName: string;
  email?: string;
  classroom?: string;
  grade: "5.º Primaria";
}

/**
 * Cleanly structured for Phase 1 (localStorage) and Phase 2 (Firebase Auth + Firestore)
 */
export interface StudentProgressStore {
  schemaVersion: number;
  studentProfile: StudentProfile;
  moduleProgress: Record<SaberId, ModuleProgress>;
  sessionLogs: AttemptLog[];
  reinforcementQueue: ReinforcementItem[];
  updatedAt?: string;
}

export interface ActiveSessionTask {
  challenge: ChallengeItem;
  isReinforcement: boolean;
}
