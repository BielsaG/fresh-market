import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Category } from '../models/category';

@Injectable({
  providedIn: 'root',
})
export class CategoriesService {
  private http = inject(HttpClient);

  private apiUrl = 'http://localhost:3000/categories';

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
}
