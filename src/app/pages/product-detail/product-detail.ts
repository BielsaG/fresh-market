import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import {
  LucideCheck,
  LucideMapPin,
  LucideMinus,
  LucidePencil,
  LucidePlus,
  LucideShoppingBasket,
} from '@lucide/angular';
import { ProductsService } from '../../services/products';
import { CategoriesService } from '../../services/categories';
import { Product } from '../../models/product';
import { Category } from '../../models/category';
import { CartService } from '../../services/cart';
import { AuthService } from '../../services/auth';
import { BackLink } from '../../components/back-link/back-link';

@Component({
  imports: [
    BackLink,
    CurrencyPipe,
    FormsModule,
    RouterLink,
    LucideCheck,
    LucideMapPin,
    LucideMinus,
    LucidePencil,
    LucidePlus,
    LucideShoppingBasket,
  ],
  selector: 'app-product-detail',
  styleUrls: [
    './product-detail.css',
    '../../shared/styles/badges.css',
    '../../shared/styles/buttons.css',
    '../../shared/styles/stock.css',
    '../../shared/styles/quantity.css',
  ],
  templateUrl: './product-detail.html',
})
export class ProductDetail implements OnInit {
  private route = inject(ActivatedRoute);

  private productsService = inject(ProductsService);

  private categoriesService = inject(CategoriesService);

  private cartService = inject(CartService);

  private feedbackTimer?: ReturnType<typeof setTimeout>;

  product = signal<Product | null>(null);

  category = signal<Category | null>(null);

  notFound = signal(false);

  /** L'admin gère le catalogue : il voit « Modifier » au lieu du bloc d'achat */
  isAdmin = inject(AuthService).isAdmin;

  quantity = signal(1);

  /** Passe à true quelques instants après un ajout, pour afficher la confirmation */
  justAdded = signal(false);

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.feedbackTimer));
  }

  ngOnInit(): void {
    // L'id vient de l'URL : /products/:id (voir app.routes.ts)
    const id = this.route.snapshot.paramMap.get('id');

    if (!id) {
      this.notFound.set(true);
      return;
    }

    this.productsService.getProductById(id).subscribe({
      next: (product) => {
        this.product.set(product);
        // Une fois le produit reçu, on connaît son categoryId : on charge la catégorie
        this.categoriesService
          .getCategoryById(product.categoryId)
          .subscribe((category) => this.category.set(category));
      },
      // json-server répond 404 si l'id n'existe pas
      error: () => this.notFound.set(true),
    });
  }

  /** Quantité encore ajoutable : stock moins ce qui est déjà dans le panier */
  maxQuantity(): number {
    const product = this.product();
    if (!product) {
      return 0;
    }
    return Math.max(product.stock - this.cartService.quantityOf(product.id), 0);
  }

  decrease(): void {
    this.setQuantity(this.quantity() - 1);
  }

  increase(): void {
    this.setQuantity(this.quantity() + 1);
  }

  /** Garde la quantité entre 1 et le maximum ajoutable */
  setQuantity(value: number | null): void {
    const max = Math.max(this.maxQuantity(), 1);
    const quantity = Number.isFinite(value) ? Math.trunc(value as number) : 1;
    this.quantity.set(Math.min(Math.max(quantity, 1), max));
  }

  addToCart(): void {
    const product = this.product();
    if (!product || this.maxQuantity() === 0) {
      return;
    }

    this.cartService.add(product, this.quantity());
    this.quantity.set(1);
    this.justAdded.set(true);
    clearTimeout(this.feedbackTimer);
    this.feedbackTimer = setTimeout(() => this.justAdded.set(false), 2500);
  }
}
