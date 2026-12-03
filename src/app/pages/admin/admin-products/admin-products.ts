import { Component, computed, inject, linkedSignal, OnInit, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { LucidePencil, LucidePlus, LucideTrash2 } from '@lucide/angular';
import { SearchBar } from '../../../components/search-bar/search-bar';
import { ConfirmDialog } from '../../../components/confirm-dialog/confirm-dialog';
import { Pagination } from '../../../components/pagination/pagination';
import { Dropdown } from '../../../components/dropdown/dropdown';
import { getStockStatus, PriceRange, Product, SORT_OPTIONS, SortOption, StockStatus } from '../../../models/product';
import { Category } from '../../../models/category';
import { ProductsService } from '../../../services/products';
import { CategoriesService } from '../../../services/categories';
import { ToastService } from '../../../services/toast';

@Component({
  imports: [CurrencyPipe, RouterLink, SearchBar, ConfirmDialog, Pagination, Dropdown, LucidePencil, LucidePlus, LucideTrash2],
  selector: 'app-admin-products',
  styleUrl: './admin-products.css',
  templateUrl: './admin-products.html',
})
export class AdminProducts implements OnInit {
  private productsService = inject(ProductsService);

  private categoriesService = inject(CategoriesService);

  private toast = inject(ToastService);

  readonly getStockStatus = getStockStatus;

  products = signal<Product[]>([]);

  categories = signal<Category[]>([]);

  loading = signal(true);

  loadError = signal(false);

  readonly pageSize = 10;

  // ---------- Filtres de l'admin : recherche, catégorie, prix et état du stock ----------
  searchTerm = signal('');

  /** '' = toutes les catégories */
  categoryId = signal('');

  priceRange = signal<PriceRange>({ min: null, max: null });

  /** Fourchette impossible : on la signale au lieu d'afficher une liste vide sans explication */
  isPriceRangeInvalid = computed(() => {
    const { min, max } = this.priceRange();
    return min !== null && max !== null && min > max;
  });

  /** '' = tous les produits */
  stockFilter = signal<StockStatus | ''>('');

  /** États du stock : les mêmes que la colonne Stock du tableau */
  readonly stockStatuses: { value: StockStatus; label: string }[] = [
    { value: 'ok', label: 'En stock' },
    { value: 'low', label: 'Stock faible' },
    { value: 'out', label: 'Rupture' },
  ];

  // Choix des menus déroulants (le premier = pas de filtre)
  readonly stockOptions = [{ value: '' as const, label: 'Tous les stocks' }, ...this.stockStatuses];

  categoryOptions = computed(() => [
    { value: '', label: 'Toutes les catégories' },
    ...this.categories().map((category) => ({ value: category.id, label: category.name, color: category.color })),
  ]);

  readonly sortOptions = SORT_OPTIONS;

  /** Cartes en haut de la page, à titre informatif : nombre de produits par état du stock */
  stockCards = computed(() => {
    const products = this.products();
    const count = (status: StockStatus) =>
      products.filter((product) => getStockStatus(product.stock) === status).length;

    return [
      { status: 'all', label: 'Produits', count: products.length },
      ...this.stockStatuses.map((option) => ({ status: option.value, label: option.label, count: count(option.value) })),
    ];
  });

  /** '' = ordre alphabétique */
  sortOption = signal<SortOption>('');

  /** Produit en attente de confirmation de suppression */
  productToDelete = signal<Product | null>(null);

  deleting = signal(false);

  categoriesById = computed(
    () => new Map(this.categories().map((category) => [category.id, category])),
  );

  /**
   * Liste filtrée puis triée (avant découpage en pages).
   * Tri par nom d'abord, puis par prix si demandé : le tri étant stable,
   * les produits de même prix restent dans l'ordre alphabétique.
   */
  visibleProducts = computed(() => {
    const categoryId = this.categoryId();
    const stock = this.stockFilter();

    // Recherche, catégorie et prix : même règle que le catalogue (ProductsService)
    const byName = this.productsService
      .filterProducts(this.products(), {
        search: this.searchTerm(),
        categoryIds: categoryId ? [categoryId] : [],
        availability: null,
        price: this.priceRange(),
      })
      // Stock faible : filtre propre à l'admin
      .filter((product) => stock === '' || getStockStatus(product.stock) === stock)
      .sort((a, b) => a.name.localeCompare(b.name, 'fr'));
    return this.productsService.sortProducts(byName, this.sortOption());
  });

  // ---------- Pagination ----------
  /**
   * Revient à la page 1 quand un filtre ou le tri change. La source n'est pas la liste :
   * supprimer un produit ne doit pas renvoyer l'admin en page 1.
   */
  currentPage = linkedSignal({
    source: () => [this.searchTerm(), this.categoryId(), this.priceRange(), this.stockFilter(), this.sortOption()],
    computation: () => 1,
  });

  totalPages = computed(() => Math.max(1, Math.ceil(this.visibleProducts().length / this.pageSize)));

  /** Page réellement affichée : si on supprime le dernier produit de la dernière page, on recule d'une page */
  page = computed(() => Math.min(this.currentPage(), this.totalPages()));

  paginatedProducts = computed(() => {
    const start = (this.page() - 1) * this.pageSize;
    return this.visibleProducts().slice(start, start + this.pageSize);
  });

  ngOnInit(): void {
    forkJoin({
      products: this.productsService.getProducts(),
      categories: this.categoriesService.getCategories(),
    }).subscribe({
      next: ({ products, categories }) => {
        this.products.set(products);
        this.categories.set(categories);
        this.loading.set(false);
      },
      error: () => {
        this.loadError.set(true);
        this.loading.set(false);
      },
    });
  }

  deleteProduct(): void {
    const product = this.productToDelete();
    if (!product) {
      return;
    }

    this.deleting.set(true);
    this.productsService.deleteProduct(product.id).subscribe({
      next: () => {
        this.products.update((products) => products.filter((p) => p.id !== product.id));
        this.toast.success(`« ${product.name} » a été supprimé.`);
        this.closeDeleteDialog();
      },
      error: () => {
        this.toast.error(`Impossible de supprimer « ${product.name} ».`);
        this.closeDeleteDialog();
      },
    });
  }

  /** Champ vide (ou invalide) = pas de borne */
  setPrice(bound: 'min' | 'max', field: HTMLInputElement): void {
    const value = Number.isFinite(field.valueAsNumber) ? field.valueAsNumber : null;
    this.priceRange.update((range) => ({ ...range, [bound]: value }));
  }

  changePage(page: number): void {
    this.currentPage.set(page);
    // Remonte en haut du tableau (scrollIntoView n'existe pas dans l'environnement de test)
    document.getElementById('products-title')?.scrollIntoView?.({ behavior: 'smooth' });
  }

  closeDeleteDialog(): void {
    this.deleting.set(false);
    this.productToDelete.set(null);
  }
}
