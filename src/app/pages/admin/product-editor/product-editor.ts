import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { forkJoin, Observable, of } from 'rxjs';
import { BackLink } from '../../../components/back-link/back-link';
import { ProductForm } from '../../../components/product-form/product-form';
import { Product, ProductData } from '../../../models/product';
import { Category } from '../../../models/category';
import { ProductsService } from '../../../services/products';
import { CategoriesService } from '../../../services/categories';
import { ToastService } from '../../../services/toast';

/**
 * Page « ajouter » ET « modifier » un produit :
 *   /admin/products/new       → pas d'id  → ajout
 *   /admin/products/:id/edit  → id        → modification
 * Le formulaire lui-même est le composant réutilisable <app-product-form>.
 */
@Component({
  imports: [BackLink, ProductForm],
  selector: 'app-product-editor',
  styleUrls: ['../../../shared/styles/admin-table.css', './product-editor.css'],
  templateUrl: './product-editor.html',
})
export class ProductEditor implements OnInit {
  private route = inject(ActivatedRoute);

  private router = inject(Router);

  private productsService = inject(ProductsService);

  private categoriesService = inject(CategoriesService);

  private toast = inject(ToastService);

  readonly productId = this.route.snapshot.paramMap.get('id');

  readonly isEdit = this.productId !== null;

  product = signal<Product | null>(null);

  categories = signal<Category[]>([]);

  loading = signal(true);

  notFound = signal(false);

  saving = signal(false);

  ngOnInit(): void {
    forkJoin({
      categories: this.categoriesService.getCategories(),
      product: this.productId ? this.productsService.getProductById(this.productId) : of(null),
    }).subscribe({
      next: ({ categories, product }) => {
        this.categories.set(categories);
        this.product.set(product);
        this.loading.set(false);
      },
      error: () => {
        this.notFound.set(true);
        this.loading.set(false);
      },
    });
  }

  save(data: ProductData): void {
    this.saving.set(true);

    const request: Observable<Product> = this.productId
      ? this.productsService.updateProduct({ id: this.productId, ...data })
      : this.productsService.addProduct(data);

    request.subscribe({
      next: (product) => {
        this.toast.success(
          this.isEdit ? `« ${product.name} » a été modifié.` : `« ${product.name} » a été ajouté au catalogue.`,
        );
        this.backToList();
      },
      error: () => {
        this.saving.set(false);
        this.toast.error("L'enregistrement a échoué. Vérifiez que json-server est lancé.");
      },
    });
  }

  backToList(): void {
    this.router.navigate(['/admin/products']);
  }
}
