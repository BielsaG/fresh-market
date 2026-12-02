import { Component, ElementRef, inject, viewChild } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import {
  LucideChevronDown,
  LucideCircleUser,
  LucideLayoutDashboard,
  LucideLogOut,
  LucideStore,
} from '@lucide/angular';
import { AuthService } from '../../services/auth';

/**
 * Menu déroulant du profil (header) : remplace les liens « Catalogue » et
 * « Administration » de la barre de navigation.
 * Même principe que SortDropdown : <details> natif (ouverture, aria-expanded,
 * clavier gérés par le navigateur) + fermeture au clic extérieur / Échap.
 */
@Component({
  imports: [
    RouterLink,
    RouterLinkActive,
    LucideChevronDown,
    LucideCircleUser,
    LucideLayoutDashboard,
    LucideLogOut,
    LucideStore,
  ],
  selector: 'app-user-menu',
  styleUrl: './user-menu.css',
  templateUrl: './user-menu.html',
  host: {
    '(document:click)': 'closeOnOutsideClick($event)',
    '(keydown.escape)': 'close()',
  },
})
export class UserMenu {
  private auth = inject(AuthService);

  private host = inject(ElementRef<HTMLElement>);

  // Pas « required » : le <details> n'existe que si un utilisateur est connecté
  private menu = viewChild<ElementRef<HTMLDetailsElement>>('menu');

  user = this.auth.currentUser;

  isAdmin = this.auth.isAdmin;

  logout(): void {
    this.close();
    this.auth.logout();
  }

  close(): void {
    const details = this.menu()?.nativeElement;
    if (details) {
      details.open = false;
    }
  }

  closeOnOutsideClick(event: MouseEvent): void {
    if (!this.host.nativeElement.contains(event.target as Node)) {
      this.close();
    }
  }
}
