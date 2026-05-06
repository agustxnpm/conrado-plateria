import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CurrencyPipe } from '@angular/common';
import { GrabadosService, MetodoPago as MetodoPagoGrabado, PedidoGrabado } from '../../../../core/services/grabados.service';

type Categoria = 'Todos' | 'Anillos' | 'Pulseras' | 'Cuero' | 'Collares' | 'Accesorios';
type MetodoPago = 'EFECTIVO' | 'TRANSFERENCIA' | 'MERCADO_PAGO' | 'CREDITO' | 'DEBITO' | 'QR';
type TipoDescuento = 'PORCENTAJE' | 'MONTO';

interface Producto {
  id: number;
  nombre: string;
  material: string;
  codigo: string;
  precio: number;
  imagen: string;
  categoria: Exclude<Categoria, 'Todos'>;
  grabable: boolean;
}

interface ItemCarrito {
  id: string;
  productoId: number;
  nombre: string;
  imagen: string;
  codigo: string;
  precio: number;
  cantidad: number;
  descuentoTipo: TipoDescuento;
  descuentoValor: number;
}

interface DescuentoGlobal {
  activo: boolean;
  tipo: TipoDescuento;
  valorStr: string;
}

const PRODUCTOS_MOCK: Producto[] = [
  {
    id: 1,
    nombre: 'Classic Band',
    material: '925 Sterling Silver',
    codigo: 'R-042',
    precio: 120,
    imagen: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=400&h=400&fit=crop&auto=format',
    categoria: 'Anillos',
    grabable: true,
  },
  {
    id: 2,
    nombre: 'Anillo Andes',
    material: '.925 Sterling / Onyx',
    codigo: 'R-012',
    precio: 310,
    imagen: 'https://images.unsplash.com/photo-1603561591411-07134e71a2a9?w=400&h=400&fit=crop&auto=format',
    categoria: 'Anillos',
    grabable: true,
  },
  {
    id: 3,
    nombre: 'Hammered Cuff',
    material: 'Artisan Collection',
    codigo: 'BRC-033',
    precio: 240,
    imagen: 'https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=400&h=400&fit=crop&auto=format',
    categoria: 'Pulseras',
    grabable: true,
  },
  {
    id: 4,
    nombre: 'Esclava Río de la Plata',
    material: '.925 Sterling Silver',
    codigo: 'BNG-007',
    precio: 290,
    imagen: 'https://images.unsplash.com/photo-1588444837495-c6cfeb53f32d?w=400&h=400&fit=crop&auto=format',
    categoria: 'Pulseras',
    grabable: true,
  },
  {
    id: 5,
    nombre: 'Collar Cadena Pampa',
    material: '.925 Sterling Silver',
    codigo: 'NCK-008',
    precio: 480,
    imagen: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=400&h=400&fit=crop&auto=format',
    categoria: 'Collares',
    grabable: false,
  },
  {
    id: 6,
    nombre: 'Dije Lágrima Patagonia',
    material: '.950 Silver',
    codigo: 'PND-003',
    precio: 165,
    imagen: 'https://images.unsplash.com/photo-1573408301185-9519f94bf1a4?w=400&h=400&fit=crop&auto=format',
    categoria: 'Collares',
    grabable: false,
  },
  {
    id: 7,
    nombre: 'Gaucho Wallet',
    material: 'Full Grain Leather',
    codigo: 'W-015',
    precio: 85,
    imagen: 'https://images.unsplash.com/photo-1627123424574-724758594e93?w=400&h=400&fit=crop&auto=format',
    categoria: 'Cuero',
    grabable: false,
  },
  {
    id: 8,
    nombre: 'Cinturón Pampa',
    material: 'Leather / Alpaca Silver',
    codigo: 'BLT-004',
    precio: 420,
    imagen: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&h=400&fit=crop&auto=format',
    categoria: 'Cuero',
    grabable: false,
  },
  {
    id: 9,
    nombre: 'Hebilla Gaucho',
    material: 'Alpaca Silver',
    codigo: 'BCK-001',
    precio: 185,
    imagen: 'https://images.unsplash.com/photo-1559338218-59e2ad84e1b7?w=400&h=400&fit=crop&auto=format',
    categoria: 'Accesorios',
    grabable: true,
  },
  {
    id: 10,
    nombre: 'Aros Filigrana Córdoba',
    material: '.925 Sterling Silver',
    codigo: 'EAR-005',
    precio: 130,
    imagen: 'https://images.unsplash.com/photo-1535632787350-4e68ef0ac584?w=400&h=400&fit=crop&auto=format',
    categoria: 'Accesorios',
    grabable: true,
  },
  {
    id: 11,
    nombre: 'Mate de Plata',
    material: '.925 Sterling Silver',
    codigo: 'MAT-001',
    precio: 850,
    imagen: 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=400&h=400&fit=crop&auto=format',
    categoria: 'Accesorios',
    grabable: true,
  },
];

