import { Component, input } from '@angular/core';

/**
 * Carte centrée commune aux pages Connexion et Inscription.
 * Le formulaire est projeté dans la carte (<ng-content>), le lien du bas dans [auth-footer].
 */
@Component({
  selector: 'app-auth-card',
  styleUrl: './auth-card.css',
  templateUrl: './auth-card.html',
})
export class AuthCard {
  title = input.required<string>();

  subtitle = input<string>();
}
