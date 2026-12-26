import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    title: 'EOL Radar — Visão geral',
    loadComponent: () => import('./pages/radar-page/radar-page').then((m) => m.RadarPageComponent),
  },
  {
    path: 'produto/:slug',
    title: 'EOL Radar — Ciclos do produto',
    loadComponent: () =>
      import('./pages/product-page/product-page').then((m) => m.ProductPageComponent),
  },
  {
    path: 'comparar',
    title: 'EOL Radar — Comparar tecnologias',
    loadComponent: () =>
      import('./pages/compare-page/compare-page').then((m) => m.ComparePageComponent),
  },
  { path: '**', redirectTo: '' },
];
