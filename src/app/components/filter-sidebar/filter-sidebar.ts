import { Component, computed, input, output, signal } from '@angular/core';
import { Category } from '../../models/category';
import { FormsModule } from '@angular/forms';
import { PriceRange } from '../../models/price-range';

@Component({
  imports: [FormsModule],
  selector: 'app-filter-sidebar',
  styleUrls: ['./filter-sidebar.css', '../../shared/styles/buttons.css', '../../shared/styles/forms.css'],
  templateUrl: './filter-sidebar.html',
})
export class FilterSidebar {
  
  categories = input.required<Category[]>();

  categoriesOnChange = output<string[]>();

  selectedCategoryIds = signal<string[]>([]);

  selectedAvailability = signal<boolean | null>(null);

  availabilityOnChange = output<boolean | null>();

  priceMin = signal<number | null>(null);

  priceMax = signal<number | null>(null);

  priceOnChange = output<PriceRange>();

  isPriceRangeInvalid = computed(() => {
    const min = this.priceMin();
    const max = this.priceMax();
    return min !== null && max !== null && min > max;
  });

  getProductsByCategory(categoryId: string, checked: boolean): void {
    this.selectedCategoryIds.update((ids) =>
      checked
        ? [...ids, categoryId]
        : ids.filter((id) => id !== categoryId)
    );
  }

  applyFilters() {
    this.categoriesOnChange.emit(this.selectedCategoryIds());
    this.availabilityOnChange.emit(this.selectedAvailability());
    this.priceOnChange.emit({ min: this.priceMin(), max: this.priceMax() });
  }

  resetFilters() {
    this.selectedCategoryIds.set([]);
    this.categoriesOnChange.emit([]);
    this.selectedAvailability.set(null);
    this.availabilityOnChange.emit(null);
    this.priceMin.set(null);
    this.priceMax.set(null);
    this.priceOnChange.emit({ min: null, max: null });
  }
}
