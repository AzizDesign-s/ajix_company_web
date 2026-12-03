'use client';

import { useSyncExternalStore } from 'react';
import {
  CONSENT_STORAGE_KEY,
  createConsent,
  parseConsent,
  type ConsentChoice,
  type ConsentSelection,
} from '@/lib/consent/consent';

const listeners = new Set<() => void>();
let settingsOpen = false;
// Used for this page only when browser storage is blocked.
let memoryValue: string | null = null;
// Snapshots must be stable, so the parsed choice is kept per stored value.
let cachedRaw: string | null = null;
let cachedChoice: ConsentChoice | null = null;

function emit() {
  for (const listener of listeners) listener();
}

function readRaw(): string | null {
  try {
    return window.localStorage.getItem(CONSENT_STORAGE_KEY) ?? memoryValue;
  } catch {
    return memoryValue;
  }
}

function readChoice(): ConsentChoice | null {
  const raw = readRaw();
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cachedChoice = parseConsent(raw, new Date());
  }
  return cachedChoice;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  // Keeps every open tab in sync.
  const handleStorage = (event: StorageEvent) => {
    if (event.key === CONSENT_STORAGE_KEY || event.key === null) emit();
  };
  window.addEventListener('storage', handleStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', handleStorage);
  };
}

export function saveConsent(selection: ConsentSelection) {
  const raw = JSON.stringify(createConsent(selection, new Date()));
  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, raw);
    memoryValue = null;
  } catch {
    memoryValue = raw;
  }
  settingsOpen = false;
  emit();
}

export function openConsentSettings() {
  settingsOpen = true;
  emit();
}

export function closeConsentSettings() {
  settingsOpen = false;
  emit();
}

const readSettingsOpen = () => settingsOpen;
const serverChoice = () => undefined;
const serverSettingsOpen = () => false;

/**
 * The visitor's choice: undefined while the page loads, null when no valid
 * choice exists. Optional tools (Sprint 41) may run only when their value is
 * true.
 */
export function useConsent(): ConsentChoice | null | undefined {
  return useSyncExternalStore<ConsentChoice | null | undefined>(
    subscribe,
    readChoice,
    serverChoice,
  );
}

export function useConsentSettingsOpen(): boolean {
  return useSyncExternalStore(subscribe, readSettingsOpen, serverSettingsOpen);
}
