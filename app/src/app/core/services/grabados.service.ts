import { Injectable, computed, signal } from '@angular/core';

export type EstadoGrabado = 'PENDIENTE' | 'EN_TALLER' | 'LISTO' | 'ENTREGADO';
export type MetodoPago = 'EFECTIVO' | 'TRANSFERENCIA' | 'MERCADO_PAGO' | 'CREDITO' | 'DEBITO' | 'QR';

export interface PedidoGrabado {
  id: number;
  numeroOrden: string;
  cliente: string;
  producto: string;
  descripcionGrabado: string;
  precioTotal: number;
  senia: number;
  saldo: number;
  estado: EstadoGrabado;
  fecha: Date;
  metodoPagoSenia: MetodoPago;
}

const PEDIDOS_INICIALES: PedidoGrabado[] = [
  {
    id: 1,
    numeroOrden: 'ORD-2094',
    cliente: 'Elena Rodríguez',
    producto: 'Mate de Plata',
    descripcionGrabado: "Grabado profundo de iniciales 'E.R.', incluir motivo floral pequeño debajo.",
    precioTotal: 18000,
    senia: 9000,
    saldo: 9000,
    estado: 'PENDIENTE',
    fecha: new Date(),
    metodoPagoSenia: 'EFECTIVO',
  },
  {
    id: 2,
    numeroOrden: 'ORD-2096',
    cliente: 'Mateo Silva',
    producto: 'Hebilla de Cuero y Plata',
    descripcionGrabado: "Centrado para el año '1985'.",
    precioTotal: 12000,
    senia: 6000,
    saldo: 6000,
    estado: 'PENDIENTE',
    fecha: new Date(),
    metodoPagoSenia: 'TRANSFERENCIA',
  },
  {
    id: 3,
    numeroOrden: 'ORD-2088',
    cliente: 'Isabella Santos',
    producto: 'Bandeja de Alpaca',
    descripcionGrabado: "Letras entrelazadas 'I' y 'S'. Cliente solicita foto de prueba antes del pulido final.",
    precioTotal: 25000,
    senia: 12500,
    saldo: 12500,
    estado: 'EN_TALLER',
    fecha: new Date(Date.now() - 86400000),
    metodoPagoSenia: 'MERCADO_PAGO',
  },
  {
    id: 4,
    numeroOrden: 'ORD-2075',
    cliente: 'Carlos Mendoza',
    producto: 'Cabo de Cuchillo de Plata',
    descripcionGrabado: "Iniciales 'C.M.' en el pomo.",
    precioTotal: 32000,
    senia: 16000,
    saldo: 16000,
    estado: 'LISTO',
    fecha: new Date(Date.now() - 10 * 86400000),
    metodoPagoSenia: 'EFECTIVO',
  },
];

let nextId = PEDIDOS_INICIALES.length + 1;

@Injectable({ providedIn: 'root' })
export class GrabadosService {
  private readonly _pedidos = signal<PedidoGrabado[]>(PEDIDOS_INICIALES);

  readonly pedidos = this._pedidos.asReadonly();

  readonly pedidosListos = computed(() => this._pedidos().filter((p) => p.estado === 'LISTO' && p.saldo > 0));

  crearPedido(data: {
    cliente: string;
    producto: string;
    descripcionGrabado: string;
    precioTotal: number;
    metodoPagoSenia: MetodoPago;
    modoCobro: 'SEÑA_50' | 'TOTAL';
  }): PedidoGrabado {
    const id = nextId++;
    const senia = data.modoCobro === 'TOTAL' ? data.precioTotal : data.precioTotal / 2;
    const saldo = data.modoCobro === 'TOTAL' ? 0 : data.precioTotal / 2;
    const nuevo: PedidoGrabado = {
      id,
      numeroOrden: `ORD-${2100 + id}`,
      cliente: data.cliente,
      producto: data.producto,
      descripcionGrabado: data.descripcionGrabado,
      precioTotal: data.precioTotal,
      senia,
      saldo,
      estado: 'PENDIENTE',
      fecha: new Date(),
      metodoPagoSenia: data.metodoPagoSenia,
    };
    this._pedidos.update((lista) => [nuevo, ...lista]);
    return nuevo;
  }

  avanzarEstado(id: number): void {
    const transiciones: Record<EstadoGrabado, EstadoGrabado | null> = {
      PENDIENTE: 'EN_TALLER',
      EN_TALLER: 'LISTO',
      LISTO: null,
      ENTREGADO: null,
    };
    this._pedidos.update((lista) =>
      lista.map((p) => {
        if (p.id !== id) return p;
        const siguiente = transiciones[p.estado];
        return siguiente ? { ...p, estado: siguiente } : p;
      }),
    );
  }

  cobrarSaldo(id: number): void {
    this._pedidos.update((lista) =>
      lista.map((p) => (p.id === id ? { ...p, estado: 'ENTREGADO', saldo: 0 } : p)),
    );
  }
}
