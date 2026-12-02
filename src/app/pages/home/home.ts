import { Component, computed, inject, linkedSignal, OnInit, signal } from '@angular/core';
import { ProductCard } from '../../components/product-card/product-card';
import { FilterSidebar } from '../../components/filter-sidebar/filter-sidebar';
import { SearchBar } from '../../components/search-bar/search-bar';
import { Pagination } from '../../components/pagination/pagination';
import { SortDropdown } from '../../components/sort-dropdown/sort-dropdown';
import { ProductsService } from '../../services/products';
import { CategoriesService } from '../../services/categories';
import { Product } from '../../models/product';
import { Category } from '../../models/category';
import { PriceRange } from '../../models/price-range';
import { filterProducts } from '../../shared/utils/filter-products';
import { sortProducts, SortOption } from '../../shared/utils/sort-products';

@Component({
  imports: [ProductCard, FilterSidebar, SearchBar, Pagination, SortDropdown],
  selector: 'app-home',
  styleUrls: ['./home.css', '../../shared/styles/buttons.css', '../../shared/styles/forms.css'],
  templateUrl: './home.html',
})
export class Home implements OnInit {
  private productsService = inject(ProductsService);

  private categoriesService = inject(CategoriesService);

  products = signal<Product[]>([]);

  categories = signal<Category[]>([]);

  /** Index id → catégorie : une seule recherche par carte au lieu de deux find() */
  categoriesById = computed(
    () => new Map(this.categories().map((category) => [category.id, category])),
  );

  selectedCategoryIds = signal<string[]>([]);

  selectedAvailability = signal<boolean | null>(null);

  searchTerm = signal('');

  priceRange = signal<PriceRange>({ min: null, max: null });

  sortOption = signal<SortOption>('');

  // Même règle de filtrage que l'admin produits (shared/utils/filter-products.ts)
  filteredProducts = computed(() =>
    filterProducts(this.products(), {
      search: this.searchTerm(),
      categoryIds: this.selectedCategoryIds(),
      availability: this.selectedAvailability(),
      price: this.priceRange(),
    }),
  );

  sortedProducts = computed(() => sortProducts(this.filteredProducts(), this.sortOption()));

  readonly pageSize = 12;

  // Revient automatiquement à la page 1 dès que la liste filtrée ou triée change
  currentPage = linkedSignal({
    source: this.sortedProducts,
    computation: () => 1,
  });

  totalPages = computed(() => Math.ceil(this.filteredProducts().length / this.pageSize));

  paginatedProducts = computed(() => {
    const start = (this.currentPage() - 1) * this.pageSize;
    return this.sortedProducts().slice(start, start + this.pageSize);
  });

  ngOnInit(): void {
    this.productsService.getProducts().subscribe((products) => this.products.set(products));
    this.categoriesService.getCategories().subscribe((categories) => this.categories.set(categories));
  }

  changePage(page: number): void {
    this.currentPage.set(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}
