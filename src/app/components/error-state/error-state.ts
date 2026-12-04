import { Component, computed, input } from '@angular/core';

/**
 * Bloc commun aux pages d'erreur (404, 401) : gros code, titre, message et boutons.
 * Le « 0 » du code est remplacé par une illustration ronde, projetée par la page.
 *
 * Usage :
 *   <app-error-state code="404" title="…" message="…" [path]="url">
 *     <img error-illustration src="images/logo.svg" alt="" />
 *     <a class="btn btn-primary" routerLink="/">Retour au catalogue</a>
 *   </app-error-state>
 */
@Component({
  selector: 'app-error-state',
  styleUrl: './error-state.css',
  templateUrl: './error-state.html',
})
export class ErrorState {
  /** Code HTTP à 3 chiffres, ex. « 404 » */
  code = input.required<string>();

  title = input.required<string>();

  message = input<string>();

  /** Adresse demandée, affichée pour repérer une faute de frappe */
  path = input<string>();

  /** Chiffres de part et d'autre de l'illustration : « 404 » → « 4 » et « 4 » */
  firstDigit = computed(() => this.code().charAt(0));

  lastDigit = computed(() => this.code().charAt(2));
}
