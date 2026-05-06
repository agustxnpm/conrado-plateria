import { Injectable, signal } from '@angular/core';

export type MetodoPago = 'EFECTIVO' | 'TRANSFERENCIA' | 'MERCADO_PAGO';
export type TipoItem = 'PRODUCTO' | 'GRABADO' | 'COMBO';

export interface LineaVenta {
  descripcion: string;
  tipo: TipoItem;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
  grabadoTexto?: string;
}

export interface Venta {
  id: string;
  cajaId: number;
  sucursalNombre: string;
  fecha: Date;
  vendedor: string;
  cliente?: string;
  metodoPago: MetodoPago;
  items: LineaVenta[];
  total: number;
  tieneGrabado: boolean;
}

function fecha(base: Date, h: number, m: number): Date {
  const f = new Date(base);
  f.setHours(h, m, 0, 0);
  return f;
}

const hoy = new Date();
const ayer = new Date(hoy);
ayer.setDate(ayer.getDate() - 1);
const antier = new Date(hoy);
antier.setDate(antier.getDate() - 2);

const VENTAS_MOCK: Venta[] = [
  // ── Caja 1001 — Mercedes Centro (ayer) ──────────────────────────
  {
    id: 'V-0001',
    cajaId: 1001,
    sucursalNombre: 'Mercedes Centro',
    fecha: fecha(ayer, 10, 15),
    vendedor: 'María González',
    cliente: 'Sofía Ramírez',
    metodoPago: 'EFECTIVO',
    tieneGrabado: true,
    items: [
      { descripcion: 'Anillo Solitario Plata 925', tipo: 'PRODUCTO', cantidad: 1, precioUnitario: 12500, subtotal: 12500 },
      { descripcion: 'Grabado interior anillo', tipo: 'GRABADO', cantidad: 1, precioUnitario: 2000, subtotal: 2000, grabadoTexto: 'JyM 12.12.25' },
    ],
    total: 14500,
  },
  {
    id: 'V-0002',
    cajaId: 1001,
    sucursalNombre: 'Mercedes Centro',
    fecha: fecha(ayer, 11, 40),
    vendedor: 'María González',
    metodoPago: 'TRANSFERENCIA',
    tieneGrabado: false,
    items: [
      { descripcion: 'Pulsera Eslabón Simple 18cm', tipo: 'PRODUCTO', cantidad: 2, precioUnitario: 8000, subtotal: 16000 },
    ],
    total: 16000,
  },
  {
    id: 'V-0003',
    cajaId: 1001,
    sucursalNombre: 'Mercedes Centro',
    fecha: fecha(ayer, 14, 22),
    vendedor: 'María González',
    cliente: 'Carlos Vega',
    metodoPago: 'MERCADO_PAGO',
    tieneGrabado: false,
    items: [
      { descripcion: 'Set Gala Argentum', tipo: 'COMBO', cantidad: 1, precioUnitario: 45000, subtotal: 45000 },
    ],
    total: 45000,
  },
  {
    id: 'V-0004',
    cajaId: 1001,
    sucursalNombre: 'Mercedes Centro',
    fecha: fecha(ayer, 15, 50),
    vendedor: 'María González',
    metodoPago: 'EFECTIVO',
    tieneGrabado: false,
    items: [
      { descripcion: 'Argolla Grande Plata 925', tipo: 'PRODUCTO', cantidad: 1, precioUnitario: 6800, subtotal: 6800 },
    ],
    total: 6800,
  },
  {
    id: 'V-0005',
    cajaId: 1001,
    sucursalNombre: 'Mercedes Centro',
    fecha: fecha(ayer, 17, 8),
    vendedor: 'María González',
    cliente: 'Valeria Ibáñez',
    metodoPago: 'TRANSFERENCIA',
    tieneGrabado: false,
    items: [
      { descripcion: 'Cadena Veneciana 45cm', tipo: 'PRODUCTO', cantidad: 1, precioUnitario: 18500, subtotal: 18500 },
    ],
    total: 18500,
  },

  // ── Caja 1002 — Mercedes Norte (ayer) ───────────────────────────
  {
    id: 'V-0006',
    cajaId: 1002,
    sucursalNombre: 'Mercedes Norte',
    fecha: fecha(ayer, 9, 30),
    vendedor: 'Laura Rodríguez',
    cliente: 'Martín Córdoba',
    metodoPago: 'EFECTIVO',
    tieneGrabado: true,
    items: [
      { descripcion: 'Anillo Banda Lisa 8mm', tipo: 'PRODUCTO', cantidad: 2, precioUnitario: 8500, subtotal: 17000 },
      { descripcion: 'Grabado exterior alianzas', tipo: 'GRABADO', cantidad: 2, precioUnitario: 1500, subtotal: 3000, grabadoTexto: 'Boda 2025' },
    ],
    total: 20000,
  },
  {
    id: 'V-0007',
    cajaId: 1002,
    sucursalNombre: 'Mercedes Norte',
    fecha: fecha(ayer, 12, 5),
    vendedor: 'Laura Rodríguez',
    metodoPago: 'MERCADO_PAGO',
    tieneGrabado: false,
    items: [
      { descripcion: 'Pulsera Rolo 20cm', tipo: 'PRODUCTO', cantidad: 1, precioUnitario: 9500, subtotal: 9500 },
    ],
    total: 9500,
  },
  {
    id: 'V-0008',
    cajaId: 1002,
    sucursalNombre: 'Mercedes Norte',
    fecha: fecha(ayer, 16, 30),
    vendedor: 'Laura Rodríguez',
    metodoPago: 'EFECTIVO',
    tieneGrabado: false,
    items: [
      { descripcion: 'Dije Corazón Pequeño', tipo: 'PRODUCTO', cantidad: 3, precioUnitario: 3500, subtotal: 10500 },
    ],
    total: 10500,
  },

  // ── Caja 1003 — Curuzú Cuatiá (antier) ──────────────────────────
  {
    id: 'V-0009',
    cajaId: 1003,
    sucursalNombre: 'Curuzú Cuatiá',
    fecha: fecha(antier, 10, 45),
    vendedor: 'Ana Martínez',
    metodoPago: 'EFECTIVO',
    tieneGrabado: false,
    items: [
      { descripcion: 'Cadena Figaro 50cm', tipo: 'PRODUCTO', cantidad: 1, precioUnitario: 22000, subtotal: 22000 },
    ],
    total: 22000,
  },
  {
    id: 'V-0010',
    cajaId: 1003,
    sucursalNombre: 'Curuzú Cuatiá',
    fecha: fecha(antier, 13, 15),
    vendedor: 'Ana Martínez',
    cliente: 'Roberto Acuña',
    metodoPago: 'TRANSFERENCIA',
    tieneGrabado: true,
    items: [
      { descripcion: 'Anillo Sello Circular', tipo: 'PRODUCTO', cantidad: 1, precioUnitario: 13000, subtotal: 13000 },
      { descripcion: 'Grabado en sello', tipo: 'GRABADO', cantidad: 1, precioUnitario: 2000, subtotal: 2000, grabadoTexto: 'Papá 2025' },
    ],
    total: 15000,
  },
  {
    id: 'V-0011',
    cajaId: 1003,
    sucursalNombre: 'Curuzú Cuatiá',
    fecha: fecha(antier, 15, 55),
    vendedor: 'Ana Martínez',
    metodoPago: 'MERCADO_PAGO',
    tieneGrabado: false,
    items: [
      { descripcion: 'Duo Gaucho', tipo: 'COMBO', cantidad: 1, precioUnitario: 28500, subtotal: 28500 },
    ],
    total: 28500,
  },
  {
    id: 'V-0012',
    cajaId: 1003,
    sucursalNombre: 'Curuzú Cuatiá',
    fecha: fecha(antier, 11, 20),
    vendedor: 'Ana Martínez',
    cliente: 'Lorena Giménez',
    metodoPago: 'EFECTIVO',
    tieneGrabado: true,
    items: [
      { descripcion: 'Pulsera Escama de Plata 17cm', tipo: 'PRODUCTO', cantidad: 1, precioUnitario: 11000, subtotal: 11000 },
      { descripcion: 'Grabado en cierre', tipo: 'GRABADO', cantidad: 1, precioUnitario: 2000, subtotal: 2000, grabadoTexto: 'L&G 2025' },
    ],
    total: 13000,
  },
];

@Injectable({ providedIn: 'root' })
export class HistorialService {
  private readonly _ventas = signal<Venta[]>(VENTAS_MOCK);
  readonly ventas = this._ventas.asReadonly();
}
