import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SortDropdown } from './sort-dropdown';

describe('SortDropdown', () => {
  let component: SortDropdown;
  let fixture: ComponentFixture<SortDropdown>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SortDropdown],
    }).compileComponents();

    fixture = TestBed.createComponent(SortDropdown);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should be closed by default', () => {
    const details: HTMLDetailsElement = fixture.nativeElement.querySelector('details');
    expect(details.open).toBe(false);
  });

  it('should offer the three sort options', () => {
    const radios: HTMLInputElement[] = Array.from(
      fixture.nativeElement.querySelectorAll('input[type="radio"][name="sort"]'),
    );
    expect(radios.map((radio) => radio.value)).toEqual(['', 'price-asc', 'price-desc']);
  });

  it('should have exactly one option checked', () => {
    const checked = fixture.nativeElement.querySelectorAll('input[type="radio"]:checked');
    expect(checked.length).toBe(1);
  });

  it('should render an icon for each option', () => {
    const options: HTMLElement[] = Array.from(
      fixture.nativeElement.querySelectorAll('.sort-option'),
    );
    expect(options.every((option) => option.querySelector('svg.sort-option-icon'))).toBe(true);
  });

  it('should display the label of the selected option', async () => {
    fixture.componentRef.setInput('value', 'price-desc');
    await fixture.whenStable();
    const label: HTMLElement = fixture.nativeElement.querySelector('.sort-trigger-value');
    expect(label.textContent?.trim()).toBe('Prix décroissant');
  });

  it('should emit the chosen option and close the menu', () => {
    const emitted: string[] = [];
    component.sortChange.subscribe((option) => emitted.push(option));
    const details: HTMLDetailsElement = fixture.nativeElement.querySelector('details');
    details.open = true;

    const radio: HTMLInputElement = fixture.nativeElement.querySelector('input[value="price-asc"]');
    radio.click();

    expect(emitted).toEqual(['price-asc']);
    expect(details.open).toBe(false);
  });

  it('should close when clicking outside', () => {
    const details: HTMLDetailsElement = fixture.nativeElement.querySelector('details');
    details.open = true;
    document.body.click();
    expect(details.open).toBe(false);
  });
});
