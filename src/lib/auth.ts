import type { FieldPath, FieldValues, UseFormSetError } from 'react-hook-form';

import type { ErrorResponse, ValidationError } from '@/types';

export const isValidationError = (
  error: ErrorResponse | ValidationError,
): error is ValidationError =>
  error.code === 'ValidationError' &&
  typeof error === 'object' &&
  'errors' in error &&
  typeof error.errors === 'object' &&
  error.errors !== null;

/**
 * Keep post-login navigation on this app. A path is only safe when it stays on
 * the current origin, so protocol-relative and absolute URLs fall back to `/`.
 */
export const getSafeRedirect = (value: string | null | undefined): string => {
  if (
    !value ||
    !value.startsWith('/') ||
    value.startsWith('//') ||
    value.startsWith('/\\')
  ) {
    return '/';
  }

  try {
    const url = new URL(value, window.location.origin);
    if (url.origin !== window.location.origin) return '/';

    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return '/';
  }
};

/** Map the API's Zod field errors onto react-hook-form fields. */
export const applyAuthValidationErrors = <T extends FieldValues>({
  error,
  fields,
  setError,
  onFormError,
}: {
  error: ValidationError;
  fields: readonly FieldPath<T>[];
  setError: UseFormSetError<T>;
  onFormError?: (message: string) => void;
}): void => {
  let focused = false;

  for (const field of fields) {
    const message = error.errors[field]?.[0];
    if (!message) continue;

    setError(
      field,
      { type: 'server', message },
      { shouldFocus: !focused },
    );
    focused = true;
  }

  const formMessage = error.errors._errors?.[0];
  if (formMessage) onFormError?.(formMessage);
};
