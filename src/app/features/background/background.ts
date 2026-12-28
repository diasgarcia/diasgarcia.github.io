import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  effect,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { CERTIFICATES, EDUCATION, EXPERIENCE, SITE_URL } from '../../core/data/portfolio';
import { Locale } from '../../core/models/locale';
import { LocaleStore } from '../../core/services/locale/locale-store';
import { buildPersonStructuredData, SeoService } from '../../core/services/seo/seo';
import { CollapsibleSection } from '../../shared/collapsible-section/collapsible-section';
import { PageBar } from '../../shared/page-bar/page-bar';
import { PageFooter } from '../../shared/page-footer/page-footer';
import { CertificateRow } from './certificate-row/certificate-row';
import { TimelineEntry } from './timeline-entry/timeline-entry';

type BackgroundSectionId = 'experience' | 'education' | 'certificates';

@Component({
  selector: 'app-background',
  imports: [CollapsibleSection, PageBar, PageFooter, TimelineEntry, CertificateRow],
  templateUrl: './background.html',
  styleUrl: './background.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BackgroundPage {
  protected readonly localeStore = inject(LocaleStore);
  private readonly route = inject(ActivatedRoute);
  private readonly seo = inject(SeoService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly experience = EXPERIENCE;
  protected readonly education = EDUCATION;
  protected readonly certificates = CERTIFICATES;

  protected readonly visibleCounts: Record<BackgroundSectionId, number> = {
    experience: 2,
    education: 2,
    certificates: 3,
  };

  protected readonly expandedSections = signal<Record<BackgroundSectionId, boolean>>({
    experience: false,
    education: false,
    certificates: false,
  });

  protected toggleSection(id: BackgroundSectionId): void {
    this.expandedSections.update((state) => ({ ...state, [id]: !state[id] }));
  }

  constructor() {
    this.route.data.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((data) => {
      const routeLocale = data['locale'] as Locale | undefined;
      if (routeLocale === 'pt-BR' || routeLocale === 'en') {
        this.localeStore.setLocale(routeLocale);
      }
    });

    effect(() => {
      const locale = this.localeStore.locale();
      const copy = this.localeStore.copy();
      const path = locale === 'en' ? '/about/' : '/pt/trajetoria/';

      this.seo.update({
        title: copy.seo.aboutTitle,
        description: copy.seo.aboutDescription,
        path,
        type: 'website',
        locale,
        alternates: [
          { hreflang: 'en', href: `${SITE_URL}/about/` },
          { hreflang: 'pt-BR', href: `${SITE_URL}/pt/trajetoria/` },
          { hreflang: 'x-default', href: `${SITE_URL}/about/` },
        ],
        structuredData: {
          '@context': 'https://schema.org',
          '@type': 'ProfilePage',
          name: copy.seo.aboutTitle,
          description: copy.seo.aboutDescription,
          url: `${SITE_URL}${path}`,
          inLanguage: locale,
          mainEntity: buildPersonStructuredData(copy.seo.aboutDescription),
        },
      });
    });
  }
}
