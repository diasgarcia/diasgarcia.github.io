import { ActivatedRouteSnapshot } from '@angular/router';
import { describe, expect, it } from 'vitest';
import { SameComponentReuseStrategy } from './same-component-reuse.strategy';

function snapshotWith(routeConfig: Record<string, unknown> | null): ActivatedRouteSnapshot {
  return { routeConfig } as unknown as ActivatedRouteSnapshot;
}

describe('SameComponentReuseStrategy', () => {
  it('deve reutilizar a instância do componente entre rotas bilíngues com o mesmo reuseKey', () => {
    const strategy = new SameComponentReuseStrategy();
    const enHome = snapshotWith({ path: '', data: { locale: 'en', reuseKey: 'home' } });
    const ptHome = snapshotWith({ path: 'pt', data: { locale: 'pt-BR', reuseKey: 'home' } });
    const enProjects = snapshotWith({
      path: 'projects',
      data: { locale: 'en', reuseKey: 'projects' },
    });

    const reusesBilingualPair = strategy.shouldReuseRoute(ptHome, enHome);
    const reusesDifferentPage = strategy.shouldReuseRoute(enProjects, enHome);

    expect(reusesBilingualPair).toBe(true);
    expect(reusesDifferentPage).toBe(false);
  });
});
