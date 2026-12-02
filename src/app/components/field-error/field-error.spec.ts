import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, Validators } from '@angular/forms';
import { FieldError } from './field-error';

describe('FieldError', () => {
  let fixture: ComponentFixture<FieldError>;
  let control: FormControl<string | null>;

  /** Dans l'app, c'est l'événement du formulaire parent qui déclenche la vérification */
  const refresh = () => {
    fixture.componentRef.changeDetectorRef.markForCheck();
    fixture.detectChanges();
  };

  const text = () => fixture.nativeElement.querySelector('.field-error')?.textContent?.trim();

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FieldError],
    }).compileComponents();

    control = new FormControl('', [Validators.required, Validators.email]);
    fixture = TestBed.createComponent(FieldError);
    fixture.componentRef.setInput('control', control);
    await fixture.whenStable();
  });

  it('should stay hidden until the field is touched', () => {
    expect(text()).toBeUndefined();
  });

  it('should display the default message of the first error', async () => {
    control.markAsTouched();
    refresh();
    expect(text()).toBe('Ce champ est obligatoire.');

    control.setValue('pas-un-email');
    refresh();
    expect(text()).toBe("L'adresse email n'est pas valide.");
  });

  it('should disappear once the value is valid', () => {
    control.markAsTouched();
    control.setValue('camille@mail.fr');
    refresh();
    expect(text()).toBeUndefined();
  });

  it('should use the requiredLength in the minlength message', () => {
    const password = new FormControl('abc', Validators.minLength(8));
    password.markAsTouched();
    fixture.componentRef.setInput('control', password);
    refresh();
    expect(text()).toBe('Au moins 8 caractères.');
  });

  it('should display group errors and custom messages', () => {
    control.setValue('camille@mail.fr');
    control.markAsTouched();
    fixture.componentRef.setInput('groupErrors', { fieldsMismatch: true });
    fixture.componentRef.setInput('messages', { fieldsMismatch: 'Différent !' });
    refresh();
    expect(text()).toBe('Différent !');
  });
});
