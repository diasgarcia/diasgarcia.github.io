import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    data: { locale: 'en', reuseKey: 'home' },
    loadComponent: () => import('./features/home/home').then((m) => m.Home),
  },
  {
    path: 'pt',
    data: { locale: 'pt-BR', reuseKey: 'home' },
    loadComponent: () => import('./features/home/home').then((m) => m.Home),
  },
  {
    path: 'projects',
    data: { locale: 'en', reuseKey: 'projects' },
    loadComponent: () => import('./features/projects/projects').then((m) => m.ProjectsPage),
  },
  {
    path: 'projects/:slug',
    data: { locale: 'en', reuseKey: 'project-detail' },
    loadComponent: () =>
      import('./features/projects/project-detail/project-detail').then((m) => m.ProjectDetailPage),
  },
  {
    path: 'pt/projetos',
    data: { locale: 'pt-BR', reuseKey: 'projects' },
    loadComponent: () => import('./features/projects/projects').then((m) => m.ProjectsPage),
  },
  {
    path: 'pt/projetos/:slug',
    data: { locale: 'pt-BR', reuseKey: 'project-detail' },
    loadComponent: () =>
      import('./features/projects/project-detail/project-detail').then((m) => m.ProjectDetailPage),
  },
  {
    path: 'articles',
    data: { locale: 'en', reuseKey: 'articles' },
    loadComponent: () =>
      import('./features/articles/article-list/article-list').then((m) => m.ArticleList),
  },
  {
    path: 'pt/artigos',
    data: { locale: 'pt-BR', reuseKey: 'articles' },
    loadComponent: () =>
      import('./features/articles/article-list/article-list').then((m) => m.ArticleList),
  },
  {
    path: 'about',
    data: { locale: 'en', reuseKey: 'about' },
    loadComponent: () => import('./features/background/background').then((m) => m.BackgroundPage),
  },
  {
    path: 'pt/trajetoria',
    data: { locale: 'pt-BR', reuseKey: 'about' },
    loadComponent: () => import('./features/background/background').then((m) => m.BackgroundPage),
  },
  {
    path: 'articles/:slug',
    data: { locale: 'en', reuseKey: 'article-detail' },
    loadComponent: () =>
      import('./features/articles/article-detail/article-detail').then((m) => m.ArticleDetailPage),
  },
  {
    path: 'pt/artigos/:slug',
    data: { locale: 'pt-BR', reuseKey: 'article-detail' },
    loadComponent: () =>
      import('./features/articles/article-detail/article-detail').then((m) => m.ArticleDetailPage),
  },
  { path: 'projetos/:slug', redirectTo: 'pt/projetos/:slug' },
  { path: 'artigos/:slug', redirectTo: 'pt/artigos/:slug' },
  { path: 'en', pathMatch: 'full', redirectTo: '' },
  { path: 'en/projects', pathMatch: 'full', redirectTo: 'projects' },
  { path: 'en/articles', pathMatch: 'full', redirectTo: 'articles' },
  { path: 'en/about', pathMatch: 'full', redirectTo: 'about' },
  { path: 'projetos', pathMatch: 'full', redirectTo: 'pt/projetos' },
  { path: 'artigos', pathMatch: 'full', redirectTo: 'pt/artigos' },
  { path: 'trajetoria', pathMatch: 'full', redirectTo: 'pt/trajetoria' },
  {
    path: '**',
    loadComponent: () => import('./features/not-found/not-found').then((m) => m.NotFoundPage),
  },
];