export const METODOS_PAGO: { valor: MetodoPago; etiqueta: string; icono: string }[] = [
  { valor: 'EFECTIVO',      etiqueta: 'Efectivo',      icono: 'payments' },
  { valor: 'TRANSFERENCIA', etiqueta: 'Transferencia', icono: 'account_balance' },
  { valor: 'MERCADO_PAGO',  etiqueta: 'Mercado Pago',  icono: 'qr_code_scanner' },
  { valor: 'CREDITO',       etiqueta: 'Crédito',       icono: 'credit_card' },
  { valor: 'DEBITO',        etiqueta: 'Débito',        icono: 'credit_card' },
  { valor: 'QR',            etiqueta: 'QR',            icono: 'qr_code' },
];

@Component({
  selector: 'app-pos',
  imports: [FormsModule, CurrencyPipe],
  templateUrl: './pos.component.html',
  styleUrl: './pos.component.css',
})
export class PosComponent {
  readonly CATEGORIAS: Categoria[] = ['Todos', 'Anillos', 'Pulseras', 'Cuero', 'Collares', 'Accesorios'];
  readonly productos = PRODUCTOS_MOCK;
  readonly metodosPago = METODOS_PAGO;

  categoriaActiva = signal<Categoria>('Todos');
  busqueda = signal('');

  carrito = signal<ItemCarrito[]>([]);

  // Descuento global
  descuentoGlobal = signal<DescuentoGlobal>({
    activo: false,
    tipo: 'PORCENTAJE',
    valorStr: '',
  });

  // Método de pago seleccionado
  metodoPagoSeleccionado = signal<MetodoPago>('EFECTIVO');

  // ─── Cobro de saldo de grabado existente ───
  private readonly grabadosService = inject(GrabadosService);

  readonly pedidosListos = this.grabadosService.pedidosListos;

  modalSaldoAbierto = signal(false);
  pedidoSaldoSeleccionado = signal<PedidoGrabado | null>(null);
  metodoPagoSaldoGrabado = signal<MetodoPagoGrabado>('EFECTIVO');

  // ─── Computed ───

