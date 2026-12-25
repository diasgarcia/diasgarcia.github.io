import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { MarqueeTitle } from './marquee-title';

describe('MarqueeTitle', () => {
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
});
