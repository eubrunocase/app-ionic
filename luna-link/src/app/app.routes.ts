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
    loadComponent: () => import('./pages/login/login.page').then(m => m.LoginPage)
  },
  {
    path: 'home',
    loadComponent: () => import('./pages/home/home.page').then(m => m.HomePage),
    canActivate: [authGuard]
  },
  {
    path: 'tabs',
    loadComponent: () => import('./pages/tabs/tabs.page').then(m => m.TabsPage),
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'home', pathMatch: 'full' },
      { path: 'home', loadComponent: () => import('./pages/tabs/home-tab/home-tab.page').then(m => m.HomeTabPage) },
      { path: 'reservations', loadComponent: () => import('./pages/tabs/reservations-tab/reservations-tab.page').then(m => m.ReservationsTabPage) },
      { path: 'deliveries', loadComponent: () => import('./pages/tabs/deliveries-tab/deliveries-tab.page').then(m => m.DeliveriesTabPage) },
      { path: 'occurrences', loadComponent: () => import('./pages/tabs/occurrences-tab/occurrences-tab.page').then(m => m.OccurrencesTabPage) },
    ]
  },
  {
    path: 'reservations/new',
    loadComponent: () => import('./pages/reservations/reservation-create.page').then(m => m.ReservationCreatePage),
    canActivate: [authGuard]
  },
  {
    path: 'occurrences/new',
    loadComponent: () => import('./pages/occurrences/occurrence-create.page').then(m => m.OccurrenceCreatePage),
    canActivate: [authGuard]
  },
  {
    path: '**',
    redirectTo: 'login'
  }
];
