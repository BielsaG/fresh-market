import { Routes } from '@angular/router';
import { Home } from './pages/home/home';
import { adminGuard } from './guards/admin.guard';
import { guestGuard } from './guards/guest.guard';

// Accueil chargé tout de suite, les autres pages à la demande (loadComponent = lazy loading)
export const routes: Routes = [
    {
        path: '',
        component: Home,
        title: 'FreshMarket — Catalogue',
    },
    {
        path: 'products/:id',
        loadComponent: () => import('./pages/product-detail/product-detail').then((m) => m.ProductDetail),
        title: 'FreshMarket — Produit',
    },
    {
        path: 'cart',
        // Ouvert aux visiteurs : leur panier est gardé dans le navigateur, puis repris à la connexion
        loadComponent: () => import('./pages/cart/cart').then((m) => m.Cart),
        title: 'FreshMarket — Mon panier',
    },
    {
        path: 'login',
        loadComponent: () => import('./pages/login/login').then((m) => m.Login),
        canActivate: [guestGuard],
        title: 'FreshMarket — Connexion',
    },
    {
        path: 'register',
        loadComponent: () => import('./pages/register/register').then((m) => m.Register),
        canActivate: [guestGuard], // déjà connecté → inutile de créer un compte
        title: 'FreshMarket — Inscription',
    },
    {
        path: 'admin',
        loadComponent: () => import('./pages/admin/admin').then((m) => m.Admin),
        loadChildren: () => import('./pages/admin/admin.routes').then((m) => m.adminRoutes),
        canActivate: [adminGuard], // protège aussi toutes les pages enfants
    },
    // URL inconnue → catalogue
    {
        path: '**',
        redirectTo: '',
    },
];
