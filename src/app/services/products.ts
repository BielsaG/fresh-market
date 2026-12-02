import { inject, Injectable, Service } from '@angular/core';
import { Product } from '../models/product';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';

@Injectable({
    providedIn: 'root'
})
export class ProductsService {
    private http = inject(HttpClient);

    private apiUrl = `${environment.apiUrl}/products`;

    getProducts() {
        return this.http.get<Product[]>(this.apiUrl);
    }

    getProductById(productId: string) {
        const url = `${this.apiUrl}/${productId}`;
        return this.http.get<Product>(url);
    }

    getProductsByCategory(categoryId: string) {
        const url = `${this.apiUrl}?categoryId=${categoryId}`;
        return this.http.get<Product[]>(url);
    }

    addProduct(product: Omit<Product, 'id'>) {
        return this.http.post<Product>(this.apiUrl, product);
    }

    updateProduct(product: Product) {
        const url = `${this.apiUrl}/${product.id}`;
        return this.http.put<Product>(url, product);
    }

    deleteProduct(productId: string) {
        const url = `${this.apiUrl}/${productId}`;
        return this.http.delete<void>(url);
    }
}
