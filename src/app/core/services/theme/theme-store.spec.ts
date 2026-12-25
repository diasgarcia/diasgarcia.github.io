import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { LOCAL_STORAGE_TOKEN, WINDOW_TOKEN } from '../../tokens/browser.tokens';
import { ThemeStore } from './theme-store';

function createMemoryStorage(initial: Record<string, string> = {}): Storage {
  const map = new Map(Object.entries(initial));
  return {
    get length() {
      return map.size;
    },
    clear: () => map.clear(),
    getItem: (key: string) => map.get(key) ?? null,
    key: (index: number) => Array.from(map.keys())[index] ?? null,
    removeItem: (key: string) => {
      map.delete(key);
    },
    setItem: (key: string, value: string) => {
      map.set(key, value);
    },
  };
}

describe('ThemeStore', () => {
  it('deve carregar tema salvo e alternar atualizando atributo data-theme', () => {
    const storage = createMemoryStorage({ 'rdg:theme': 'dark' });
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        { provide: LOCAL_STORAGE_TOKEN, useValue: storage },
        { provide: WINDOW_TOKEN, useValue: null },
      ],
    });
    const store = TestBed.inject(ThemeStore);

    store.toggle();

    expect(store.theme()).toBe('light');
    expect(storage.getItem('rdg:theme')).toBe('light');
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
  });

  it('deve usar o tema carvão como padrão quando não houver tema salvo', () => {
    const storage = createMemoryStorage();
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        { provide: LOCAL_STORAGE_TOKEN, useValue: storage },
        { provide: WINDOW_TOKEN, useValue: null },
      ],
    });

    const store = TestBed.inject(ThemeStore);

    expect(store.theme()).toBe('dark');
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
  });
});
