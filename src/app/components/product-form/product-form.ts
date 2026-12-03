import { Component, computed, effect, input, output } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { LucideImage, LucideSave } from '@lucide/angular';
import { FieldError } from '../field-error/field-error';
import { Dropdown } from '../dropdown/dropdown';
import { Category } from '../../models/category';
import { PRODUCT_UNITS, Product, ProductData } from '../../models/product';

/**
 * Formulaire produit UNIQUE, utilisé pour l'ajout ET la modification (exigence du sujet).
 * - sans [product] : formulaire vide → ajout
 * - avec [product] : champs pré-remplis → modification
 * Il ne parle pas au serveur : il émet les données, la page décide quoi en faire.
 */
@Component({
  imports: [ReactiveFormsModule, FieldError, Dropdown, LucideImage, LucideSave],
  selector: 'app-product-form',
  // Le CSS du composant en dernier : il complète / surcharge les styles partagés
  styleUrl: './product-form.css',
  templateUrl: './product-form.html',
})
export class ProductForm {
  product = input<Product | null>(null);

  categories = input.required<Category[]>();

  submitting = input(false);

  save = output<ProductData>();

  cancel = output<void>();

  /** Choix des menus déroulants du formulaire */
  categoryOptions = computed(() =>
    this.categories().map((category) => ({ value: category.id, label: category.name, color: category.color })),
  );

  readonly unitOptions = PRODUCT_UNITS.map((unit) => ({ value: unit, label: unit }));

  isEdit = computed(() => this.product() !== null);

  form = new FormGroup({
    name: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(2)] }),
    description: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(10), Validators.maxLength(300)],
    }),
    image: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(/^https?:\/\/\S+$/)],
    }),
    categoryId: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    origin: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    price: new FormControl<number | null>(null, [Validators.required, Validators.min(0.01)]),
    unit: new FormControl<string>(PRODUCT_UNITS[0], { nonNullable: true, validators: [Validators.required] }),
    stock: new FormControl<number | null>(0, [Validators.required, Validators.min(0), Validators.pattern(/^\d+$/)]),
  });

  constructor() {
    // Mode modification : on pré-remplit dès que le produit est connu
    effect(() => {
      const product = this.product();
      if (product) {
        this.form.patchValue(product);
      }
    });
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { price, stock, ...rest } = this.form.getRawValue();
    this.save.emit({
      ...rest,
      name: rest.name.trim(),
      description: rest.description.trim(),
      origin: rest.origin.trim(),
      price: Number(price),
      stock: Number(stock),
    });
  }
}
