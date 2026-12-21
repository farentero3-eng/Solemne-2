import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'tablero' },
  { path: 'tablero', loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent) },
  { path: 'proyectos', loadChildren: () => import('./features/projects/projects.routes').then(m => m.PROJECT_ROUTES) },
  { path: '**', redirectTo: 'tablero' },
];
