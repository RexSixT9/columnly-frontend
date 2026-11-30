import { useSyncExternalStore } from 'react';

import type { User } from '@/types';

export type UserResponse = Pick<User, '_id' | 'username' | 'email' | 'role'>;

const USER_STORAGE_KEY = 'user';

const readStoredUser = (): UserResponse | undefined => {
  if (typeof localStorage === 'undefined') return undefined;

  const userJson = localStorage.getItem(USER_STORAGE_KEY);
  if (!userJson || userJson === 'undefined' || userJson === 'null') {
    return undefined;
  }

  try {
    return JSON.parse(userJson) as UserResponse;
  } catch {
    localStorage.removeItem(USER_STORAGE_KEY);
    return undefined;
  }
};

let currentUser = readStoredUser();
const listeners = new Set<() => void>();

const emitChange = () => {
  for (const listener of listeners) listener();
};

/** Update the persisted user and every mounted consumer in one step. */
export const setStoredUser = (user: UserResponse | undefined): void => {
  if (user === undefined) {
    localStorage.removeItem(USER_STORAGE_KEY);
  } else {
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
  }

  currentUser = user;
  emitChange();
};

export const clearStoredUser = (): void => setStoredUser(undefined);

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

const getSnapshot = () => currentUser;

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key !== USER_STORAGE_KEY) return;
    currentUser = readStoredUser();
    emitChange();
  });
}

export const useUser = () =>
  useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
