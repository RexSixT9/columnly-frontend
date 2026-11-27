import type { ErrorResponse, User } from '@/types';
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
