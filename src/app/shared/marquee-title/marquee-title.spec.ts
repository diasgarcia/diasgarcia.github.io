import { Component, provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MarqueeTitle } from './marquee-title';

@Component({
  imports: [MarqueeTitle],
  template: `
    <a class="row-stub"><app-marquee-title text="Primeiro artigo longo que ultrapassa o limite horizontal" /></a>
    <a class="row-stub"><app-marquee-title text="Segundo artigo longo que também ultrapassa o limite horizontal" /></a>
  `,
})
class TouchListStub {}

describe('MarqueeTitle', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('deve ativar rolagem no hover apenas quando o texto ultrapassar a largura do container', () => {
    TestBed.configureTestingModule({
      imports: [MarqueeTitle],
      providers: [provideZonelessChangeDetection()],
    });
    const fixture = TestBed.createComponent(MarqueeTitle);
    fixture.componentRef.setInput(
      'text',
      'Um título muito longo de artigo que precisa rolar horizontalmente no hover'
    );
    fixture.detectChanges();
    const track = fixture.nativeElement.querySelector('.marquee-track') as HTMLElement;
    Object.defineProperty(track, 'clientWidth', { value: 200, configurable: true });
    Object.defineProperty(track, 'scrollWidth', { value: 360, configurable: true });

    fixture.nativeElement.dispatchEvent(new MouseEvent('mouseenter'));
    fixture.detectChanges();
    const scrollingOnHover = track.classList.contains('is-scrolling');
    fixture.nativeElement.dispatchEvent(new MouseEvent('mouseleave'));
    fixture.detectChanges();
    const scrollingAfterLeave = track.classList.contains('is-scrolling');

    expect(scrollingOnHover).toBe(true);
    expect(scrollingAfterLeave).toBe(false);
    expect(track.getAttribute('title')).toBeNull();
  });

  it('deve manter parado no hover quando o título já couber inteiro', () => {
    TestBed.configureTestingModule({
      imports: [MarqueeTitle],
      providers: [provideZonelessChangeDetection()],
    });
    const fixture = TestBed.createComponent(MarqueeTitle);
    fixture.componentRef.setInput('text', 'Título curto');
    fixture.detectChanges();
    const track = fixture.nativeElement.querySelector('.marquee-track') as HTMLElement;
    Object.defineProperty(track, 'clientWidth', { value: 300, configurable: true });
    Object.defineProperty(track, 'scrollWidth', { value: 120, configurable: true });

    fixture.nativeElement.dispatchEvent(new MouseEvent('mouseenter'));
    fixture.detectChanges();

    expect(track.classList.contains('is-scrolling')).toBe(false);
  });

  it('deve ativar rolagem no hover mesmo quando o overflow for pequeno (1–2px) e disparar reticências', () => {
    TestBed.configureTestingModule({
      imports: [MarqueeTitle],
      providers: [provideZonelessChangeDetection()],
    });
    const fixture = TestBed.createComponent(MarqueeTitle);
    fixture.componentRef.setInput(
      'text',
      'Audile: leitura em voz alta, OCR e tradução local no navegador'
    );
    fixture.detectChanges();
    const track = fixture.nativeElement.querySelector('.marquee-track') as HTMLElement;
    Object.defineProperty(track, 'clientWidth', { value: 391, configurable: true });
    Object.defineProperty(track, 'scrollWidth', { value: 393, configurable: true });

    fixture.nativeElement.dispatchEvent(new MouseEvent('mouseenter'));
    fixture.detectChanges();

    expect(track.classList.contains('is-scrolling')).toBe(true);
  });

  it('deve revezar a rolagem entre títulos visíveis em dispositivos sem hover ao concluir cada ciclo', () => {
    const animations: { onfinish: (() => void) | null; cancel: ReturnType<typeof vi.fn> }[] = [];
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: query === '(hover: none)',
    }));
    vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
      cb(0);
      return 1;
    });
    Object.defineProperty(window, 'innerHeight', { value: 844, configurable: true });
    TestBed.configureTestingModule({
      imports: [TouchListStub],
      providers: [provideZonelessChangeDetection()],
    });
    const fixture = TestBed.createComponent(TouchListStub);
    fixture.detectChanges();
    const hosts = Array.from(
      fixture.nativeElement.querySelectorAll('app-marquee-title')
    ) as HTMLElement[];
    const tracks = Array.from(
      fixture.nativeElement.querySelectorAll('.marquee-track')
    ) as HTMLElement[];
    const inners = Array.from(
      fixture.nativeElement.querySelectorAll('.marquee-inner')
    ) as HTMLElement[];
    for (const track of tracks) {
      Object.defineProperty(track, 'clientWidth', { value: 180, configurable: true });
      Object.defineProperty(track, 'scrollWidth', { value: 340, configurable: true });
    }
    for (const inner of inners) {
      inner.animate = vi.fn().mockImplementation(() => {
        const anim = { onfinish: null as (() => void) | null, cancel: vi.fn() };
        animations.push(anim);
        return anim as unknown as Animation;
      });
    }
    hosts[0].getBoundingClientRect = () => ({ top: 580, bottom: 610, height: 30 }) as DOMRect;
    hosts[1].getBoundingClientRect = () => ({ top: 440, bottom: 470, height: 30 }) as DOMRect;

    window.dispatchEvent(new Event('scroll'));
    fixture.detectChanges();
    const firstActiveInitially = tracks[0].classList.contains('is-scrolling');
    const secondActiveInitially = tracks[1].classList.contains('is-scrolling');
    animations[0]?.onfinish?.();
    fixture.detectChanges();
    const firstActiveAfterCycle = tracks[0].classList.contains('is-scrolling');
    const secondActiveAfterCycle = tracks[1].classList.contains('is-scrolling');

    expect(firstActiveInitially).toBe(true);
    expect(secondActiveInitially).toBe(false);
    expect(firstActiveAfterCycle).toBe(false);
    expect(secondActiveAfterCycle).toBe(true);
  });

  it('deve transferir imediatamente a animação para o título tocado no celular e continuar o revezamento depois', () => {
    const animations: { onfinish: (() => void) | null; cancel: ReturnType<typeof vi.fn> }[] = [];
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: query === '(hover: none)',
    }));
    vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
      cb(0);
      return 1;
    });
    Object.defineProperty(window, 'innerHeight', { value: 844, configurable: true });
    TestBed.configureTestingModule({
      imports: [TouchListStub],
      providers: [provideZonelessChangeDetection()],
    });
    const fixture = TestBed.createComponent(TouchListStub);
    fixture.detectChanges();
    const hosts = Array.from(
      fixture.nativeElement.querySelectorAll('app-marquee-title')
    ) as HTMLElement[];
    const tracks = Array.from(
      fixture.nativeElement.querySelectorAll('.marquee-track')
    ) as HTMLElement[];
    const inners = Array.from(
      fixture.nativeElement.querySelectorAll('.marquee-inner')
    ) as HTMLElement[];
    for (const track of tracks) {
      Object.defineProperty(track, 'clientWidth', { value: 180, configurable: true });
      Object.defineProperty(track, 'scrollWidth', { value: 340, configurable: true });
    }
    for (const inner of inners) {
      inner.animate = vi.fn().mockImplementation(() => {
        const anim = { onfinish: null as (() => void) | null, cancel: vi.fn() };
        animations.push(anim);
        return anim as unknown as Animation;
      });
    }
    const rows = Array.from(
      fixture.nativeElement.querySelectorAll('a.row-stub')
    ) as HTMLElement[];
    hosts[0].getBoundingClientRect = () => ({ top: 580, bottom: 610, height: 30 }) as DOMRect;
    hosts[1].getBoundingClientRect = () => ({ top: 440, bottom: 470, height: 30 }) as DOMRect;
    window.dispatchEvent(new Event('scroll'));
    fixture.detectChanges();

    rows[1].dispatchEvent(new Event('touchstart'));
    fixture.detectChanges();
    const firstActiveAfterTouch = tracks[0].classList.contains('is-scrolling');
    const secondActiveAfterTouch = tracks[1].classList.contains('is-scrolling');
    animations.at(-1)?.onfinish?.();
    fixture.detectChanges();
    const firstActiveAfterFinish = tracks[0].classList.contains('is-scrolling');
    const secondActiveAfterFinish = tracks[1].classList.contains('is-scrolling');

    expect(firstActiveAfterTouch).toBe(false);
    expect(secondActiveAfterTouch).toBe(true);
    expect(firstActiveAfterFinish).toBe(true);
    expect(secondActiveAfterFinish).toBe(false);
  });
});
