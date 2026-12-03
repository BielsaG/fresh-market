import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProductForm } from './product-form';
import { Product, ProductData } from '../../models/product';
import { Category } from '../../models/category';

describe('ProductForm', () => {
  let fixture: ComponentFixture<ProductForm>;
  let component: ProductForm;
  let saved: ProductData[];

  const categories: Category[] = [
    { id: '1', name: 'Fruits', slug: 'fruits', description: '', color: 'orange' },
    { id: '2', name: 'Légumes', slug: 'legumes', description: '', color: 'green' },
  ];

  const product: Product = {
    id: '9',
    name: 'Pomme Golden',
    description: 'Pomme sucrée et croquante.',
    image: 'https://exemple.fr/pomme.png',
    categoryId: '1',
    origin: 'France',
    price: 2.9,
    unit: 'kg',
    stock: 120,
  };

  const { id, ...validData } = product;

  const element = <T extends Element = HTMLElement>(selector: string): T =>
    fixture.nativeElement.querySelector(selector) as T;

  const submit = () => {
    element<HTMLFormElement>('form').dispatchEvent(new Event('submit'));
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductForm],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductForm);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('categories', categories);
    saved = [];
    component.save.subscribe((data) => saved.push(data));
    await fixture.whenStable();
  });

  describe('creation mode', () => {
    it('should start empty with the "add" label', () => {
      expect(component.isEdit()).toBe(false);
      expect(component.form.controls.name.value).toBe('');
      expect(element('button[type="submit"]').textContent).toContain('Ajouter le produit');
    });

    it('should list the categories in the dropdown', async () => {
      element<HTMLButtonElement>('#categoryId').click();
      await fixture.whenStable();
      const options = Array.from(fixture.nativeElement.querySelectorAll('[role="option"]')) as HTMLElement[];
      expect(options.map((option) => option.textContent?.trim())).toEqual(['Fruits', 'Légumes']);
    });

    it('should not emit while the form is invalid, and show the errors', () => {
      submit();
      expect(saved).toEqual([]);
      expect(fixture.nativeElement.querySelectorAll('.field-error').length).toBeGreaterThan(0);
    });

    it('should emit the data with numbers for price and stock', () => {
      component.form.setValue({ ...validData, price: '2.9' as unknown as number, stock: 120 });
      submit();
      expect(saved).toEqual([validData]);
      expect(typeof saved[0].price).toBe('number');
    });
  });

  describe('validation', () => {
    const errorOf = (name: keyof typeof component.form.controls) => {
      component.form.controls[name].markAsTouched();
      fixture.detectChanges();
      return component.form.controls[name].errors;
    };

    it('should refuse a price of 0 or less', () => {
      component.form.controls.price.setValue(0);
      expect(errorOf('price')).toHaveProperty('min');
    });

    it('should refuse a negative or decimal stock', () => {
      component.form.controls.stock.setValue(-1);
      expect(errorOf('stock')).toHaveProperty('min');
      component.form.controls.stock.setValue(2.5);
      expect(errorOf('stock')).toHaveProperty('pattern');
    });

    it('should require an http(s) image URL', () => {
      component.form.controls.image.setValue('pomme.png');
      expect(errorOf('image')).toHaveProperty('pattern');
    });
  });

  describe('edit mode', () => {
    beforeEach(async () => {
      fixture.componentRef.setInput('product', product);
      await fixture.whenStable();
    });

    it('should be pre-filled with the product', () => {
      expect(component.form.getRawValue()).toEqual(validData);
      expect(element('button[type="submit"]').textContent).toContain('Enregistrer les modifications');
    });

    it('should show a preview of the image', () => {
      expect(element<HTMLImageElement>('.image-preview img').getAttribute('src')).toBe(product.image);
    });

    it('should emit the modified data', () => {
      component.form.controls.stock.setValue(80);
      submit();
      expect(saved).toEqual([{ ...validData, stock: 80 }]);
    });
  });

  it('should emit cancel', () => {
    let cancelled = false;
    component.cancel.subscribe(() => (cancelled = true));
    element<HTMLButtonElement>('.btn-secondary').click();
    expect(cancelled).toBe(true);
  });

  it('should disable the submit button while saving', async () => {
    fixture.componentRef.setInput('submitting', true);
    await fixture.whenStable();
    expect(element<HTMLButtonElement>('button[type="submit"]').disabled).toBe(true);
  });

  it('should link to TheMealDB to find a product image', () => {
    const link: HTMLAnchorElement = fixture.nativeElement.querySelector('#image-hint a');
    expect(link.getAttribute('href')).toBe('https://www.themealdb.com/');
    expect(link.getAttribute('target')).toBe('_blank');
    expect(link.getAttribute('rel')).toBe('noopener');
  });
});
