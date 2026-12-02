import { Component, computed, effect, ElementRef, input, output, viewChild } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { LucideSave } from '@lucide/angular';
import { FieldError } from '../field-error/field-error';
import { ColorSelect } from '../color-select/color-select';
import { Category, CATEGORY_NAME_MAX_LENGTH, CategoryColor, CategoryData } from '../../models/category';

const DEFAULT_COLOR: CategoryColor = 'neutral';

/**
 * Formulaire catégorie, même principe que ProductForm :
 * sans [category] → ajout ; avec [category] → modification.
 */
@Component({
  imports: [ReactiveFormsModule, FieldError, ColorSelect, LucideSave],
  selector: 'app-category-form',
  styleUrls: [
    '../../shared/styles/forms.css',
    '../../shared/styles/buttons.css',
    './category-form.css',
  ],
  templateUrl: './category-form.html',
})
export class CategoryForm {
  category = input<Category | null>(null);

  submitting = input(false);

  save = output<CategoryData>();

  cancel = output<void>();

  isEdit = computed(() => this.category() !== null);

  readonly nameMaxLength = CATEGORY_NAME_MAX_LENGTH;

  private nameInput = viewChild.required<ElementRef<HTMLInputElement>>('nameInput');

  form = new FormGroup({
    name: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(2), Validators.maxLength(CATEGORY_NAME_MAX_LENGTH)],
    }),
    description: new FormControl('', { nonNullable: true, validators: [Validators.maxLength(200)] }),
    color: new FormControl<CategoryColor>(DEFAULT_COLOR, { nonNullable: true }),
  });

  constructor() {
    // Changer de catégorie à modifier (ou revenir en ajout) remet le formulaire à jour
    effect(() => {
      const category = this.category();
      this.form.reset({
        name: category?.name ?? '',
        description: category?.description ?? '',
        // Catégorie enregistrée avant l'ajout des couleurs : gris par défaut
        color: category?.color ?? DEFAULT_COLOR,
      });
    });
  }

  /** Place le curseur dans le champ Nom (le parent l'appelle via le bouton « Nouvelle catégorie ») */
  focus(): void {
    this.nameInput().nativeElement.focus();
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { name, description, color } = this.form.getRawValue();
    this.save.emit({ name: name.trim(), description: description.trim(), color });
  }
}
