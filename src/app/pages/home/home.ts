import { Component, computed, inject, linkedSignal, OnInit, signal } from '@angular/core';
import { ProductCard } from '../../components/product-card/product-card';
import { FilterSidebar } from '../../components/filter-sidebar/filter-sidebar';
import { SearchBar } from '../../components/search-bar/search-bar';
import { Pagination } from '../../components/pagination/pagination';
import { SortDropdown, SortOption } from '../../components/sort-dropdown/sort-dropdown';
import { ProductsService } from '../../services/products';
import { CategoriesService } from '../../services/categories';
import { Product } from '../../models/product';
import { Category } from '../../models/category';
import { PriceRange } from '../../models/price-range';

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

  filteredProducts = computed(() => {
    const ids = this.selectedCategoryIds();
    const availability = this.selectedAvailability();
    const term = this.searchTerm().toLowerCase();
    const { min, max } = this.priceRange();

    return this.products().filter((product) => {
      const matchesCategory = ids.length === 0 || ids.includes(product.categoryId);
      const matchesAvailability =
        availability === null || (availability ? product.stock > 0 : product.stock <= 0);
      const matchesSearch = product.name.toLowerCase().includes(term);
      const matchesPrice =
        (min === null || product.price >= min) && (max === null || product.price <= max);
      return matchesCategory && matchesAvailability && matchesSearch && matchesPrice;
    });
  });

  sortedProducts = computed(() => {
    const products = [...this.filteredProducts()];
    switch (this.sortOption()) {
      case 'price-asc':
        return products.sort((a, b) => a.price - b.price);
      case 'price-desc':
        return products.sort((a, b) => b.price - a.price);
      default:
        return products;
    }
  });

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
