import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideArrowLeft } from '@lucide/angular';

/**
 * Lien « ← Retour » en haut des pages.
 * Usage : <app-back-link label="Retour au catalogue" />
 */
@Component({
  imports: [RouterLink, LucideArrowLeft],
  selector: 'app-back-link',
  styleUrl: './back-link.css',
  template: `
    <a class="back-link" [routerLink]="link()">
      <svg lucideArrowLeft [size]="18" aria-hidden="true"></svg>
      {{ label() }}
    </a>
  `,
})
export class BackLink {
  label = input.required<string>();

  link = input<string>('/');
}
