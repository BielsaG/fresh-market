import { inject, Injectable } from '@angular/core';
import { Product, ProductFilters, SortOption } from '../models/product';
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

    /** Produits qui respectent TOUS les critères (utilisé par le catalogue et l'admin) */
    filterProducts(products: Product[], filters: ProductFilters): Product[] {
        const term = filters.search.trim().toLowerCase();
        const { categoryIds, availability } = filters;
        const { min, max } = filters.price;

        return products.filter((product) => {
            const matchesSearch = product.name.toLowerCase().includes(term);
            const matchesCategory = categoryIds.length === 0 || categoryIds.includes(product.categoryId);
            const matchesAvailability =
                availability === null || (availability ? product.stock > 0 : product.stock <= 0);
            const matchesPrice = (min === null || product.price >= min) && (max === null || product.price <= max);
            return matchesSearch && matchesCategory && matchesAvailability && matchesPrice;
        });
    }

    /** Nouvelle liste triée par prix (on trie une copie : sort() modifie le tableau) */
    sortProducts(products: Product[], option: SortOption): Product[] {
        const sorted = [...products];
        if (option === 'price-asc') {
            return sorted.sort((a, b) => a.price - b.price);
        }
        if (option === 'price-desc') {
            return sorted.sort((a, b) => b.price - a.price);
        }
        return sorted;
    }
}
