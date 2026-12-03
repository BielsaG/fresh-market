import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/** Au moins une majuscule, une minuscule et un chiffre */
export const strongPassword: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const value: string = control.value ?? '';
  if (!value) {
    return null; // le champ vide est géré par Validators.required
  }
  const isStrong = /[A-Z]/.test(value) && /[a-z]/.test(value) && /\d/.test(value);
  return isStrong ? null : { strongPassword: true };
};

/** Validateur de groupe : les deux champs doivent être identiques (mot de passe + confirmation) */
export function fieldsMatch(field: string, confirmField: string): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const value = group.get(field)?.value;
    const confirmValue = group.get(confirmField)?.value;
    return value && confirmValue && value !== confirmValue ? { fieldsMismatch: true } : null;
  };
}
