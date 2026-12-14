export interface InstagramProfile {
  platform: 'instagram';
  username: string;
  url: string;
}

const RESERVED_PATHS = new Set([
  'about',
  'accounts',
  'api',
  'challenge',
  'developer',
  'direct',
  'emails',
  'explore',
  'help',
  'legal',
  'nametag',
  'oauth',
  'p',
  'reel',
  'reels',
  'stories',
  'tv',
  'web',
]);

export function normalizeInstagramInput(input: string): InstagramProfile | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  if (!trimmed.includes('/') && !trimmed.includes('.')) {
    return normalizeUsername(trimmed);
  }

  let candidate = trimmed;
  if (/^(?:www\.)?instagram\.com(?:\/|$)/i.test(candidate)) {
    candidate = `https://${candidate}`;
  }

  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    return null;
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
  if (parsed.username || parsed.password || parsed.port) return null;

  const hostname = parsed.hostname.toLowerCase();
  if (hostname !== 'instagram.com' && hostname !== 'www.instagram.com') return null;

  let segments: string[];
  try {
    segments = parsed.pathname.split('/').filter((segment) => segment.length > 0).map((segment) => decodeURIComponent(segment));
  } catch {
    return null;
  }

  if (segments.length !== 1) return null;
  return normalizeUsername(segments[0]);
}

export function normalizeUsername(input: string): InstagramProfile | null {
  let username = input.trim();
  if (username.startsWith('@')) username = username.slice(1);

  if (!username || username.length > 30) return null;
  if (!/^[A-Za-z0-9._]+$/.test(username)) return null;
  if (username.startsWith('.') || username.endsWith('.')) return null;
  if (RESERVED_PATHS.has(username.toLowerCase())) return null;

  username = username.toLowerCase();

  return {
    platform: 'instagram',
    username,
    url: `https://www.instagram.com/${username}/`,
  };
}

export function extractInstagramProfile(input: string): InstagramProfile | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  const direct = normalizeInstagramInput(trimmed);
  if (direct) return direct;

  const matches = trimmed.match(/(?:https?:\/\/)?(?:www\.)?instagram\.com\/[^\s<>"']+/gi);
  if (!matches) return null;

  for (const match of matches) {
    const cleaned = match.replace(/[),.;!?]+$/, '');
    const profile = normalizeInstagramInput(cleaned);
    if (profile) return profile;
  }

  return null;
}
