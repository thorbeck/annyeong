import { describe, expect, test } from 'vitest';
import { extractInstagramProfile, normalizeInstagramInput } from '../src/providers/instagram';

describe('normalizeInstagramInput', () => {
  test.each([
    ['username', 'username', 'https://www.instagram.com/username/'],
    ['@username', 'username', 'https://www.instagram.com/username/'],
    ['  @username  ', 'username', 'https://www.instagram.com/username/'],
    ['@Demo_User', 'demo_user', 'https://www.instagram.com/demo_user/'],
    ['https://instagram.com/username/', 'username', 'https://www.instagram.com/username/'],
    ['https://www.instagram.com/username/?igsh=tracking', 'username', 'https://www.instagram.com/username/'],
    ['www.instagram.com/username/?utm_source=x', 'username', 'https://www.instagram.com/username/'],
  ])('normalizes %s', (input, username, url) => {
    expect(normalizeInstagramInput(input)).toEqual({
      platform: 'instagram',
      username,
      url,
    });
  });

  test.each([
    'https://example.com/username',
    'https://instagram.com/p/ABC123/',
    'https://instagram.com/reel/ABC123/',
    'https://instagram.com/stories/username/',
    'https://instagram.com/explore/',
    'https://instagram.com/accounts/login/',
    'https://instagram.com/username/photos/',
    'ftp://instagram.com/username',
    'explore',
  ])('rejects %s', (input) => {
    expect(normalizeInstagramInput(input)).toBeNull();
  });
});

describe('extractInstagramProfile', () => {
  test('finds a profile URL in shared text', () => {
    expect(extractInstagramProfile('Follow me: https://www.instagram.com/demo_user/?igsh=abc')).toEqual({
      platform: 'instagram',
      username: 'demo_user',
      url: 'https://www.instagram.com/demo_user/',
    });
  });

  test('rejects shared posts and unrelated text', () => {
    expect(extractInstagramProfile('https://instagram.com/reel/ABC123')).toBeNull();
    expect(extractInstagramProfile('A completely unrelated share')).toBeNull();
  });
});
