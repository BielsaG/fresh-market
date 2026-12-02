import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { LucidePackage, LucideTags } from '@lucide/angular';
import { AuthService } from '../../services/auth';
import { BackLink } from '../../components/back-link/back-link';

/** Cadre commun de l'espace admin (protégé par adminGuard) : titre + onglets + page enfant */
@Component({
  imports: [BackLink, RouterLink, RouterLinkActive, RouterOutlet, LucidePackage, LucideTags],
  selector: 'app-admin',
  styleUrl: './admin.css',
  templateUrl: './admin.html',
})
export class Admin {
  user = inject(AuthService).currentUser;
}
