import { describe, expect, test } from 'vitest';
import { normalizeInstagramInput } from '../src/providers/instagram';
import { isProfileRecord, loadProfile, removeProfile, saveProfile, PROFILE_STORAGE_KEY } from '../src/storage';

class MemoryStorage implements Storage {
  private values = new Map<string, string>();

  get length(): number {
    return this.values.size;
  }

  clear(): void {
    this.values.clear();
  }

  getItem(key: string): string | null {
    return this.values.get(key) ?? null;
  }

  key(index: number): string | null {
    return Array.from(this.values.keys())[index] ?? null;
  }

  removeItem(key: string): void {
    this.values.delete(key);
  }

  setItem(key: string, value: string): void {
    this.values.set(key, value);
  }
}

describe('profile persistence', () => {
  test('saves and loads a versioned Instagram profile', () => {
    const storage = new MemoryStorage();
    const profile = normalizeInstagramInput('@demo_user');
    expect(profile).not.toBeNull();
    if (!profile) return;

    expect(saveProfile(storage, profile)).toBe(true);
    expect(loadProfile(storage)).toEqual({ profile, issue: null });
    expect(storage.getItem(PROFILE_STORAGE_KEY)).toContain('"version":1');
  });

  test('handles missing, malformed and unavailable storage', () => {
    expect(loadProfile(new MemoryStorage())).toEqual({ profile: null, issue: null });

    const malformed = new MemoryStorage();
    malformed.setItem(PROFILE_STORAGE_KEY, '{broken');
    expect(loadProfile(malformed)).toEqual({ profile: null, issue: 'malformed' });

    const throwing: Storage = {
      get length() { return 0; },
      clear() {},
      getItem() { throw new Error('blocked'); },
      key() { return null; },
      removeItem() {},
      setItem() { throw new Error('blocked'); },
    };
    expect(loadProfile(throwing)).toEqual({ profile: null, issue: 'unavailable' });
  });

  test('removes a saved profile', () => {
    const storage = new MemoryStorage();
    const profile = normalizeInstagramInput('demo_user');
    if (!profile) throw new Error('Test profile should normalize.');

    expect(saveProfile(storage, profile)).toBe(true);
    expect(removeProfile(storage)).toBe(true);
    expect(loadProfile(storage)).toEqual({ profile: null, issue: null });
  });

  test('rejects invalid persisted records', () => {
    expect(isProfileRecord({ version: 1, profile: { platform: 'instagram', username: 'demo', url: 'https://example.com/demo' } })).toBe(false);
    expect(isProfileRecord({ version: 2, profile: null })).toBe(false);
  });
});
