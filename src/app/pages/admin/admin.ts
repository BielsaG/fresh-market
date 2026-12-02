import { Component, inject } from '@angular/core';
import { AuthService } from '../../services/auth';

/** Espace administrateur (protégé par adminGuard). Gestion du catalogue : section 3.3 */
@Component({
  selector: 'app-admin',
  styleUrl: './admin.css',
  templateUrl: './admin.html',
})
export class Admin {
  user = inject(AuthService).currentUser;
}
