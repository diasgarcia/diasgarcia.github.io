import { InjectionToken } from '@angular/core';

export type FetchLike = typeof fetch;

export const WINDOW_TOKEN = new InjectionToken<Window | null>('WINDOW_TOKEN', {
  providedIn: 'root',
  factory: () => (typeof window === 'undefined' ? null : window),
});

export const LOCAL_STORAGE_TOKEN = new InjectionToken<Storage | null>('LOCAL_STORAGE_TOKEN', {
  providedIn: 'root',
  factory: () => {
    try {
      return typeof localStorage === 'undefined' ? null : localStorage;
    } catch {
      return null;
    }
  },
});

export const FETCH_TOKEN = new InjectionToken<FetchLike>('FETCH_TOKEN', {
  providedIn: 'root',
  factory: () => fetch.bind(globalThis),
});
