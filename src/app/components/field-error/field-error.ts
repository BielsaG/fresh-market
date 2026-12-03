import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { AbstractControl, ValidationErrors } from '@angular/forms';

/** Messages par défaut, communs à tous les formulaires de l'application */
const DEFAULT_MESSAGES: Record<string, (error: any) => string> = {
  required: () => 'Ce champ est obligatoire.',
  email: () => "L'adresse email n'est pas valide.",
  minlength: (error) => `Au moins ${error.requiredLength} caractères.`,
  maxlength: (error) => `${error.requiredLength} caractères maximum.`,
  min: (error) => `La valeur doit être supérieure ou égale à ${error.min}.`,
  max: (error) => `La valeur doit être inférieure ou égale à ${error.max}.`,
  pattern: () => "Le format n'est pas valide.",
  strongPassword: () => 'Au moins une majuscule, une minuscule et un chiffre.',
  fieldsMismatch: () => 'Les mots de passe ne correspondent pas.',
};

/**
 * Affiche le premier message d'erreur d'un champ, une fois celui-ci touché.
 * Usage : <app-field-error [control]="form.controls.email" />
 */
@Component({
  selector: 'app-field-error',
  template: `
    @if (message(); as message) {
      <p class="field-error" role="alert">{{ message }}</p>
    }
  `,
  // L'état d'un FormControl n'est pas un signal : on revérifie à chaque cycle du parent
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class FieldError {
  control = input.required<AbstractControl>();

  /** Pour remplacer ou compléter les messages par défaut */
  messages = input<Record<string, string>>({});

  /** Erreurs du groupe parent à afficher sous ce champ (ex : fieldsMismatch sous la confirmation) */
  groupErrors = input<ValidationErrors | null>(null);

  /**
   * Méthode et pas computed() : touched / errors ne sont pas des signaux,
   * un computed ne se recalculerait jamais.
   */
  message(): string | null {
    const control = this.control();
    if (!control.touched) {
      return null;
    }

    // Les erreurs du champ passent avant celles du groupe
    const errors = { ...control.errors, ...this.groupErrors() };
    const [key] = Object.keys(errors);
    if (!key) {
      return null;
    }

    return this.messages()[key] ?? DEFAULT_MESSAGES[key]?.(errors[key]) ?? 'Valeur invalide.';
  }
}
