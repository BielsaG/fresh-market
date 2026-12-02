export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  unit: string;
  categoryId: string;
  stock: number;
  origin: string;
  image: string;
}
/** Données d'un produit sans son id : ce que renvoie le formulaire (ajout comme modification) */
export type ProductData = Omit<Product, 'id'>;

/** Unités de vente proposées dans le formulaire admin */
export const PRODUCT_UNITS = ['kg', 'pièce', 'barquette', 'boîte', 'pot', 'sachet'] as const;

/** En dessous de ce stock, on affiche l'alerte « stock faible » */
export const LOW_STOCK_THRESHOLD = 10;

export type StockStatus = 'ok' | 'low' | 'out';

/** État du stock d'un produit : utilisé pour l'affichage et pour les filtres admin */
export function getStockStatus(stock: number): StockStatus {
  if (stock <= 0) {
    return 'out';
  }
  return stock < LOW_STOCK_THRESHOLD ? 'low' : 'ok';
}
