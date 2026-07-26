import { useSyncExternalStore } from 'react';

// A tiny module-level store for the in-progress survey. The camera, contacts and
// location screens write to it, then call router.back(); the survey screen reads it
// via useSurveyDraft(). expo-router's router.back() can't carry params, so a shared
// store is how data flows *back* to the survey.

export type SurveyDraft = {
  photoUri?: string;
  photoTime?: string;
  contactName?: string;
  contactPhone?: string;
  latitude?: string;
  longitude?: string;
  accuracy?: string;
};

let draft: SurveyDraft = {};
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

export function getDraft(): SurveyDraft {
  return draft;
}

export function updateDraft(patch: Partial<SurveyDraft>): void {
  // New object so useSyncExternalStore's snapshot comparison detects the change.
  draft = { ...draft, ...patch };
  emit();
}

export function clearDraftField(...keys: (keyof SurveyDraft)[]): void {
  const next = { ...draft };
  keys.forEach((key) => delete next[key]);
  draft = next;
  emit();
}

export function clearDraft(): void {
  draft = {};
  emit();
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useSurveyDraft(): SurveyDraft {
  return useSyncExternalStore(subscribe, getDraft, getDraft);
}
