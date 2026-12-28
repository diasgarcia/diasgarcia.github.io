import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { describe, expect, it } from 'vitest';
import { LOCAL_STORAGE_TOKEN } from '../../core/tokens/browser.tokens';
import { BackgroundPage } from './background';

describe('BackgroundPage', () => {
  it('deve iniciar com experiência e certificados colapsados e exibir formação acadêmica', () => {
    TestBed.configureTestingModule({
      imports: [BackgroundPage],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        { provide: LOCAL_STORAGE_TOKEN, useValue: null },
      ],
    });

    const fixture = TestBed.createComponent(BackgroundPage);
    fixture.detectChanges();
    const text = fixture.nativeElement.textContent as string;
    const expList = fixture.nativeElement.querySelector(
      '#background-list-experience'
    ) as HTMLElement;
    const certList = fixture.nativeElement.querySelector(
      '#background-list-certificates'
    ) as HTMLElement;

    expect(text).toContain('CWI Software');
    expect(text).toContain('UNIFIO');
    expect(text).toContain('Conservatório de Tatuí');
    expect(text).toContain('CS50: Introduction to Computer Science');
    expect(expList.querySelectorAll('.collapsible-preview .timeline-entry').length).toBe(2);
    expect(expList.classList.contains('is-collapsed')).toBe(true);
    expect(expList.querySelector('.disclosure')?.classList.contains('is-open')).toBe(false);
    expect(certList.querySelectorAll('.collapsible-preview .cert-row').length).toBe(3);
    expect(certList.classList.contains('is-collapsed')).toBe(true);
    expect(certList.querySelector('.disclosure')?.classList.contains('is-open')).toBe(false);
  });

  it('deve expandir e recolher experiência e certificados ao clicar nos botões de alternância', () => {
    TestBed.configureTestingModule({
      imports: [BackgroundPage],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        { provide: LOCAL_STORAGE_TOKEN, useValue: null },
      ],
    });
    const fixture = TestBed.createComponent(BackgroundPage);
    fixture.detectChanges();
    const expToggle = fixture.nativeElement.querySelector(
      'button[aria-controls="background-list-experience"]'
    ) as HTMLButtonElement;
    const certToggle = fixture.nativeElement.querySelector(
      'button[aria-controls="background-list-certificates"]'
    ) as HTMLButtonElement;
    const expDisclosure = fixture.nativeElement.querySelector(
      '#background-list-experience .disclosure'
    ) as HTMLElement;
    const certDisclosure = fixture.nativeElement.querySelector(
      '#background-list-certificates .disclosure'
    ) as HTMLElement;

    expToggle.click();
    certToggle.click();
    fixture.detectChanges();
    const bothOpen =
      expDisclosure.classList.contains('is-open') && certDisclosure.classList.contains('is-open');
    expToggle.click();
    certToggle.click();
    fixture.detectChanges();
    const bothClosed =
      !expDisclosure.classList.contains('is-open') && !certDisclosure.classList.contains('is-open');

    expect(bothOpen).toBe(true);
    expect(bothClosed).toBe(true);
  });

  it('deve emitir JSON-LD ProfilePage com mainEntity Person válido', () => {
    TestBed.configureTestingModule({
      imports: [BackgroundPage],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        { provide: LOCAL_STORAGE_TOKEN, useValue: null },
      ],
    });

    const fixture = TestBed.createComponent(BackgroundPage);
    fixture.detectChanges();

    const script = document.querySelector('script#structured-data');
    expect(script?.textContent).toBeTruthy();

    const jsonLd = JSON.parse(script?.textContent ?? '{}');
    expect(jsonLd['@type']).toBe('ProfilePage');
    expect(jsonLd.mainEntity?.['@type']).toBe('Person');
    expect(jsonLd.mainEntity?.name).toBe('Rafael Dias Garcia');
    expect(jsonLd.mainEntity?.alternateName).toBe('@diasgarcia');
  });
});
