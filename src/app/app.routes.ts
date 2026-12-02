import { Routes } from '@angular/router';
import { Home } from './pages/home/home';
import { authGuard } from './guards/auth.guard';
import { adminGuard } from './guards/admin.guard';
import { guestGuard } from './guards/guest.guard';
import { cartNotEmptyGuard } from './guards/cart-not-empty.guard';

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
        loadComponent: () => import('./pages/cart/cart').then((m) => m.Cart),
        canActivate: [authGuard],
        title: 'FreshMarket — Mon panier',
    },
    {
        path: 'checkout',
        loadComponent: () => import('./pages/checkout/checkout').then((m) => m.Checkout),
        canActivate: [authGuard, cartNotEmptyGuard], // dans l'ordre : connecté, puis panier non vide
        title: 'FreshMarket — Commande',
    },
    {
        path: 'order-confirmation',
        loadComponent: () =>
            import('./pages/order-confirmation/order-confirmation').then((m) => m.OrderConfirmation),
        canActivate: [authGuard],
        title: 'FreshMarket — Commande confirmée',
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
        canActivate: [guestGuard],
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
