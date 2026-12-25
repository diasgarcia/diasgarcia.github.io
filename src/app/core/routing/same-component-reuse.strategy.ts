import { ActivatedRouteSnapshot, BaseRouteReuseStrategy } from '@angular/router';

export class SameComponentReuseStrategy extends BaseRouteReuseStrategy {
  override shouldReuseRoute(
    future: ActivatedRouteSnapshot,
    curr: ActivatedRouteSnapshot
  ): boolean {
    if (future.routeConfig === curr.routeConfig) {
      return true;
    }

    const futureKey = future.routeConfig?.data?.['reuseKey'];
    const currKey = curr.routeConfig?.data?.['reuseKey'];
    return Boolean(futureKey && futureKey === currKey);
  }
}
