import { Routes } from '@angular/router';

/** Routes de l'espace admin, chargées seulement quand un admin y accède (voir app.routes.ts) */
export const adminRoutes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'products' },
  {
    path: 'products',
    loadComponent: () => import('./admin-products/admin-products').then((m) => m.AdminProducts),
    title: 'FreshMarket — Admin · Produits',
  },
  // Ajout et modification : la même page, donc le même formulaire
  {
    path: 'products/new',
    loadComponent: () => import('./product-editor/product-editor').then((m) => m.ProductEditor),
    title: 'FreshMarket — Admin · Nouveau produit',
  },
  {
    path: 'products/:id/edit',
    loadComponent: () => import('./product-editor/product-editor').then((m) => m.ProductEditor),
    title: 'FreshMarket — Admin · Modifier un produit',
  },
  {
    path: 'categories',
    loadComponent: () => import('./admin-categories/admin-categories').then((m) => m.AdminCategories),
    title: 'FreshMarket — Admin · Catégories',
  },
];
