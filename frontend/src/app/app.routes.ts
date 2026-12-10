import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './core/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: () => import('./pages/login/login.component').then((m) => m.LoginComponent),
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./layout/shell.component').then((m) => m.ShellComponent),
    children: [
      { path: '', loadComponent: () => import('./pages/home/home.component').then((m) => m.HomeComponent) },
      { path: 'actualizar', loadComponent: () => import('./pages/actualizar/actualizar.component').then((m) => m.ActualizarComponent) },
      {
        path: 'm/:modulo',
        loadComponent: () => import('./pages/module/module.component').then((m) => m.ModuleComponent),
        children: [
          { path: ':entidad', loadComponent: () => import('./pages/crud/crud.component').then((m) => m.CrudComponent) },
        ],
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
