import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Dropdown, DropdownOption } from './dropdown';

type Fruit = '' | 'pomme' | 'kiwi';

const options: DropdownOption<Fruit>[] = [
  { value: '', label: 'Tous les fruits' },
  { value: 'pomme', label: 'Pomme', color: 'green' },
  { value: 'kiwi', label: 'Kiwi' },
];

/** Hôte « filtre » : valeur liée avec [(value)] */
@Component({
  imports: [Dropdown],
  template: `<app-dropdown label="Fruit" prefix="Fruit" [options]="options" [(value)]="fruit" />`,
})
class FilterHost {
  options = options;
  fruit = signal<Fruit>('');
}

/** Hôte « formulaire » : valeur liée avec formControl */
@Component({
  imports: [Dropdown, ReactiveFormsModule],
  template: `<app-dropdown inputId="fruit" [options]="options" [formControl]="control" />`,
})
class FormHost {
  options = options.slice(1);
  control = new FormControl<Fruit>('', { nonNullable: true });
}

describe('Dropdown', () => {
  describe('in a filter', () => {
    let fixture: ComponentFixture<FilterHost>;

    beforeEach(async () => {
      fixture = TestBed.createComponent(FilterHost);
      await fixture.whenStable();
    });

    const trigger = (): HTMLButtonElement => fixture.nativeElement.querySelector('.trigger');
    const items = (): HTMLLIElement[] => Array.from(fixture.nativeElement.querySelectorAll('[role="option"]'));
    const press = async (key: string) => {
      trigger().dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
      await fixture.whenStable();
    };

    it('should show the prefix and the chosen option, closed by default', () => {
      expect(trigger().textContent).toContain('Fruit :');
      expect(trigger().textContent).toContain('Tous les fruits');
      expect(trigger().getAttribute('aria-expanded')).toBe('false');
      expect(items().length).toBe(0);
    });

    it('should open the list and choose an option with the mouse', async () => {
      trigger().click();
      await fixture.whenStable();
      expect(items().map((item) => item.textContent?.trim())).toEqual(['Tous les fruits', 'Pomme', 'Kiwi']);
      expect(items()[0].getAttribute('aria-selected')).toBe('true');

      items()[2].click();
      await fixture.whenStable();
      expect(fixture.componentInstance.fruit()).toBe('kiwi');
      expect(trigger().textContent).toContain('Kiwi');
      expect(items().length).toBe(0); // refermé
    });

    it('should show a colour dot when the option has a colour', async () => {
      fixture.componentInstance.fruit.set('pomme');
      await fixture.whenStable();
      expect(trigger().querySelector('.dot')).not.toBeNull();
    });

    it('should be usable with the keyboard', async () => {
      await press('ArrowDown'); // ouvre sur l'option choisie
      expect(items().length).toBe(3);
      await press('ArrowDown');
      await press('ArrowDown');
      expect(trigger().getAttribute('aria-activedescendant')).toBe(items()[2].id);

      await press('Enter');
      expect(fixture.componentInstance.fruit()).toBe('kiwi');
      expect(items().length).toBe(0);
    });

    it('should close with Escape without changing the value', async () => {
      await press('ArrowDown');
      await press('ArrowDown');
      await press('Escape');
      expect(items().length).toBe(0);
      expect(fixture.componentInstance.fruit()).toBe('');
    });

    it('should close when clicking outside', async () => {
      trigger().click();
      await fixture.whenStable();
      document.body.click();
      await fixture.whenStable();
      expect(items().length).toBe(0);
    });
  });

  describe('in a reactive form', () => {
    let fixture: ComponentFixture<FormHost>;

    beforeEach(async () => {
      fixture = TestBed.createComponent(FormHost);
      await fixture.whenStable();
    });

    const trigger = (): HTMLButtonElement => fixture.nativeElement.querySelector('.trigger');

    it('should use the given id (for <label for>) and show the placeholder when empty', () => {
      expect(trigger().id).toBe('fruit');
      expect(trigger().querySelector('.placeholder')!.textContent).toContain('Choisir…');
    });

    it('should display the value written by the form', async () => {
      fixture.componentInstance.control.setValue('pomme');
      await fixture.whenStable();
      expect(trigger().textContent).toContain('Pomme');
    });

    it('should update the form and mark it touched', async () => {
      trigger().click();
      await fixture.whenStable();
      (fixture.nativeElement.querySelectorAll('[role="option"]')[1] as HTMLElement).click();
      trigger().dispatchEvent(new Event('blur'));
      await fixture.whenStable();

      expect(fixture.componentInstance.control.value).toBe('kiwi');
      expect(fixture.componentInstance.control.touched).toBe(true);
    });

    it('should be disabled with the form control', async () => {
      fixture.componentInstance.control.disable();
      await fixture.whenStable();
      expect(trigger().disabled).toBe(true);
    });
  });
});
