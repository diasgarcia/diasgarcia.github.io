import { DOCUMENT } from '@angular/common';
import { Injectable, inject, signal } from '@angular/core';
import { Theme } from '../../models/theme';
import { LOCAL_STORAGE_TOKEN } from '../../tokens/browser.tokens';

const THEME_STORAGE_KEY = 'rdg:theme';
const DEFAULT_THEME: Theme = 'dark';

@Injectable({ providedIn: 'root' })
export class ThemeStore {
  private readonly document = inject(DOCUMENT);
  private readonly storage = inject(LOCAL_STORAGE_TOKEN);

  readonly theme = signal<Theme>(this.resolveInitialTheme());

  constructor() {
    this.applyTheme(this.theme());
  }

  toggle(): void {
    const next: Theme = this.theme() === 'dark' ? 'light' : 'dark';
    this.setTheme(next);
  }

  setTheme(next: Theme): void {
    this.theme.set(next);
    this.applyTheme(next);
    this.persistTheme(next);
  }

  private resolveInitialTheme(): Theme {
    return this.readStoredTheme() ?? DEFAULT_THEME;
  }

  private readStoredTheme(): Theme | null {
    try {
      const value = this.storage?.getItem(THEME_STORAGE_KEY);
      return value === 'dark' || value === 'light' ? value : null;
    } catch {
      return null;
    }
  }

  private persistTheme(value: Theme): void {
    try {
      this.storage?.setItem(THEME_STORAGE_KEY, value);
    } catch {
      return;
    }
  }

  private applyTheme(value: Theme): void {
    this.document.documentElement.setAttribute('data-theme', value);
  }
}
