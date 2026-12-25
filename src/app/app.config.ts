import {
  ApplicationConfig,
  inject,
  provideAppInitializer,
  provideZonelessChangeDetection,
} from '@angular/core';
import {
  RouteReuseStrategy,
  provideRouter,
  withComponentInputBinding,
} from '@angular/router';
import { routes } from './app.routes';
import { SameComponentReuseStrategy } from './core/routing/same-component-reuse.strategy';
import { AppScrollManager } from './core/routing/scroll-manager';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZonelessChangeDetection(),
    provideRouter(routes, withComponentInputBinding()),
    { provide: RouteReuseStrategy, useClass: SameComponentReuseStrategy },
    provideAppInitializer(() => inject(AppScrollManager).init()),
  ],
};
