import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { LucideHouse, LucideShieldX } from '@lucide/angular';
import { ErrorState } from '../../components/error-state/error-state';

/**
 * Page 403 Forbidden : l'utilisateur est connecté, mais son rôle (client)
 * ne lui donne pas accès à l'espace admin. Se reconnecter ne changerait rien :
 * on ne propose donc que le retour au catalogue.
 */
@Component({
  imports: [ErrorState, RouterLink, LucideHouse, LucideShieldX],
  selector: 'app-forbidden',
  templateUrl: './forbidden.html',
})
export class Forbidden {
  /** Adresse refusée, transmise par l'adminGuard (?returnUrl=/admin/…) */
  readonly returnUrl = inject(ActivatedRoute).snapshot.queryParamMap.get('returnUrl') ?? undefined;
}
