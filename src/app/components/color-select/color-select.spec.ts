import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { ColorSelect } from './color-select';
import { CategoryColor } from '../../models/category';

/** Hôte de test : le composant branché sur un FormControl, comme dans CategoryForm */
@Component({
  imports: [ReactiveFormsModule, ColorSelect],
  template: `
    <span id="color-label">Couleur du tag</span>
    <app-color-select [formControl]="color" labelledBy="color-label" />
  `,
})
class Host {
  color = new FormControl<CategoryColor>('orange', { nonNullable: true });
}

describe('ColorSelect', () => {
  let fixture: ComponentFixture<Host>;
  let host: Host;

  const query = <T extends Element>(selector: string) => fixture.nativeElement.querySelector(selector) as T;
  const options = () => Array.from(fixture.nativeElement.querySelectorAll('.color-option')) as HTMLLabelElement[];
  const option = (label: string) => options().find((o) => o.textContent?.includes(label))!;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [Host] }).compileComponents();
    fixture = TestBed.createComponent(Host);
    host = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should be closed by default and show the value of the form control', () => {
    expect(query<HTMLDetailsElement>('details').open).toBe(false);
    expect(query('.color-trigger-label').textContent?.trim()).toBe('Orange');
    expect(query('.color-trigger .color-dot').classList).toContain('dot-orange');
  });

  it('should list every colour with its name and a dot of that colour', () => {
    expect(options().map((o) => o.querySelector('.color-option-label')?.textContent?.trim())).toEqual([
      'Vert', 'Orange', 'Safran', 'Rose', 'Violet', 'Bleu', 'Turquoise', 'Gris',
    ]);
    expect(option('Violet').querySelector('.color-dot')!.classList).toContain('dot-purple');
  });

  it('should check the current colour', () => {
    expect(option('Orange').querySelector('input')!.checked).toBe(true);
  });

  it('should update the form control and close when a colour is chosen', async () => {
    const details = query<HTMLDetailsElement>('details');
    details.open = true;

    option('Violet').querySelector('input')!.click();
    await fixture.whenStable();

    expect(host.color.value).toBe('purple');
    expect(host.color.touched).toBe(true);
    expect(details.open).toBe(false);
    expect(query('.color-trigger-label').textContent?.trim()).toBe('Violet');
  });

  it('should follow a value set by code (form reset)', async () => {
    host.color.setValue('teal');
    await fixture.whenStable();
    expect(query('.color-trigger-label').textContent?.trim()).toBe('Turquoise');
  });

  it('should close when clicking outside or pressing Escape', () => {
    const details = query<HTMLDetailsElement>('details');
    details.open = true;
    document.body.click();
    expect(details.open).toBe(false);

    details.open = true;
    details.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(details.open).toBe(false);
  });

  it('should be named by the parent label and the chosen colour', () => {
    const ids = query('summary').getAttribute('aria-labelledby')!.split(' ');
    expect(ids[0]).toBe('color-label');
    expect(document.getElementById(ids[1])?.textContent?.trim()).toBe('Orange');
  });
});
