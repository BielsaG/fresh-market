import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ChipGroup, ChipOption } from './chip-group';

describe('ChipGroup', () => {
  let fixture: ComponentFixture<ChipGroup>;
  let component: ChipGroup;

  const options: ChipOption[] = [
    { value: '', label: 'Toutes', count: 36 },
    { value: '1', label: 'Fruits', count: 12, tone: 'fruits' },
    { value: '3', label: 'Épices', count: 0, tone: 'epices' },
  ];

  const chips = (): HTMLButtonElement[] => Array.from(fixture.nativeElement.querySelectorAll('.chip'));

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ChipGroup],
    }).compileComponents();

    fixture = TestBed.createComponent(ChipGroup);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('label', 'Catégorie');
    fixture.componentRef.setInput('options', options);
    fixture.componentRef.setInput('selected', '');
    await fixture.whenStable();
  });

  it('should display each option with its count', () => {
    expect(chips().map((chip) => chip.textContent?.replace(/\s+/g, ' ').trim())).toEqual([
      'Toutes 36',
      'Fruits 12',
      'Épices 0',
    ]);
  });

  it('should mark only the selected option as pressed', () => {
    expect(chips().map((chip) => chip.getAttribute('aria-pressed'))).toEqual(['true', 'false', 'false']);
  });

  it('should add the tone class for the colour', () => {
    expect(chips()[1].classList).toContain('chip-fruits');
  });

  it('should update the selection on click (two-way binding)', async () => {
    const changes: string[] = [];
    component.selected.subscribe((value) => changes.push(value));

    chips()[1].click();
    await fixture.whenStable();

    expect(changes).toEqual(['1']);
    expect(chips()[1].getAttribute('aria-pressed')).toBe('true');
  });

  it('should label the group for screen readers', () => {
    const group: HTMLElement = fixture.nativeElement.querySelector('[role="group"]');
    const labelId = group.getAttribute('aria-labelledby')!;
    expect(fixture.nativeElement.querySelector(`#${labelId}`).textContent).toBe('Catégorie');
  });
});
