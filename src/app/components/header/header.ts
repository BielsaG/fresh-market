import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { LucideCircleUser, LucideLayoutDashboard, LucideLogOut, LucideShoppingCart } from '@lucide/angular';
import { CartService } from '../../services/cart';
import { AuthService } from '../../services/auth';

@Component({
  imports: [RouterLink, RouterLinkActive, LucideCircleUser, LucideLayoutDashboard, LucideLogOut, LucideShoppingCart],
  selector: 'app-header',
  styleUrl: './header.css',
  templateUrl: './header.html',
})
export class Header {
  private auth = inject(AuthService);

  cartCount = inject(CartService).count;

  user = this.auth.currentUser;

  isAdmin = this.auth.isAdmin;

  logout(): void {
    this.auth.logout();
  }
}
