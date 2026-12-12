"use client";

import { useCallback, useSyncExternalStore } from "react";
import {
  getServerProgressSnapshot,
  localProgressRepository,
  subscribeProgressChanges,
} from "@/lib/storage";
import type { StudentProgressStore } from "@/types/pedagogy";

const emptySubscribe = () => () => {};

export function useStudentProgress() {
  const hydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const store = useSyncExternalStore(
    subscribeProgressChanges,
    () => localProgressRepository.load(),
    getServerProgressSnapshot
  );

  const updateStore = useCallback(
    (updater: (prev: StudentProgressStore) => StudentProgressStore) => {
      const current = localProgressRepository.load();
      const next = updater(current);
      localProgressRepository.save(next);
    },
    []
  );

  const resetProgress = useCallback(() => {
    localProgressRepository.reset();
  }, []);

  return {
    store,
    hydrated,
    updateStore,
    resetProgress,
  };
}
