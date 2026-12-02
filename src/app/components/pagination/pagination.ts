import { Component, computed, input, output } from '@angular/core';
import { LucideChevronLeft, LucideChevronRight } from '@lucide/angular';

@Component({
  imports: [LucideChevronLeft, LucideChevronRight],
  selector: 'app-pagination',
  styleUrl: './pagination.css',
  templateUrl: './pagination.html',
})
export class Pagination {
  currentPage = input.required<number>();

  totalPages = input.required<number>();

  pageChange = output<number>();

  pages = computed(() => Array.from({ length: this.totalPages() }, (_, index) => index + 1));

  goToPage(page: number): void {
    if (page < 1 || page > this.totalPages() || page === this.currentPage()) {
      return;
    }
    this.pageChange.emit(page);
  }
}
