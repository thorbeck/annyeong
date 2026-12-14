import { normalizeInstagramInput, type InstagramProfile } from './providers/instagram';

export const PROFILE_STORAGE_KEY = 'annyeong.profile.v1';

export interface ProfileRecord {
  version: 1;
  profile: InstagramProfile;
}

export type StorageResult =
  | { profile: InstagramProfile | null; issue: null }
  | { profile: null; issue: 'unavailable' | 'malformed' };

export function isProfileRecord(value: unknown): value is ProfileRecord {
  if (!value || typeof value !== 'object') return false;

  const record = value as Partial<ProfileRecord>;
  if (record.version !== 1 || !record.profile || typeof record.profile !== 'object') return false;
  if (record.profile.platform !== 'instagram') return false;
  if (typeof record.profile.username !== 'string' || typeof record.profile.url !== 'string') return false;

  const normalized = normalizeInstagramInput(record.profile.url);
  return normalized?.username === record.profile.username && normalized.url === record.profile.url;
}

export function loadProfile(storage: Storage): StorageResult {
  let raw: string | null;
  try {
    raw = storage.getItem(PROFILE_STORAGE_KEY);
  } catch {
    return { profile: null, issue: 'unavailable' };
  }

  if (!raw) return { profile: null, issue: null };

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!isProfileRecord(parsed)) return { profile: null, issue: 'malformed' };
    return { profile: parsed.profile, issue: null };
  } catch {
    return { profile: null, issue: 'malformed' };
  }
}

export function saveProfile(storage: Storage, profile: InstagramProfile): boolean {
  const normalized = normalizeInstagramInput(profile.url);
  if (!normalized || normalized.username !== profile.username) return false;

  const record: ProfileRecord = { version: 1, profile: normalized };
  try {
    storage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(record));
    return true;
  } catch {
    return false;
  }
}

export function removeProfile(storage: Storage): boolean {
  try {
    storage.removeItem(PROFILE_STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}
