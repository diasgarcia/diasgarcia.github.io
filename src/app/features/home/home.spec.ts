import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { describe, expect, it, vi } from 'vitest';
import { FETCH_TOKEN, LOCAL_STORAGE_TOKEN } from '../../core/tokens/browser.tokens';
import { Home } from './home';

describe('Home', () => {
  it('deve exibir bio com links sutis, projetos, copyright dinâmico e alternar bio completa', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response('[]', { status: 200 }));
    TestBed.configureTestingModule({
      imports: [Home],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        { provide: FETCH_TOKEN, useValue: fetchMock },
        { provide: LOCAL_STORAGE_TOKEN, useValue: null },
      ],
    });

    const fixture = TestBed.createComponent(Home);
    fixture.detectChanges();
    await fixture.whenStable();

    const bioButtons = Array.from(
      fixture.nativeElement.querySelectorAll('.bio-toggle button')
    ) as HTMLButtonElement[];
    bioButtons[1].click();
    fixture.detectChanges();
    const text = fixture.nativeElement.textContent as string;
    const subtleLinks = Array.from(
      fixture.nativeElement.querySelectorAll('a.bio-subtle-link')
    ) as HTMLAnchorElement[];

    expect(text).toContain('diasgarcia.com');
    expect(text).toContain('OpenCode · CWI');
    expect(text).toContain('Logos');
    expect(text).toContain('Rocket');
    expect(text).toContain('Tech Skills Brasil');
    expect(text).toContain('Beremiz');
    expect(text).not.toContain('Partituras MCP');
    expect(text).toContain('Galaxy M51');
    expect(text).toContain(`© ${new Date().getFullYear()} Rafael Dias Garcia`);
    expect(subtleLinks.map((a) => a.textContent?.trim())).toEqual([
      'UNIFIO',
      'CWI Software',
      'CNPq',
      'Tech Skills Brasil',
    ]);
  });

  it('deve preservar a bio completa ao recriar a Home na troca de idioma', () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response('[]', { status: 200 }));
    TestBed.configureTestingModule({
      imports: [Home],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        { provide: FETCH_TOKEN, useValue: fetchMock },
        { provide: LOCAL_STORAGE_TOKEN, useValue: null },
      ],
    });

    const first = TestBed.createComponent(Home);
    first.detectChanges();
    const bioButtons = Array.from(
      first.nativeElement.querySelectorAll('.bio-toggle button')
    ) as HTMLButtonElement[];
    bioButtons[1].click();
    first.detectChanges();
    first.destroy();
    const second = TestBed.createComponent(Home);
    second.detectChanges();
    const longButton = second.nativeElement.querySelectorAll(
      '.bio-toggle button'
    )[1] as HTMLButtonElement;

    expect(longButton.classList.contains('is-active')).toBe(true);
  });
});
