import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CategoryForm } from './category-form';
import { Category, CategoryData } from '../../models/category';

describe('CategoryForm', () => {
  let fixture: ComponentFixture<CategoryForm>;
  let component: CategoryForm;
  let saved: CategoryData[];

  const category: Category = { id: '1', name: 'Fruits', slug: 'fruits', description: 'Fruits de saison', color: 'orange' };
  const submit = () => {
    fixture.nativeElement.querySelector('form').dispatchEvent(new Event('submit'));
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CategoryForm],
    }).compileComponents();

    fixture = TestBed.createComponent(CategoryForm);
    component = fixture.componentInstance;
    saved = [];
    component.save.subscribe((data) => saved.push(data));
    await fixture.whenStable();
  });

  it('should start empty, in creation mode, with the grey colour', () => {
    expect(component.form.getRawValue()).toEqual({ name: '', description: '', color: 'neutral' });
    expect(fixture.nativeElement.querySelector('h3').textContent).toContain('Nouvelle catégorie');
  });

  it('should require a name', () => {
    submit();
    expect(saved).toEqual([]);
    expect(fixture.nativeElement.querySelector('.field-error').textContent).toContain('obligatoire');
  });

  it('should limit the name to 20 characters', async () => {
    const input: HTMLInputElement = fixture.nativeElement.querySelector('#category-name');
    expect(input.getAttribute('maxlength')).toBe('20');

    component.form.controls.name.setValue('Herbes aromatiques');
    await fixture.whenStable();
    expect(component.form.controls.name.valid).toBe(true);
    expect(fixture.nativeElement.querySelector('#category-name-hint').textContent).toContain('18 / 20');

    component.form.controls.name.setValue('Herbes aromatiques fraîches');
    component.form.controls.name.markAsTouched();
    await fixture.whenStable();
    expect(component.form.controls.name.hasError('maxlength')).toBe(true);
    expect(fixture.nativeElement.querySelector('.field-error').textContent).toContain('20 caractères maximum');
  });

  it('should emit the trimmed data', () => {
    component.form.setValue({ name: '  Herbes ', description: ' Fraîches ', color: 'teal' });
    submit();
    expect(saved).toEqual([{ name: 'Herbes', description: 'Fraîches', color: 'teal' }]);
  });

  it('should be pre-filled in edit mode, and emptied when going back to creation', async () => {
    fixture.componentRef.setInput('category', category);
    await fixture.whenStable();
    expect(component.form.getRawValue()).toEqual({ name: 'Fruits', description: 'Fruits de saison', color: 'orange' });
    expect(fixture.nativeElement.querySelector('h3').textContent).toContain('Modifier « Fruits »');

    fixture.componentRef.setInput('category', null);
    await fixture.whenStable();
    expect(component.form.getRawValue()).toEqual({ name: '', description: '', color: 'neutral' });
  });

  it('should select the colour of the edited category and preview the tag', async () => {
    fixture.componentRef.setInput('category', category);
    await fixture.whenStable();
    const select: HTMLSelectElement = fixture.nativeElement.querySelector('#category-color');
    expect(select.value).toBe('orange');
    expect(fixture.nativeElement.querySelector('.color-field .badge').classList).toContain('badge-orange');
  });
});
