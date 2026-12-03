import { Product } from './product';

/** Ligne du panier affiché : le produit complet (nom, image, prix, stock) et sa quantité */
export interface CartItem {
  product: Product;
  quantity: number;
}

/**
 * Panier d'un client tel qu'il est enregistré dans db.json (collection carts).
 * On ne garde que l'id des produits : au chargement, prix et stock sont donc toujours à jour.
 */
export interface Cart {
  /** Généré par json-server au premier enregistrement */
  id?: string;
  userId: string;
  items: { productId: string; quantity: number }[];
}
