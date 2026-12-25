import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { LOCAL_STORAGE_TOKEN } from '../../core/tokens/browser.tokens';
import { CollapsibleSection } from './collapsible-section';

@Component({
  imports: [CollapsibleSection],
  template: `
    <app-collapsible-section
      headingId="test-heading"
      heading="Test"
      listId="test-list"
      [totalCount]="4"
      [hasMore]="true"
      [expanded]="expanded()"
      (toggled)="expanded.set(!expanded())"
    >
      <div preview>Preview</div>
      <div extra>Extra</div>
    </app-collapsible-section>
  `,
})
class HostStub {
  readonly expanded = signal(false);
}

describe('CollapsibleSection', () => {
  it('deve alternar estado colapsado e expandido ao clicar no botão', () => {
    TestBed.configureTestingModule({
      imports: [HostStub],
      providers: [
        provideZonelessChangeDetection(),
        { provide: LOCAL_STORAGE_TOKEN, useValue: null },
      ],
    });
    const fixture = TestBed.createComponent(HostStub);
    fixture.detectChanges();
    const button = fixture.nativeElement.querySelector('.group-toggle') as HTMLButtonElement;
    const disclosure = fixture.nativeElement.querySelector('.disclosure') as HTMLElement;

    button.click();
    fixture.detectChanges();
    const open = disclosure.classList.contains('is-open');
    button.click();
    fixture.detectChanges();
    const closed = !disclosure.classList.contains('is-open');

    expect(open).toBe(true);
    expect(closed).toBe(true);
  });
});
