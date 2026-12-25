import {
  ChangeDetectionStrategy,
  Component,
  Injectable,
  computed,
  inject,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { LocaleStore } from '../../../core/services/locale/locale-store';
import { LocaleThemeControls } from '../../../shared/locale-theme-controls/locale-theme-controls';

type BioMode = 'short' | 'long';

@Injectable({ providedIn: 'root' })
class HomeBioState {
  readonly mode = signal<BioMode>('short');
}

@Component({
  selector: 'app-bio-section',
  imports: [RouterLink, LocaleThemeControls],
  templateUrl: './bio-section.html',
  styleUrl: './bio-section.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BioSection {
  protected readonly localeStore = inject(LocaleStore);
  protected readonly bioMode = inject(HomeBioState).mode;

  protected readonly projectsRoute = computed(() =>
    this.localeStore.locale() === 'en' ? '/projects' : '/pt/projetos'
  );
  protected readonly articlesRoute = computed(() =>
    this.localeStore.locale() === 'en' ? '/articles' : '/pt/artigos'
  );
  protected readonly aboutRoute = computed(() =>
    this.localeStore.locale() === 'en' ? '/about' : '/pt/trajetoria'
  );

  protected readonly bioLinks = {
    cwi: 'https://cwi.com.br/',
    unifio: 'https://www.unifio.edu.br/',
    cnpq: 'https://www.gov.br/cnpq/',
    techSkills: 'https://diasgarcia.github.io/tech-skills-br',
  };

  protected setBioMode(mode: BioMode): void {
    this.bioMode.set(mode);
  }
}