  productosFiltrados = computed(() => {
    const cat = this.categoriaActiva();
    const q = this.busqueda().toLowerCase().trim();

    return this.productos.filter((p) => {
      const matchCat = cat === 'Todos' || p.categoria === cat;
      const matchQ =
        !q || p.nombre.toLowerCase().includes(q) || p.codigo.toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  });

  /** Precio efectivo de un ítem aplicando su descuento individual */
  precioEfectivoItem(item: ItemCarrito): number {
    let base = item.precio * item.cantidad;
    if (item.descuentoValor > 0) {
      base =
        item.descuentoTipo === 'PORCENTAJE'
          ? base * (1 - item.descuentoValor / 100)
          : Math.max(0, base - item.descuentoValor);
    }
    return base;
  }

  subtotal = computed(() =>
    this.carrito().reduce((acc, item) => acc + this.precioEfectivoItem(item), 0)
  );

  descuentoGlobalMonto = computed(() => {
    const d = this.descuentoGlobal();
    if (!d.activo) return 0;
    const val = parseFloat(d.valorStr);
    if (isNaN(val) || val <= 0) return 0;
    return d.tipo === 'PORCENTAJE'
      ? this.subtotal() * (val / 100)
      : Math.min(val, this.subtotal());
  });

  total = computed(() => Math.max(0, this.subtotal() - this.descuentoGlobalMonto()));

  // ─── Acciones ───

  agregarProducto(producto: Producto): void {
    this.carrito.update((items) => {
      const existente = items.find((i) => i.productoId === producto.id);
      if (existente) {
        return items.map((i) =>
          i.productoId === producto.id ? { ...i, cantidad: i.cantidad + 1 } : i
        );
      }
      return [
        ...items,
        {
          id: `prod-${producto.id}-${Date.now()}`,
          productoId: producto.id,
          nombre: producto.nombre,
          imagen: producto.imagen,
          codigo: producto.codigo,
          precio: producto.precio,
          cantidad: 1,
          descuentoTipo: 'PORCENTAJE' as TipoDescuento,
          descuentoValor: 0,
        },
      ];
    });
  }

  cambiarCantidad(itemId: string, delta: number): void {
    this.carrito.update((items) =>
      items
        .map((i) => (i.id === itemId ? { ...i, cantidad: i.cantidad + delta } : i))
        .filter((i) => i.cantidad > 0)
    );
  }

  eliminarItem(itemId: string): void {
    this.carrito.update((items) => items.filter((i) => i.id !== itemId));
  }

  toggleDescuentoItem(itemId: string): void {
    this.carrito.update((items) =>
      items.map((i) =>
        i.id === itemId ? { ...i, descuentoValor: i.descuentoValor > 0 ? 0 : 0 } : i
      )
    );
  }

  setDescuentoItemTipo(itemId: string, tipo: TipoDescuento): void {
    this.carrito.update((items) =>
      items.map((i) => (i.id === itemId ? { ...i, descuentoTipo: tipo, descuentoValor: 0 } : i))
    );
  }

  setDescuentoItemValor(itemId: string, valorStr: string): void {
    const val = parseFloat(valorStr);
    this.carrito.update((items) =>
      items.map((i) =>
        i.id === itemId ? { ...i, descuentoValor: isNaN(val) || val < 0 ? 0 : val } : i
      )
    );
  }

  toggleDescuentoGlobal(): void {
    this.descuentoGlobal.update((d) => ({ ...d, activo: !d.activo, valorStr: '' }));
  }

  setDescuentoGlobalTipo(tipo: TipoDescuento): void {
    this.descuentoGlobal.update((d) => ({ ...d, tipo, valorStr: '' }));
  }

  setDescuentoGlobalValor(valorStr: string): void {
    this.descuentoGlobal.update((d) => ({ ...d, valorStr }));
  }

  cobrar(metodo: MetodoPago): void {
    // TODO: conectar con backend
    console.log('Cobrar', metodo, 'Total:', this.total());
  }

  limpiarCarrito(): void {
    this.carrito.set([]);
  }

  // ─── Acciones: cobro de saldo de grabado existente ───

  abrirModalSaldo(pedido: PedidoGrabado): void {
    this.pedidoSaldoSeleccionado.set(pedido);
    this.metodoPagoSaldoGrabado.set('EFECTIVO');
    this.modalSaldoAbierto.set(true);
  }

  cerrarModalSaldo(): void {
    this.modalSaldoAbierto.set(false);
    this.pedidoSaldoSeleccionado.set(null);
  }

  actualizarMetodoPagoSaldoGrabado(valor: MetodoPagoGrabado): void {
    this.metodoPagoSaldoGrabado.set(valor);
  }

  confirmarCobroSaldo(): void {
    const pedido = this.pedidoSaldoSeleccionado();
    if (!pedido) return;
    this.grabadosService.cobrarSaldo(pedido.id);
    this.cerrarModalSaldo();
  }
}
