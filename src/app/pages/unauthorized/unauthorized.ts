import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { LucideHouse, LucideLockKeyhole, LucideLogIn } from '@lucide/angular';
import { ErrorState } from '../../components/error-state/error-state';

/**
 * Page 401 Unauthorized : un visiteur (pas connecté) a tenté d'ouvrir une adresse /admin…
 * On lui propose de se connecter ; le returnUrl le ramène ensuite à la page demandée.
 * (Un client connecté reçoit la page 403 Forbidden, voir l'adminGuard.)
 */
@Component({
  imports: [ErrorState, RouterLink, LucideHouse, LucideLockKeyhole, LucideLogIn],
  selector: 'app-unauthorized',
  templateUrl: './unauthorized.html',
})
export class Unauthorized {
  /** Adresse refusée, transmise par l'adminGuard (?returnUrl=/admin/…) */
  readonly returnUrl = inject(ActivatedRoute).snapshot.queryParamMap.get('returnUrl') ?? undefined;
}
