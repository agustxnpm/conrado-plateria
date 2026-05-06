import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full',
  },
  {
    path: 'login',
    loadComponent: () =>
      import('./features/auth/pages/login/login.component').then(
        (m) => m.LoginComponent
      ),
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/layout/layout-shell.component').then(
        (m) => m.LayoutShellComponent
      ),
    children: [
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/dashboard/pages/dashboard/dashboard.component').then(
            (m) => m.DashboardComponent
          ),
      },
      {
        path: 'inventario',
        loadComponent: () =>
          import('./features/inventario/pages/inventario/inventario.component').then(
            (m) => m.InventarioComponent
          ),
      },
      {
        path: 'pos',
        loadComponent: () =>
          import('./features/pos/pages/pos/pos.component').then(
            (m) => m.PosComponent
          ),
      },
      {
        path: 'historial',
        loadComponent: () =>
          import('./features/historial/pages/historial/historial.component').then(
            (m) => m.HistorialComponent
          ),
      },
      {
        path: 'grabados',
        loadComponent: () =>
          import('./features/grabados/pages/grabados/grabados.component').then(
            (m) => m.GrabadosComponent
          ),
      },
      {
        path: 'promos-combos',
        loadComponent: () =>
          import('./features/promos-combos/pages/promos-combos/promos-combos.component').then(
            (m) => m.PromosCombosComponent
          ),
      },
      {
        path: 'traspasos',
        loadComponent: () =>
          import('./features/traspasos/pages/traspasos/traspasos.component').then(
            (m) => m.TraspasosComponent
          ),
      },
    ],
  },
  {
    path: '**',
    redirectTo: 'login',
  },
];

