import { Component, input, output, signal } from '@angular/core';

@Component({
  imports: [],
  selector: 'app-search-bar',
  styleUrls: ['./search-bar.css', '../../shared/styles/buttons.css', '../../shared/styles/forms.css'],
  templateUrl: './search-bar.html',
})
export class SearchBar {

  /** « secondary » sur les écrans qui ont déjà un bouton principal (charte : un seul par écran) */
  variant = input<'primary' | 'secondary'>('primary');

  searchTerm = signal('');

  searchOnChange = output<string>();

  search(): void {
    this.searchOnChange.emit(this.searchTerm().trim());
  }
}
