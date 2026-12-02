import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FilterSidebar } from './filter-sidebar';
import { PriceRange } from '../../models/price-range';

describe('FilterSidebar', () => {
  let component: FilterSidebar;
  let fixture: ComponentFixture<FilterSidebar>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FilterSidebar],
    }).compileComponents();

    fixture = TestBed.createComponent(FilterSidebar);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('categories', []);
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('price filter', () => {
    const applyButton = (): HTMLButtonElement =>
      fixture.nativeElement.querySelector('.btn-primary');

    it('should emit the price range when applying the filters', () => {
      const emitted: PriceRange[] = [];
      component.priceOnChange.subscribe((range) => emitted.push(range));

      component.priceMin.set(2);
      component.priceMax.set(5);
      component.applyFilters();

      expect(emitted).toEqual([{ min: 2, max: 5 }]);
    });

    it('should flag a minimum greater than the maximum', async () => {
      component.priceMin.set(10);
      component.priceMax.set(3);
      await fixture.whenStable();

      expect(fixture.nativeElement.querySelector('.price-filter').classList).toContain('invalid');
      expect(fixture.nativeElement.querySelector('.field-error')).not.toBeNull();
      expect(applyButton().disabled).toBe(true);
    });

    it('should accept a range with only one bound', async () => {
      component.priceMax.set(3);
      await fixture.whenStable();

      expect(component.isPriceRangeInvalid()).toBe(false);
      expect(fixture.nativeElement.querySelector('.field-error')).toBeNull();
    });

    it('should clear the price range on reset', () => {
      const emitted: PriceRange[] = [];
      component.priceOnChange.subscribe((range) => emitted.push(range));
      component.priceMin.set(2);

      component.resetFilters();

      expect(component.priceMin()).toBeNull();
      expect(emitted).toEqual([{ min: null, max: null }]);
    });
  });
});
