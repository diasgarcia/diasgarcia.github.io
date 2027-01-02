import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { LocaleStore } from '../../core/services/locale/locale-store';
import { LOCAL_STORAGE_TOKEN } from '../../core/tokens/browser.tokens';
import { PageFooter, getCopyrightYear } from './page-footer';

describe('PageFooter', () => {
  it('deve exibir copyright com o ano atual, RSS no idioma ativo e link do código-fonte', () => {
    TestBed.configureTestingModule({
      imports: [PageFooter],
      providers: [
        provideZonelessChangeDetection(),
        { provide: LOCAL_STORAGE_TOKEN, useValue: null },
      ],
    });
    const localeStore = TestBed.inject(LocaleStore);
    const fixture = TestBed.createComponent(PageFooter);
    fixture.detectChanges();

    const text = fixture.nativeElement.textContent as string;
    const rssLink = fixture.nativeElement.querySelector(
      '[data-testid="page-footer-rss"]'
    ) as HTMLAnchorElement;
    const sourceLink = fixture.nativeElement.querySelector(
      '[data-testid="page-footer-source"]'
    ) as HTMLAnchorElement;

    const expectedYear = getCopyrightYear();
    expect(text).toContain(`© ${expectedYear} Rafael Dias Garcia`);
    expect(getCopyrightYear(2028)).toBe('2028');
    expect(rssLink.getAttribute('href')).toBe('/rss.xml');
    expect(sourceLink.getAttribute('href')).toBe('https://github.com/diasgarcia/diasgarcia.github.io');

    localeStore.setLocale('pt-BR');
    fixture.detectChanges();
    expect(rssLink.getAttribute('href')).toBe('/pt/rss.xml');
  });
});
