import { Component, inject, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { SidebarComponent } from './components/sidebar/sidebar.component';
import { TopbarComponent } from './components/topbar/topbar.component';
import { CajaService } from '../../core/services/caja.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-layout-shell',
  imports: [RouterOutlet, SidebarComponent, TopbarComponent, FormsModule],
  templateUrl: './layout-shell.component.html',
})
export class LayoutShellComponent {
  readonly cajaService = inject(CajaService);
  readonly authService = inject(AuthService);

  mobileMenuOpen = signal(false);
  omitirCaja = signal(false);

  // Modal cierre
  modalCierreAbierto = signal(false);
  observacionesCierre = '';

  toggleMenu(): void {
    this.mobileMenuOpen.update((v) => !v);
  }

  confirmarApertura(): void {
    this.omitirCaja.set(false);
    this.cajaService.abrirCaja();
  }

  saltearCaja(): void {
    this.omitirCaja.set(true);
  }

  abrirModalCierre(): void {
    this.observacionesCierre = '';
    this.modalCierreAbierto.set(true);
  }

  cancelarCierre(): void {
    this.modalCierreAbierto.set(false);
  }

  confirmarCierre(): void {
    this.cajaService.cerrarCaja(this.observacionesCierre);
    this.modalCierreAbierto.set(false);
  }
}
