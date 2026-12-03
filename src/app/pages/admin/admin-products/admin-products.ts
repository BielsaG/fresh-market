import { Component, computed, inject, linkedSignal, OnInit, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { LucidePencil, LucidePlus, LucideTrash2 } from '@lucide/angular';
import { SearchBar } from '../../../components/search-bar/search-bar';
import { ConfirmDialog } from '../../../components/confirm-dialog/confirm-dialog';
import { FilterSidebar } from '../../../components/filter-sidebar/filter-sidebar';
import { Pagination } from '../../../components/pagination/pagination';
import { SortSelect } from '../../../components/sort-select/sort-select';
import { getStockStatus, PriceRange, Product, ProductFilters, SortOption } from '../../../models/product';
import { Category } from '../../../models/category';
import { ProductsService } from '../../../services/products';
import { CategoriesService } from '../../../services/categories';
import { ToastService } from '../../../services/toast';

@Component({
  imports: [CurrencyPipe, RouterLink, SearchBar, ConfirmDialog, FilterSidebar, Pagination, SortSelect, LucidePencil, LucidePlus, LucideTrash2],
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

  // ---------- Filtres : mêmes critères que le catalogue (FilterSidebar) ----------
  searchTerm = signal('');

  selectedCategoryIds = signal<string[]>([]);

  selectedAvailability = signal<boolean | null>(null);

  priceRange = signal<PriceRange>({ min: null, max: null });

  /** Tous les critères regroupés : un seul objet à passer à ProductsService.filterProducts() */
  filters = computed<ProductFilters>(() => ({
    search: this.searchTerm(),
    categoryIds: this.selectedCategoryIds(),
    availability: this.selectedAvailability(),
    price: this.priceRange(),
  }));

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
    const byName = this.productsService.filterProducts(this.products(), this.filters()).sort((a, b) =>
      a.name.localeCompare(b.name, 'fr'),
    );
    return this.productsService.sortProducts(byName, this.sortOption());
  });

  // ---------- Pagination ----------
  /**
   * Revient à la page 1 quand un filtre ou le tri change. La source n'est pas la liste :
   * supprimer un produit ne doit pas renvoyer l'admin en page 1.
   */
  currentPage = linkedSignal({
    source: () => [this.filters(), this.sortOption()],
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
