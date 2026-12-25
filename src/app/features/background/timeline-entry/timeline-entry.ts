import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-timeline-entry',
  templateUrl: './timeline-entry.html',
  styleUrl: './timeline-entry.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TimelineEntry {
  readonly title = input.required<string>();
  readonly period = input.required<string>();
  readonly subtitle = input.required<string>();
  readonly summary = input.required<string>();
  readonly current = input(false);
  readonly showBorder = input(true);
}
