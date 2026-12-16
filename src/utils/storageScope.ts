export interface ScopedStorageKeys {
  scope: string;
  progress: string;
  dinacharya: string;
  srs: string;
  guideSeen: string;
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export const LEGACY_PROGRESS_KEY = 'sharada_gurukulam_progress_v1';
export const LEGACY_DINACHARYA_KEY = 'sharada_gurukulam_dinacharya_v1';
export const LEGACY_SRS_KEY = 'sharada_gurukulam_srs_v1';
export const LEGACY_GUIDE_SEEN_KEY = 'sharada_gurukulam_guide_seen_v1';

/**
 * Returns deterministic per-account localStorage keys (`guest` vs `uid:<firebaseUid>`)
 * so signed-in accounts never mix state with guest sessions or other users on the same browser.
 */
export function getStorageScope(uid?: string | null): string {
  const cleaned = typeof uid === 'string' ? uid.trim() : '';
  return cleaned ? `uid:${cleaned}` : 'guest';
}

export function getScopedStorageKeys(uid?: string | null): ScopedStorageKeys {
  const scope = getStorageScope(uid);
  return {
    scope,
    progress: `sharada_gurukulam_progress_v2:${scope}`,
    dinacharya: `sharada_gurukulam_dinacharya_v2:${scope}`,
    srs: `sharada_gurukulam_srs_v2:${scope}`,
    guideSeen: `sharada_gurukulam_guide_seen_v2:${scope}`,
  };
}

export function readScopedJson<T>(
  storage: StorageLike | null | undefined,
  key: string,
  fallback: T,
  legacyGuestKey?: string,
): T {
  if (!storage) return fallback;
  try {
    const raw = storage.getItem(key);
    if (raw) {
      return JSON.parse(raw) as T;
    }
    if (legacyGuestKey && key.endsWith(':guest')) {
      const legacyRaw = storage.getItem(legacyGuestKey);
      if (legacyRaw) {
        const parsed = JSON.parse(legacyRaw) as T;
        storage.setItem(key, legacyRaw);
        return parsed;
      }
    }
  } catch {
    // Ignore malformed JSON or storage errors
  }
  return fallback;
}

export function writeScopedJson<T>(
  storage: StorageLike | null | undefined,
  key: string,
  value: T,
): void {
  if (!storage) return;
  try {
    storage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}
