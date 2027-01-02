import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icon } from '../icon/icon';

export interface AdjacentNavLink {
  title: string;
  route: string[];
}

@Component({
  selector: 'app-adjacent-nav',
  imports: [RouterLink, Icon],
  templateUrl: './adjacent-nav.html',
  styleUrl: './adjacent-nav.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdjacentNav {
  readonly previous = input<AdjacentNavLink | null>(null);
  readonly next = input<AdjacentNavLink | null>(null);
  readonly ariaLabel = input.required<string>();
  readonly previousLabel = input.required<string>();
  readonly nextLabel = input.required<string>();
  readonly testIdPrefix = input('adjacent-nav');
}
