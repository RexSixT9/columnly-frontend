import type { ErrorResponse, User } from '@/types';
import { getAccessToken } from '@/lib/tokenStore';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const getUsername = (user?: User | null): string => {
  if (!user) return 'Unknown';

  const { firstName, lastName, username } = user;

  return firstName || lastName ? [firstName, lastName].join(' ') : username;
};

const HTML_ENTITIES: Record<string, string> = {
  '&nbsp;': ' ',
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&apos;': "'",
  '&#39;': "'",
  '&#x27;': "'",
};

/** Convert editor HTML to readable text without creating an editor instance. */
export const htmlToText = (html: string): string =>
  html
    .replace(/<[^>]*>/g, ' ')
    .replace(
      /&(?:nbsp|amp|lt|gt|quot|apos|#39|#x27);/gi,
      (entity) => HTML_ENTITIES[entity.toLowerCase()] ?? entity,
    )
    .replace(/&#(\d+);/g, (_, code: string) =>
      String.fromCharCode(Number(code)),
    )
    .replace(/\s+/g, ' ')
    .trim();

export const getReadingTime = (text: string): number => {
  const wordsPerMinute = 150;
  const wordCount = text.split(' ').filter(Boolean).length;

  return Math.max(1, Math.ceil(wordCount / wordsPerMinute));
};

export const getErrorMessage = (err: unknown, fallback: string): string => {
  if (err && typeof err === 'object' && 'message' in err) {
    const message = (err as ErrorResponse).message;
    if (message) return message;
  }

  return fallback;
};

/** Authorization headers for authenticated API calls made from event handlers. */
export const getAuthHeaders = (): Record<string, string> => {
  const token = getAccessToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
};

type LikeStorageUser = Pick<User, 'email'>;

const getLikedBlogsKey = (user: LikeStorageUser): string =>
  `columnly:likedBlogs:${user.email}`;

/** Read the locally cached blog likes for the signed-in user. */
export const getLikedBlogIds = (user: LikeStorageUser): string[] => {
  if (typeof window === 'undefined') return [];

  try {
    const stored = localStorage.getItem(getLikedBlogsKey(user));
    const parsed: unknown = stored ? JSON.parse(stored) : [];
    return Array.isArray(parsed)
      ? parsed.filter((id): id is string => typeof id === 'string')
      : [];
  } catch {
    return [];
  }
};

export const isBlogLiked = (user: LikeStorageUser, blogId: string): boolean =>
  getLikedBlogIds(user).includes(blogId);

/** Cache a like so the button state survives reloads and route changes. */
export const setBlogLiked = (
  user: LikeStorageUser,
  blogId: string,
  liked: boolean,
): void => {
  if (typeof window === 'undefined') return;

  const likedIds = new Set(getLikedBlogIds(user));
  if (liked) likedIds.add(blogId);
  else likedIds.delete(blogId);

  try {
    localStorage.setItem(getLikedBlogsKey(user), JSON.stringify([...likedIds]));
  } catch {
    // Storage may be unavailable in private browsing; the current session
    // still keeps the correct in-memory state.
  }
};

/** Extract a backend error code from an Axios-style error. */
export const getApiErrorCode = (error: unknown): string | undefined => {
  if (!error || typeof error !== 'object') return undefined;

  const candidate = error as {
    code?: unknown;
    response?: { data?: { code?: unknown } };
  };
  const responseCode = candidate.response?.data?.code;

  if (typeof responseCode === 'string') return responseCode;
  return typeof candidate.code === 'string' ? candidate.code : undefined;
};
