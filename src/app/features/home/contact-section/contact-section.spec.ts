import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import { FETCH_TOKEN, LOCAL_STORAGE_TOKEN } from '../../../core/tokens/browser.tokens';
import { ContactSection } from './contact-section';

describe('ContactSection', () => {
  it('deve expandir e enviar mensagem via Formspree mantendo links de perfil com rel="me"', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response('{}', { status: 200 }));
    TestBed.configureTestingModule({
      imports: [ContactSection],
      providers: [
        provideZonelessChangeDetection(),
        { provide: FETCH_TOKEN, useValue: fetchMock },
        { provide: LOCAL_STORAGE_TOKEN, useValue: null },
      ],
    });
    const fixture = TestBed.createComponent(ContactSection);
    fixture.detectChanges();

    const toggle = fixture.nativeElement.querySelector(
      'button.contact-icon'
    ) as HTMLButtonElement;
    toggle.click();
    fixture.detectChanges();
    const emailInput = fixture.nativeElement.querySelector('#contact-email') as HTMLInputElement;
    const messageInput = fixture.nativeElement.querySelector(
      '#contact-message'
    ) as HTMLTextAreaElement;
    emailInput.value = 'teste@exemplo.com';
    emailInput.dispatchEvent(new Event('input'));
    messageInput.value = 'Hello Rafael';
    messageInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    const form = fixture.nativeElement.querySelector('.quiet-form') as HTMLFormElement;
    form.dispatchEvent(new Event('submit'));
    await Promise.resolve();
    await Promise.resolve();
    fixture.detectChanges();

    const githubLink = fixture.nativeElement.querySelector(
      'a[href="https://github.com/diasgarcia"]'
    );
    const xLink = fixture.nativeElement.querySelector('a[href="https://x.com/odiasgarcia"]');
    const orcidLink = fixture.nativeElement.querySelector(
      'a[href="https://orcid.org/0009-0002-1248-0585"]'
    );
    const lattesLink = fixture.nativeElement.querySelector(
      'a[href="https://busca-cv-lattes.cnpq.br/curriculo/4518266904151848"]'
    );
    expect(githubLink?.getAttribute('rel')).toContain('me');
    expect(xLink?.getAttribute('rel')).toContain('me');
    expect(orcidLink?.getAttribute('rel')).toContain('me');
    expect(lattesLink?.getAttribute('rel')).toContain('me');
    expect(fetchMock).toHaveBeenCalledWith(
      'https://formspree.io/f/xrbqbvyy',
      expect.objectContaining({ method: 'POST' })
    );
    expect(fixture.nativeElement.textContent).toContain('Message sent');
  });
});
