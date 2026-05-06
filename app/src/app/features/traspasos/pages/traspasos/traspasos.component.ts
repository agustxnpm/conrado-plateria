import { Component, computed, signal } from '@angular/core';
import { FormsModule, } from '@angular/forms';
import { DatePipe } from '@angular/common';

export type EstadoTraspaso = 'SOLICITADO' | 'EN_CAMINO' | 'RECIBIDO';

interface Sucursal {
  id: number;
  nombre: string;
  abrev: string;
}

interface Producto {
  id: number;
  nombre: string;
  sku: string;
  material: string;
}

interface Traspaso {
  id: number;
  productoId: number;
  sucursalOrigenId: number;
  sucursalDestinoId: number;
  cantidad: number;
  estado: EstadoTraspaso;
  solicitadoPor: string;
  recibidoPor?: string;
  fechaSolicitud: Date;
  fechaActualizacion: Date;
}

const SUCURSALES: Sucursal[] = [
  { id: 1, nombre: 'Mercedes Centro', abrev: 'Mdes. Centro' },
  { id: 2, nombre: 'Mercedes Norte', abrev: 'Mdes. Norte' },
  { id: 3, nombre: 'Curuzú Cuatiá', abrev: 'Curuzú' },
];

const PRODUCTOS_MOCK: Producto[] = [
  { id: 1, nombre: 'Brazalete Luna de Plata', sku: 'CUF-925-01', material: '.925 Sterling Silver' },
  { id: 2, nombre: 'Collar Telaraña', sku: 'NCK-925-02', material: '.925 Sterling Silver' },
  { id: 3, nombre: 'Dije Lágrima Patagonia', sku: 'PND-950-03', material: '.950 Silver' },
  { id: 4, nombre: 'Aros Filigrana Córdoba', sku: 'EAR-925-05', material: '.925 Sterling Silver' },
  { id: 5, nombre: 'Esclava Río de la Plata', sku: 'BNG-925-07', material: '.925 Sterling Silver' },
  { id: 6, nombre: 'Brazalete Cuero Mendoza', sku: 'CUF-ALP-02', material: 'Alpaca & Leather' },
];

const TRASPASOS_MOCK: Traspaso[] = [
  {
    id: 1,
    productoId: 1,
    sucursalOrigenId: 1,
    sucursalDestinoId: 3,
    cantidad: 3,
    estado: 'RECIBIDO',
    solicitadoPor: 'María López',
    recibidoPor: 'Lucía Gómez',
    fechaSolicitud: new Date('2026-04-28T10:00:00'),
    fechaActualizacion: new Date('2026-04-30T15:30:00'),
  },
  {
    id: 2,
    productoId: 4,
    sucursalOrigenId: 2,
    sucursalDestinoId: 1,
    cantidad: 5,
    estado: 'EN_CAMINO',
    solicitadoPor: 'Sandra Ruiz',
    fechaSolicitud: new Date('2026-05-03T09:15:00'),
    fechaActualizacion: new Date('2026-05-04T11:00:00'),
  },
  {
    id: 3,
    productoId: 6,
    sucursalOrigenId: 3,
    sucursalDestinoId: 2,
    cantidad: 2,
    estado: 'SOLICITADO',
    solicitadoPor: 'Admin',
    fechaSolicitud: new Date('2026-05-05T08:45:00'),
    fechaActualizacion: new Date('2026-05-05T08:45:00'),
  },
  {
    id: 4,
    productoId: 2,
    sucursalOrigenId: 1,
    sucursalDestinoId: 2,
    cantidad: 1,
    estado: 'SOLICITADO',
    solicitadoPor: 'Admin',
    fechaSolicitud: new Date('2026-05-05T09:00:00'),
    fechaActualizacion: new Date('2026-05-05T09:00:00'),
  },
];

@Component({
  selector: 'app-traspasos',
  imports: [FormsModule, DatePipe],
  templateUrl: './traspasos.component.html',
  styleUrl: './traspasos.component.css',
})
export class TraspasosComponent {
  sucursales = SUCURSALES;
  productos = PRODUCTOS_MOCK;

