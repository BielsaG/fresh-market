import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Category } from '../models/category';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class CategoriesService {
  private http = inject(HttpClient);

  private apiUrl = `${environment.apiUrl}/categories`;

  getCategories() {
    return this.http.get<Category[]>(this.apiUrl);
  }

  getCategoryById(categoryId: string) {
    const url = `${this.apiUrl}/${categoryId}`;
    return this.http.get<Category>(url);
  }

  addCategory(category: Omit<Category, 'id'>) {
    return this.http.post<Category>(this.apiUrl, category);
  }

  updateCategory(category: Category) {
    const url = `${this.apiUrl}/${category.id}`;
    return this.http.put<Category>(url, category);
  }

  deleteCategory(categoryId: string) {
    const url = `${this.apiUrl}/${categoryId}`;
    return this.http.delete<void>(url);
  }

  /** « Fruits secs & noix » → « fruits-secs-noix » (identifiant lisible, détection des doublons) */
  toSlug(name: string): string {
    return name
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '') // retire les accents
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-') // tout ce qui n'est pas lettre/chiffre → tiret
      .replace(/^-+|-+$/g, ''); // pas de tiret au début ni à la fin
  }
}
