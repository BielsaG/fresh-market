import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SortSelect } from './sort-select';
import { SortOption } from '../../models/product';

describe('SortSelect', () => {
  let fixture: ComponentFixture<SortSelect>;
  let select: HTMLSelectElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [SortSelect] }).compileComponents();
    fixture = TestBed.createComponent(SortSelect);
    await fixture.whenStable();
    select = fixture.nativeElement.querySelector('select');
  });

  it('should offer the default order and both price orders', () => {
    const labels = Array.from(select.options).map((option) => option.textContent?.trim());
    expect(labels).toEqual(['Par défaut', 'Prix croissant', 'Prix décroissant']);
  });

  it('should be labelled « Trier »', () => {
    expect(fixture.nativeElement.querySelector('label[for="sort"]').textContent).toContain('Trier');
  });

  it('should show the sort chosen by the parent', async () => {
    fixture.componentRef.setInput('value', 'price-desc');
    await fixture.whenStable();
    expect(select.value).toBe('price-desc');
  });

  it('should emit the chosen sort', () => {
    let emitted: SortOption | undefined;
    fixture.componentInstance.sortChange.subscribe((value) => (emitted = value));

    select.value = 'price-asc';
    select.dispatchEvent(new Event('change'));
    expect(emitted).toBe('price-asc');
  });
});
