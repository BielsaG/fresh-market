import { Product } from '../../models/product';
import { PriceRange } from '../../models/price-range';

/** Critères de FilterSidebar + recherche : partagés par le catalogue et l'admin */
export interface ProductFilters {
  search: string;
  /** [] = toutes les catégories */
  categoryIds: string[];
  /** true = en stock, false = rupture, null = tous */
  availability: boolean | null;
  price: PriceRange;
}

/**
 * Garde les produits qui respectent TOUS les critères.
 * Fonction pure (pas de service, pas de signal) : même résultat pour les mêmes entrées,
 * donc facile à tester et à réutiliser dans n'importe quel composant.
 */
export function filterProducts(products: Product[], filters: ProductFilters): Product[] {
  const term = filters.search.trim().toLowerCase();
  const { categoryIds, availability } = filters;
  const { min, max } = filters.price;

  return products.filter((product) => {
    const matchesSearch = product.name.toLowerCase().includes(term);
    const matchesCategory = categoryIds.length === 0 || categoryIds.includes(product.categoryId);
    const matchesAvailability =
      availability === null || (availability ? product.stock > 0 : product.stock <= 0);
    const matchesPrice = (min === null || product.price >= min) && (max === null || product.price <= max);
    return matchesSearch && matchesCategory && matchesAvailability && matchesPrice;
  });
}
