import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { FORMSPREE_ENDPOINT, SOCIAL_LINKS } from '../../../core/data/portfolio';
import { LocaleStore } from '../../../core/services/locale/locale-store';
import { FETCH_TOKEN } from '../../../core/tokens/browser.tokens';
import { Icon } from '../../../shared/icon/icon';

type FormState = 'idle' | 'submitting' | 'success' | 'error';

@Component({
  selector: 'app-contact-section',
  imports: [Icon],
  templateUrl: './contact-section.html',
  styleUrl: './contact-section.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ContactSection {
  protected readonly localeStore = inject(LocaleStore);
  private readonly fetchFn = inject(FETCH_TOKEN);
  private readonly destroyRef = inject(DestroyRef);
  private readonly panelRef = viewChild<ElementRef<HTMLElement>>('formPanel');

  protected readonly socialLinks = SOCIAL_LINKS;
  protected readonly showContactForm = signal(false);
  protected readonly contactEmail = signal('');
  protected readonly contactMessage = signal('');
  protected readonly formState = signal<FormState>('idle');

  private scrollTimers: ReturnType<typeof setTimeout>[] = [];

  constructor() {
    this.destroyRef.onDestroy(() => this.clearScrollTimers());
  }

  protected toggleContactForm(): void {
    const opening = !this.showContactForm();
    this.showContactForm.set(opening);
    this.clearScrollTimers();

    if (opening) {
      for (const delay of [120, 320]) {
        const timer = setTimeout(() => {
          const panel = this.panelRef()?.nativeElement;
          if (typeof panel?.scrollIntoView === 'function') {
            panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          }
        }, delay);
        this.scrollTimers.push(timer);
      }
    }
  }

  private clearScrollTimers(): void {
    for (const timer of this.scrollTimers) {
      clearTimeout(timer);
    }
    this.scrollTimers = [];
  }

  protected updateEmail(value: string): void {
    this.contactEmail.set(value);
  }

  protected updateMessage(value: string): void {
    this.contactMessage.set(value);
  }

  protected resetContactForm(): void {
    this.contactEmail.set('');
    this.contactMessage.set('');
    this.formState.set('idle');
  }

  protected async submitContact(event: Event): Promise<void> {
    event.preventDefault();
    const email = this.contactEmail().trim();
    const message = this.contactMessage().trim();
    if (!email || !message || this.formState() === 'submitting') {
      return;
    }

    this.formState.set('submitting');

    try {
      const response = await this.fetchFn(FORMSPREE_ENDPOINT, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, message }),
      });

      if (!response.ok) {
        this.formState.set('error');
        return;
      }

      this.contactEmail.set('');
      this.contactMessage.set('');
      this.formState.set('success');
    } catch {
      this.formState.set('error');
    }
  }
}
