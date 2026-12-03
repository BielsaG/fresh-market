import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { CategoriesService } from './categories';
import { Category } from '../models/category';

describe('CategoriesService', () => {
  let service: CategoriesService;
  let httpMock: HttpTestingController;

  const category: Category = { id: '4', name: 'Herbes', slug: 'herbes', description: 'Herbes fraîches', color: 'teal' };
  const url = 'http://localhost:3000/categories';

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(CategoriesService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should add a category', () => {
    const { id, ...data } = category;
    service.addCategory(data).subscribe();
    const request = httpMock.expectOne(url);
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(data);
    request.flush(category);
  });

  it('should update a category', () => {
    service.updateCategory(category).subscribe();
    const request = httpMock.expectOne(`${url}/4`);
    expect(request.request.method).toBe('PUT');
    request.flush(category);
  });

  it('should delete a category', () => {
    service.deleteCategory('4').subscribe();
    const request = httpMock.expectOne(`${url}/4`);
    expect(request.request.method).toBe('DELETE');
    request.flush(null);
  });

  it('should build a slug from a category name', () => {
    expect(service.toSlug('  Fruits secs & Noix ')).toBe('fruits-secs-noix');
    expect(service.toSlug('Épices')).toBe('epices');
  });
});
