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

  it('should use a custom message instead of the default one', () => {
    const price = new FormControl(0, Validators.min(0.01));
    price.markAsTouched();
    fixture.componentRef.setInput('control', price);
    fixture.componentRef.setInput('messages', { min: 'Le prix doit être supérieur à 0.' });
    refresh();
    expect(text()).toBe('Le prix doit être supérieur à 0.');
  });

  it('should display an error of the parent group under the field', () => {
    const confirm = new FormControl('Client124');
    confirm.markAsTouched();
    fixture.componentRef.setInput('control', confirm);
    fixture.componentRef.setInput('groupErrors', { fieldsMismatch: true });
    refresh();
    expect(text()).toBe('Les mots de passe ne correspondent pas.');
  });

  it('should show the error of the field before the one of the group', () => {
    control.markAsTouched();
    fixture.componentRef.setInput('groupErrors', { fieldsMismatch: true });
    refresh();
    expect(text()).toBe('Ce champ est obligatoire.');
  });
});
