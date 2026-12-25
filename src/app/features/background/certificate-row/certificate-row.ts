import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { CertificateItem } from '../../../core/models/portfolio';
import { Icon } from '../../../shared/icon/icon';

@Component({
  selector: 'app-certificate-row',
  imports: [Icon],
  templateUrl: './certificate-row.html',
  styleUrl: './certificate-row.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CertificateRow {
  readonly certificate = input.required<CertificateItem>();
  readonly showBorder = input(true);
}