  traspasos = signal<Traspaso[]>(TRASPASOS_MOCK);

  // Filtro por estado
  filtroEstado = signal<EstadoTraspaso | 'TODOS'>('TODOS');

  traspasosFiltrados = computed(() => {
    const estado = this.filtroEstado();
    return estado === 'TODOS'
      ? this.traspasos()
      : this.traspasos().filter((t) => t.estado === estado);
  });

  // Modal de nuevo traspaso
  modalAbierto = signal(false);
  form = {
    productoId: null as number | null,
    sucursalOrigenId: null as number | null,
    sucursalDestinoId: null as number | null,
    cantidad: null as number | null,
  };
  errorForm = '';

  // Helpers de UI
  getSucursal(id: number): Sucursal | undefined {
    return this.sucursales.find((s) => s.id === id);
  }

  getProducto(id: number): Producto | undefined {
    return this.productos.find((p) => p.id === id);
  }

  estadoLabel(estado: EstadoTraspaso): string {
    const labels: Record<EstadoTraspaso, string> = {
      SOLICITADO: 'Solicitado',
      EN_CAMINO: 'En camino',
      RECIBIDO: 'Recibido',
    };
    return labels[estado];
  }

  estadoClasses(estado: EstadoTraspaso): string {
    const classes: Record<EstadoTraspaso, string> = {
      SOLICITADO: 'bg-surface-container-highest text-on-surface-variant',
      EN_CAMINO:  'bg-primary text-on-primary',
      RECIBIDO:   'bg-surface-container text-on-surface-variant',
    };
    return classes[estado];
  }

  siguienteEstado(estado: EstadoTraspaso): EstadoTraspaso | null {
    if (estado === 'SOLICITADO') return 'EN_CAMINO';
    if (estado === 'EN_CAMINO') return 'RECIBIDO';
    return null;
  }

  accionLabel(estado: EstadoTraspaso): string {
    if (estado === 'SOLICITADO') return 'Marcar en camino';
    if (estado === 'EN_CAMINO') return 'Confirmar recepción';
    return '';
  }

  avanzarEstado(traspaso: Traspaso): void {
    const siguiente = this.siguienteEstado(traspaso.estado);
    if (!siguiente) return;
    this.traspasos.update((lista) =>
      lista.map((t) =>
        t.id === traspaso.id
          ? {
              ...t,
              estado: siguiente,
              recibidoPor: siguiente === 'RECIBIDO' ? 'Admin' : t.recibidoPor,
              fechaActualizacion: new Date(),
            }
          : t
      )
    );
  }

  // Modal
  abrirModal(): void {
    this.form = { productoId: null, sucursalOrigenId: null, sucursalDestinoId: null, cantidad: null };
    this.errorForm = '';
    this.modalAbierto.set(true);
  }

  cerrarModal(): void {
    this.modalAbierto.set(false);
  }

  confirmarTraspaso(): void {
    const { productoId, sucursalOrigenId, sucursalDestinoId, cantidad } = this.form;

    if (!productoId || !sucursalOrigenId || !sucursalDestinoId || !cantidad) {
      this.errorForm = 'Completá todos los campos.';
      return;
    }
    if (sucursalOrigenId === sucursalDestinoId) {
      this.errorForm = 'La sucursal origen y destino no pueden ser la misma.';
      return;
    }
    if (cantidad <= 0) {
      this.errorForm = 'La cantidad debe ser mayor a 0.';
      return;
    }

    const nuevo: Traspaso = {
      id: Date.now(),
      productoId,
      sucursalOrigenId,
      sucursalDestinoId,
      cantidad,
      estado: 'SOLICITADO',
      solicitadoPor: 'Admin',
      fechaSolicitud: new Date(),
      fechaActualizacion: new Date(),
    };

    this.traspasos.update((lista) => [nuevo, ...lista]);
    this.cerrarModal();
  }

  // Contadores para chips de filtro
  count(estado: EstadoTraspaso | 'TODOS'): number {
    if (estado === 'TODOS') return this.traspasos().length;
    return this.traspasos().filter((t) => t.estado === estado).length;
  }
}
