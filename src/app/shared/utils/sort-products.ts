import { Product } from '../../models/product';

/** '' = ordre par défaut de la page (ordre du serveur pour le catalogue, alphabétique pour l'admin) */
export type SortOption = '' | 'price-asc' | 'price-desc';

/**
 * Renvoie une NOUVELLE liste triée (sort() modifie le tableau : on trie une copie).
 * Le tri de JavaScript est stable : à prix égal, les produits gardent leur ordre de départ.
 */
export function sortProducts(products: Product[], option: SortOption): Product[] {
  const sorted = [...products];
  switch (option) {
    case 'price-asc':
      return sorted.sort((a, b) => a.price - b.price);
    case 'price-desc':
      return sorted.sort((a, b) => b.price - a.price);
    default:
      return sorted;
  }
}
