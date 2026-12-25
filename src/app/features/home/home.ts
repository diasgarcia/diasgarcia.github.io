import { ChangeDetectionStrategy, Component, DestroyRef, effect, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { SITE_URL, SOCIAL_LINKS } from '../../core/data/portfolio';
import { Locale } from '../../core/models/locale';
import { ArticlesStore } from '../../core/services/articles/articles-store';
import { LocaleStore } from '../../core/services/locale/locale-store';
import { SeoService } from '../../core/services/seo/seo';
import { PageFooter } from '../../shared/page-footer/page-footer';
import { ArticlesSection } from './articles-section/articles-section';
import { BioSection } from './bio-section/bio-section';
import { ContactSection } from './contact-section/contact-section';
import { ProjectsSection } from './projects-section/projects-section';

@Component({
  selector: 'app-home',
  imports: [BioSection, ProjectsSection, ArticlesSection, ContactSection, PageFooter],
  templateUrl: './home.html',
  styleUrl: './home.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Home {
  protected readonly localeStore = inject(LocaleStore);
  private readonly articlesStore = inject(ArticlesStore);
  private readonly route = inject(ActivatedRoute);
  private readonly seo = inject(SeoService);
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    this.route.data.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((data) => {
      const routeLocale = data['locale'] as Locale | undefined;
      if (routeLocale === 'pt-BR' || routeLocale === 'en') {
        this.localeStore.setLocale(routeLocale);
      }
    });

    void this.articlesStore.loadIndex();

    effect(() => {
      const locale = this.localeStore.locale();
      const copy = this.localeStore.copy();
      const path = locale === 'en' ? '/' : '/pt';

      this.seo.update({
        title: copy.seo.homeTitle,
        description: copy.seo.homeDescription,
        path,
        type: 'website',
        locale,
        alternates: [
          { hreflang: 'en', href: `${SITE_URL}/` },
          { hreflang: 'pt-BR', href: `${SITE_URL}/pt` },
          { hreflang: 'x-default', href: `${SITE_URL}/` },
        ],
        structuredData: {
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'Person',
              '@id': `${SITE_URL}/#person`,
              name: 'Rafael Dias Garcia',
              alternateName: '@diasgarcia',
              url: `${SITE_URL}/`,
              jobTitle: 'Fullstack Software Developer',
              worksFor: {
                '@type': 'Organization',
                name: 'CWI Software',
              },
              affiliation: {
                '@type': 'CollegeOrUniversity',
                name: 'UNIFIO — Centro Universitário das Faculdades Integradas de Ourinhos',
              },
              alumniOf: {
                '@type': 'EducationalOrganization',
                name: 'Conservatório Dramático e Musical Dr. Carlos de Campos (Tatuí)',
              },
              sameAs: SOCIAL_LINKS.filter((link) => link.external).map((link) => link.url),
            },
            {
              '@type': 'WebSite',
              '@id': `${SITE_URL}/#website`,
              name: 'Rafael Dias Garcia',
              url: `${SITE_URL}/`,
              inLanguage: ['en', 'pt-BR'],
              author: { '@id': `${SITE_URL}/#person` },
            },
          ],
        },
      });
    });
  }
}
