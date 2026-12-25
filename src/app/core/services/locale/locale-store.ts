import { DOCUMENT } from '@angular/common';
import { Injectable, computed, inject, signal } from '@angular/core';
import { UI_COPY } from '../../data/i18n';
import { Locale, LocalizedText } from '../../models/locale';
import { LOCAL_STORAGE_TOKEN } from '../../tokens/browser.tokens';

const LOCALE_STORAGE_KEY = 'rdg:lang';

@Injectable({ providedIn: 'root' })
export class LocaleStore {
  private readonly document = inject(DOCUMENT);
  private readonly storage = inject(LOCAL_STORAGE_TOKEN);

  readonly locale = signal<Locale>(this.resolveInitialLocale());
  readonly copy = computed(() => UI_COPY[this.locale()]);

  constructor() {
    this.applyLocale(this.locale());
  }

  setLocale(next: Locale): void {
    if (this.locale() === next) {
      return;
    }
    this.locale.set(next);
    this.applyLocale(next);
    this.persistLocale(next);
  }

  toggle(): void {
    this.setLocale(this.locale() === 'pt-BR' ? 'en' : 'pt-BR');
  }

  text(localized: string | LocalizedText): string {
    return typeof localized === 'string' ? localized : localized[this.locale()];
  }

  private resolveInitialLocale(): Locale {
    try {
      const value = this.storage?.getItem(LOCALE_STORAGE_KEY);
      if (value === 'en' || value === 'pt-BR') {
        return value;
      }
    } catch {
      return 'en';
    }
    return 'en';
  }

  private persistLocale(value: Locale): void {
    try {
      this.storage?.setItem(LOCALE_STORAGE_KEY, value);
    } catch {
      return;
    }
  }

  private applyLocale(value: Locale): void {
    this.document.documentElement.lang = value;
  }
}
