import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { LOCAL_STORAGE_TOKEN } from '../../core/tokens/browser.tokens';
import { PageFooter } from './page-footer';

describe('PageFooter', () => {
  it('deve exibir copyright 2025–2027 e link do código-fonte', () => {
    TestBed.configureTestingModule({
      imports: [PageFooter],
      providers: [
        provideZonelessChangeDetection(),
        { provide: LOCAL_STORAGE_TOKEN, useValue: null },
      ],
    });
    const fixture = TestBed.createComponent(PageFooter);
    fixture.detectChanges();

    const text = fixture.nativeElement.textContent as string;
    const link = fixture.nativeElement.querySelector('a') as HTMLAnchorElement;

    expect(text).toContain('2025–2027 Rafael Dias Garcia');
    expect(link.getAttribute('href')).toBe('https://github.com/diasgarcia/diasgarcia.github.io');
  });
});
