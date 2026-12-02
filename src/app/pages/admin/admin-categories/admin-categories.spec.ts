import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { AdminCategories } from './admin-categories';
import { Category } from '../../../models/category';
import { Product } from '../../../models/product';
import { ToastService } from '../../../services/toast';
import { polyfillDialog } from '../../../../testing/dialog-polyfill';

describe('AdminCategories', () => {
  let fixture: ComponentFixture<AdminCategories>;
  let component: AdminCategories;
  let httpMock: HttpTestingController;
  let toast: ToastService;

  const url = 'http://localhost:3000/categories';
  const fruits: Category = { id: '1', name: 'Fruits', slug: 'fruits', description: 'Fruits de saison', color: 'orange' };
  const herbes: Category = { id: '4', name: 'Herbes', slug: 'herbes', description: '', color: 'teal' };
  const products = [{ id: '1', categoryId: '1' }, { id: '2', categoryId: '1' }] as Product[];

  const rows = (): HTMLTableRowElement[] => Array.from(fixture.nativeElement.querySelectorAll('tbody tr'));

  beforeEach(async () => {
    polyfillDialog();
    await TestBed.configureTestingModule({
      imports: [AdminCategories],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
    toast = TestBed.inject(ToastService);
    fixture = TestBed.createComponent(AdminCategories);
    component = fixture.componentInstance;
    fixture.detectChanges();

    httpMock.expectOne(url).flush([fruits, herbes]);
    httpMock.expectOne('http://localhost:3000/products').flush(products);
    await fixture.whenStable();
  });

  afterEach(() => httpMock.verify());

  it('should list the categories with their number of products', () => {
    expect(rows().map((row) => row.querySelector('.col-number')?.textContent?.trim())).toEqual(['2', '0']);
  });

  it('should create a category with its colour and a slug computed from its name', async () => {
    component.save({ name: 'Fruits secs', description: '', color: 'pink' });

    const request = httpMock.expectOne({ method: 'POST', url });
    expect(request.request.body).toEqual({ name: 'Fruits secs', description: '', color: 'pink', slug: 'fruits-secs' });
    request.flush({ id: '5', ...request.request.body });
    await fixture.whenStable();

    expect(rows().length).toBe(3);
  });

  it('should refuse a name that already exists', () => {
    component.save({ name: 'fruits', description: '', color: 'green' });
    httpMock.expectNone(url);
    expect(toast.toasts()[0].type).toBe('error');
  });

  it('should edit a category (name, description, colour) while keeping its slug', async () => {
    component.editedCategory.set(fruits);
    component.save({ name: 'Fruits frais', description: 'Nouveau', color: 'purple' });

    const request = httpMock.expectOne({ method: 'PUT', url: `${url}/1` });
    expect(request.request.body).toEqual({ ...fruits, name: 'Fruits frais', description: 'Nouveau', color: 'purple' });
    request.flush(request.request.body);
    await fixture.whenStable();

    expect(component.editedCategory()).toBeNull();
    expect(rows()[0].textContent).toContain('Fruits frais');
    expect(rows()[0].querySelector('.badge')?.classList).toContain('badge-purple');
  });

  describe('« Nouvelle catégorie » button', () => {
    const newButton = () =>
      Array.from(fixture.nativeElement.querySelectorAll('.section-header button') as NodeListOf<HTMLButtonElement>)
        .find((button) => button.textContent?.includes('Nouvelle catégorie'));

    it('should be hidden while the form is already in creation mode', () => {
      expect(newButton()).toBeUndefined();
    });

    it('should bring back the creation form and focus the name field', async () => {
      component.editedCategory.set(fruits);
      await fixture.whenStable();
      expect(fixture.nativeElement.querySelector('app-category-form h3').textContent).toContain('Modifier');

      newButton()!.click();
      await fixture.whenStable();

      expect(component.editedCategory()).toBeNull();
      expect(fixture.nativeElement.querySelector('app-category-form h3').textContent).toContain('Nouvelle catégorie');
      expect(document.activeElement?.id).toBe('category-name');
      expect(newButton()).toBeUndefined();
    });
  });

  it('should refuse to delete a category that still has products', () => {
    component.askDelete(fruits);
    expect(component.categoryToDelete()).toBeNull();
    expect(toast.toasts()[0].message).toContain('2 produits');
  });

  it('should delete an unused category after confirmation', async () => {
    component.askDelete(herbes);
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('dialog').open).toBe(true);

    component.deleteCategory();
    httpMock.expectOne({ method: 'DELETE', url: `${url}/4` }).flush(null);
    await fixture.whenStable();

    expect(rows().length).toBe(1);
  });
});
