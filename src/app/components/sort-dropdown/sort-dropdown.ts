import { Component, computed, ElementRef, inject, input, output, viewChild } from '@angular/core';
import {
  LucideArrowDownUp,
  LucideArrowDownWideNarrow,
  LucideArrowUpNarrowWide,
  LucideCheck,
  LucideChevronDown,
} from '@lucide/angular';

import { SortOption } from '../../shared/utils/sort-products';

const SORT_LABELS: Record<SortOption, string> = {
  '': 'Par défaut',
  'price-asc': 'Prix croissant',
  'price-desc': 'Prix décroissant',
};

@Component({
  imports: [
    LucideArrowDownUp,
    LucideArrowDownWideNarrow,
    LucideArrowUpNarrowWide,
    LucideCheck,
    LucideChevronDown,
  ],
  selector: 'app-sort-dropdown',
  styleUrl: './sort-dropdown.css',
  templateUrl: './sort-dropdown.html',
  host: {
    '(document:click)': 'closeOnOutsideClick($event)',
    '(keydown.escape)': 'close()',
  },
})
export class SortDropdown {
  private host = inject(ElementRef<HTMLElement>);

  private menu = viewChild.required<ElementRef<HTMLDetailsElement>>('menu');

  value = input<SortOption>('');

  sortChange = output<SortOption>();

  label = computed(() => SORT_LABELS[this.value()]);

  select(option: SortOption): void {
    this.sortChange.emit(option);
    this.close();
  }

  close(): void {
    this.menu().nativeElement.open = false;
  }

  closeOnOutsideClick(event: MouseEvent): void {
    if (!this.host.nativeElement.contains(event.target as Node)) {
      this.close();
    }
  }
}
