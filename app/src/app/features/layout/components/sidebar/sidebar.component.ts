import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../../core/services/auth.service';

interface NavItem {
  label: string;
  icon: string;
  route: string;
}

@Component({
  selector: 'app-sidebar',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './sidebar.component.html',
  host: { class: 'flex flex-col flex-1 min-h-0' },
})
export class SidebarComponent {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  navItems: NavItem[] = [
    { label: 'Tablero', icon: 'dashboard', route: '/dashboard' },
    { label: 'Inventario', icon: 'inventory_2', route: '/inventario' },
    { label: 'POS', icon: 'point_of_sale', route: '/pos' },
    { label: 'Historial', icon: 'receipt_long', route: '/historial' },
    { label: 'Grabados', icon: 'precision_manufacturing', route: '/grabados' },
    { label: 'Traspasos', icon: 'swap_horiz', route: '/traspasos' },
    { label: 'Promos', icon: 'local_offer', route: '/promos-combos' },
  ];

  cerrarSesion(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
