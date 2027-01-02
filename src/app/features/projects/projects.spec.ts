import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { BehaviorSubject, of } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { FETCH_TOKEN, LOCAL_STORAGE_TOKEN } from '../../core/tokens/browser.tokens';
import { ProjectsPage } from './projects';

const emptyFetchMock = () => vi.fn().mockResolvedValue(new Response('[]', { status: 200 }));

describe('ProjectsPage', () => {
  it('deve listar os projetos agrupados em Public, CWI e Homelab inicialmente colapsados', () => {
    TestBed.configureTestingModule({
      imports: [ProjectsPage],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        { provide: FETCH_TOKEN, useValue: emptyFetchMock() },
        { provide: LOCAL_STORAGE_TOKEN, useValue: null },
      ],
    });

    const fixture = TestBed.createComponent(ProjectsPage);
    fixture.detectChanges();
    const text = fixture.nativeElement.textContent as string;
    const titles = fixture.nativeElement.querySelectorAll(
      '.simple-section-title'
    ) as NodeListOf<HTMLElement>;
    const groups = Array.from(titles).map((title) => (title.textContent ?? '').trim());
    const publicList = fixture.nativeElement.querySelector(
      '#projects-list-public'
    ) as HTMLElement;
    const publicDisclosure = publicList.querySelector('.disclosure') as HTMLElement;

    expect(groups).toEqual(['Public', 'CWI', 'Homelab']);
    expect(text).toContain('OpenCode · CWI');
    expect(text).toContain('Rocket — Fullstack, Quality & AppSec · FDE');
    expect(text).toContain('Audile');
    expect(text).toContain('Galaxy M51 Home Server');
    expect(text).toContain('ai-memory');
    expect(text).toContain('cron jobs');
    expect(publicList.querySelectorAll('.collapsible-preview .project-entry').length).toBe(2);
    expect(publicList.classList.contains('is-collapsed')).toBe(true);
    expect(publicDisclosure.classList.contains('is-open')).toBe(false);
    expect(publicList.querySelectorAll('.collapsible-preview .project-app-icon').length).toBe(2);
  });

  it('deve expandir e recolher o grupo de projetos públicos ao clicar no botão', () => {
    TestBed.configureTestingModule({
      imports: [ProjectsPage],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        { provide: FETCH_TOKEN, useValue: emptyFetchMock() },
        { provide: LOCAL_STORAGE_TOKEN, useValue: null },
      ],
    });
    const fixture = TestBed.createComponent(ProjectsPage);
    fixture.detectChanges();
    const publicToggle = fixture.nativeElement.querySelector(
      'button[aria-controls="projects-list-public"]'
    ) as HTMLButtonElement;
    const disclosure = fixture.nativeElement.querySelector(
      '#projects-list-public .disclosure'
    ) as HTMLElement;

    publicToggle.click();
    fixture.detectChanges();
    const openAfterFirstClick = disclosure.classList.contains('is-open');
    publicToggle.click();
    fixture.detectChanges();
    const openAfterSecondClick = disclosure.classList.contains('is-open');

    expect(openAfterFirstClick).toBe(true);
    expect(openAfterSecondClick).toBe(false);
  });

  it('deve expandir automaticamente o grupo correspondente ao receber fragmento de âncora', () => {
    const fragment$ = new BehaviorSubject<string | null>('thoth');
    TestBed.configureTestingModule({
      imports: [ProjectsPage],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        { provide: LOCAL_STORAGE_TOKEN, useValue: null },
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: { data: { locale: 'en' } },
            data: of({ locale: 'en' }),
            fragment: fragment$.asObservable(),
          },
        },
      ],
    });

    const fixture = TestBed.createComponent(ProjectsPage);
    fixture.detectChanges();
    const thothEntry = fixture.nativeElement.querySelector('#thoth') as HTMLElement | null;
    const publicList = fixture.nativeElement.querySelector(
      '#projects-list-public'
    ) as HTMLElement;
    const disclosure = publicList.querySelector('.disclosure') as HTMLElement;

    expect(thothEntry).not.toBeNull();
    expect(publicList.classList.contains('is-collapsed')).toBe(false);
    expect(disclosure.classList.contains('is-open')).toBe(true);
  });
});
