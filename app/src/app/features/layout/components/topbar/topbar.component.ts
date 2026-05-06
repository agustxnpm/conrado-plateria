import { Component, EventEmitter, Output, inject } from '@angular/core';
import { CajaService } from '../../../../core/services/caja.service';

@Component({
  selector: 'app-topbar',
  imports: [],
  templateUrl: './topbar.component.html',
})
export class TopbarComponent {
  @Output() menuToggle = new EventEmitter<void>();
  @Output() cerrarCaja = new EventEmitter<void>();

  readonly cajaService = inject(CajaService);
}
