import { Routes } from '@angular/router';
import { authGuard, adminGuard } from './core/guards/auth.guard';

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
    path: 'deliveries',
    loadComponent: () => import('./pages/deliveries/deliveries.page').then(m => m.DeliveriesPage),
    canActivate: [authGuard]
  },
  {
    path: 'reservations',
    loadComponent: () => import('./pages/reservations/reservations.page').then(m => m.ReservationsPage),
    canActivate: [authGuard]
  },
  {
    path: 'equipment-reservations',
    loadComponent: () => import('./pages/equipment-reservations/equipment-reservations.page').then(m => m.EquipmentReservationsPage),
    canActivate: [authGuard]
  },
  {
    path: 'occurrences',
    loadComponent: () => import('./pages/occurrences/occurrences.page').then(m => m.OccurrencesPage),
    canActivate: [authGuard]
  },
  {
    path: 'users',
    loadComponent: () => import('./pages/users/users.page').then(m => m.UsersPage),
    canActivate: [adminGuard]
  },
  {
    path: 'reports',
    loadComponent: () => import('./pages/reports/reports.page').then(m => m.ReportsPage),
    canActivate: [adminGuard]
  },
  {
    path: 'push-notifications',
    loadComponent: () => import('./pages/push-notifications/push-notifications.page').then(m => m.PushNotificationsPage),
    canActivate: [authGuard]
  },
  {
    path: '**',
    redirectTo: 'login'
  }
];
