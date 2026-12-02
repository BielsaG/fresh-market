import { Component, computed, inject, OnInit, signal, viewChild } from '@angular/core';
import { forkJoin } from 'rxjs';
import { LucidePencil, LucidePlus, LucideTrash2 } from '@lucide/angular';
import { CategoryForm } from '../../../components/category-form/category-form';
import { ConfirmDialog } from '../../../components/confirm-dialog/confirm-dialog';
import { Category, CategoryData } from '../../../models/category';
import { Product } from '../../../models/product';
import { CategoriesService } from '../../../services/categories';
import { ProductsService } from '../../../services/products';
import { ToastService } from '../../../services/toast';
import { slugify } from '../../../shared/utils/slugify';

@Component({
  imports: [CategoryForm, ConfirmDialog, LucidePencil, LucidePlus, LucideTrash2],
  selector: 'app-admin-categories',
  styleUrls: [
    '../../../shared/styles/badges.css',
    '../../../shared/styles/buttons.css',
    '../../../shared/styles/admin-table.css',
    './admin-categories.css',
  ],
  templateUrl: './admin-categories.html',
})
export class AdminCategories implements OnInit {
  private categoriesService = inject(CategoriesService);

  private productsService = inject(ProductsService);

  private toast = inject(ToastService);

  categories = signal<Category[]>([]);

  products = signal<Product[]>([]);

  loading = signal(true);

  loadError = signal(false);

  /** null = le formulaire est en mode ajout */
  editedCategory = signal<Category | null>(null);

  saving = signal(false);

  categoryToDelete = signal<Category | null>(null);

  deleting = signal(false);

  /** undefined tant que la liste charge (le formulaire n'est pas encore affiché) */
  private categoryForm = viewChild(CategoryForm);

  /** Nombre de produits par catégorie : une catégorie utilisée ne peut pas être supprimée */
  productCounts = computed(() => {
    const counts = new Map<string, number>();
    for (const product of this.products()) {
      counts.set(product.categoryId, (counts.get(product.categoryId) ?? 0) + 1);
    }
    return counts;
  });

  ngOnInit(): void {
    forkJoin({
      categories: this.categoriesService.getCategories(),
      products: this.productsService.getProducts(),
    }).subscribe({
      next: ({ categories, products }) => {
        this.categories.set(categories);
        this.products.set(products);
        this.loading.set(false);
      },
      error: () => {
        this.loadError.set(true);
        this.loading.set(false);
      },
    });
  }

  /** Quitte la modification en cours et repasse le formulaire en mode création */
  startCreation(): void {
    this.editedCategory.set(null);
    this.categoryForm()?.focus();
  }

  save(data: CategoryData): void {
    const edited = this.editedCategory();
    const slug = edited?.slug ?? slugify(data.name); // identifiant stable : il ne change pas à la modification

    const duplicate = this.categories().some(
      (category) => category.id !== edited?.id && slugify(category.name) === slugify(data.name),
    );
    if (duplicate) {
      this.toast.error(`Une catégorie « ${data.name} » existe déjà.`);
      return;
    }

    this.saving.set(true);
    const request = edited
      ? this.categoriesService.updateCategory({ ...edited, ...data })
      : this.categoriesService.addCategory({ ...data, slug });

    request.subscribe({
      next: (saved) => {
        this.categories.update((categories) =>
          edited ? categories.map((c) => (c.id === saved.id ? saved : c)) : [...categories, saved],
        );
        this.toast.success(edited ? `« ${saved.name} » a été modifiée.` : `« ${saved.name} » a été ajoutée.`);
        this.saving.set(false);
        this.editedCategory.set(null);
      },
      error: () => {
        this.saving.set(false);
        this.toast.error("L'enregistrement a échoué. Vérifiez que json-server est lancé.");
      },
    });
  }

  askDelete(category: Category): void {
    const count = this.productCounts().get(category.id) ?? 0;
    if (count > 0) {
      this.toast.error(
        `Impossible de supprimer « ${category.name} » : ${count} produit${count > 1 ? 's l’utilisent' : ' l’utilise'}. Changez d'abord leur catégorie.`,
      );
      return;
    }
    this.categoryToDelete.set(category);
  }

  deleteCategory(): void {
    const category = this.categoryToDelete();
    if (!category) {
      return;
    }

    this.deleting.set(true);
    this.categoriesService.deleteCategory(category.id).subscribe({
      next: () => {
        this.categories.update((categories) => categories.filter((c) => c.id !== category.id));
        if (this.editedCategory()?.id === category.id) {
          this.editedCategory.set(null);
        }
        this.toast.success(`« ${category.name} » a été supprimée.`);
        this.closeDeleteDialog();
      },
      error: () => {
        this.toast.error(`Impossible de supprimer « ${category.name} ».`);
        this.closeDeleteDialog();
      },
    });
  }

  closeDeleteDialog(): void {
    this.deleting.set(false);
    this.categoryToDelete.set(null);
  }
}
