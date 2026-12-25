import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { LOCAL_STORAGE_TOKEN } from '../../tokens/browser.tokens';
import { LocaleStore } from './locale-store';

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

describe('LocaleStore', () => {
  it('deve iniciar em en por padrão e alternar para pt-BR', () => {
    const storage = createMemoryStorage();
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        { provide: LOCAL_STORAGE_TOKEN, useValue: storage },
      ],
    });
    const store = TestBed.inject(LocaleStore);

    store.toggle();

    expect(store.locale()).toBe('pt-BR');
    expect(storage.getItem('rdg:lang')).toBe('pt-BR');
    expect(document.documentElement.lang).toBe('pt-BR');
    expect(store.text({ 'pt-BR': 'Olá', en: 'Hello' })).toBe('Olá');
  });
});
