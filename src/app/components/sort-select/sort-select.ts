import { Component, input, output } from '@angular/core';
import { LucideArrowDownUp } from '@lucide/angular';
import { SortOption } from '../../models/product';

/** Liste « Trier » du catalogue et de l'admin (le parent garde le tri choisi) */
@Component({
  imports: [LucideArrowDownUp],
  selector: 'app-sort-select',
  styleUrl: './sort-select.css',
  templateUrl: './sort-select.html',
})
export class SortSelect {
  value = input<SortOption>('');

  sortChange = output<SortOption>();

  readonly options: { value: SortOption; label: string }[] = [
    { value: '', label: 'Par défaut' },
    { value: 'price-asc', label: 'Prix croissant' },
    { value: 'price-desc', label: 'Prix décroissant' },
  ];

  onChange(select: HTMLSelectElement): void {
    this.sortChange.emit(select.value as SortOption);
  }
}
