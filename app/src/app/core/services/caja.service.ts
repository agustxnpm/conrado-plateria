import { Injectable, signal, computed, inject } from '@angular/core';
import { AuthService } from './auth.service';

export interface CajaAbierta {
  id: number;
  operador: string;
  sucursalId: number | null;
  sucursalNombre: string;
  fechaApertura: Date;
}

export interface CajaCerrada extends CajaAbierta {
  fechaCierre: Date;
  observaciones: string;
}

@Injectable({ providedIn: 'root' })
export class CajaService {
  private readonly authService = inject(AuthService);

  private readonly _cajaActiva = signal<CajaAbierta | null>(null);
  private readonly _historial = signal<CajaCerrada[]>([]);

  readonly cajaActiva = this._cajaActiva.asReadonly();
  readonly historial = this._historial.asReadonly();
  readonly estaAbierta = computed(() => this._cajaActiva() !== null);

  abrirCaja(): void {
    const usuario = this.authService.usuarioActual();
    if (!usuario) return;

    this._cajaActiva.set({
      id: Date.now(),
      operador: usuario.nombre,
      sucursalId: usuario.sucursalId,
      sucursalNombre: usuario.sucursalNombre ?? 'Administración',
      fechaApertura: new Date(),
    });
  }

  cerrarCaja(observaciones: string): void {
    const activa = this._cajaActiva();
    if (!activa) return;

    this._historial.update(h => [
      ...h,
      { ...activa, fechaCierre: new Date(), observaciones },
    ]);
    this._cajaActiva.set(null);
  }

  formatearHora(fecha: Date): string {
    return fecha.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' });
  }

  formatearFecha(fecha: Date): string {
    return fecha.toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric' });
  }
}
