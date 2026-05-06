import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { EstadoGrabado, GrabadosService, MetodoPago, PedidoGrabado } from '../../../../core/services/grabados.service';

interface ProductoCatalogo {
  id: number;
  nombre: string;
  codigo: string;
}

const PRODUCTOS_GRABABLES: ProductoCatalogo[] = [
  { id: 1,  nombre: 'Classic Band',            codigo: 'R-042'  },
  { id: 2,  nombre: 'Anillo Andes',             codigo: 'R-012'  },
  { id: 3,  nombre: 'Hammered Cuff',            codigo: 'BRC-033'},
  { id: 4,  nombre: 'Esclava Río de la Plata', codigo: 'BNG-007'},
  { id: 9,  nombre: 'Hebilla Gaucho',           codigo: 'BCK-001'},
  { id: 10, nombre: 'Aros Filigrana Córdoba',   codigo: 'EAR-005'},
  { id: 11, nombre: 'Mate de Plata',            codigo: 'MAT-001'},
];

interface NuevoPedidoForm {
  cliente: string;
  producto: string;
  descripcionGrabado: string;
  precioTotal: number | null;
  metodoPagoSenia: MetodoPago;
  modoCobro: 'SEÑA_50' | 'TOTAL';
}

interface EntregarForm {
  metodoPagoSaldo: MetodoPago;
}

const METODOS_PAGO: { value: MetodoPago; label: string }[] = [
  { value: 'EFECTIVO',      label: 'Efectivo'      },
  { value: 'TRANSFERENCIA', label: 'Transferencia' },
  { value: 'MERCADO_PAGO',  label: 'Mercado Pago'  },
  { value: 'CREDITO',       label: 'Crédito'       },
  { value: 'DEBITO',        label: 'Débito'        },
  { value: 'QR',            label: 'QR'            },
];

@Component({
  selector: 'app-grabados',
  imports: [FormsModule],
  templateUrl: './grabados.component.html',
  styleUrl: './grabados.component.css',
})
export class GrabadosComponent {
  private readonly grabadosService = inject(GrabadosService);

  readonly metodosPago = METODOS_PAGO;
  readonly productosGrabables = PRODUCTOS_GRABABLES;

  busqueda = signal('');
  tabActivo = signal<EstadoGrabado>('PENDIENTE');

  // Typeahead de producto en modal nuevo pedido
  productoQuery  = signal('');
  dropdownProductoVisible = signal(false);

  modalNuevoAbierto = signal(false);
  modalDetalleAbierto = signal(false);
  modalEntregarAbierto = signal(false);

  pedidoSeleccionado = signal<PedidoGrabado | null>(null);

  nuevoPedidoForm = signal<NuevoPedidoForm>({
    cliente: '',
    producto: '',
    descripcionGrabado: '',
    precioTotal: null,
    metodoPagoSenia: 'EFECTIVO',
    modoCobro: 'SEÑA_50',
  });

  entregarForm = signal<EntregarForm>({ metodoPagoSaldo: 'EFECTIVO' });

  seniaCalculada = computed(() => {
    const precio = this.nuevoPedidoForm().precioTotal;
    return precio ? precio / 2 : 0;
  });

  montoCobrarHoy = computed(() => {
    const precio = this.nuevoPedidoForm().precioTotal;
    if (!precio) return 0;
    return this.nuevoPedidoForm().modoCobro === 'TOTAL' ? precio : precio / 2;
  });

  productosSugeridos = computed(() => {
    const q = this.productoQuery().toLowerCase().trim();
    if (!q) return PRODUCTOS_GRABABLES;
    return PRODUCTOS_GRABABLES.filter(
      (p) => p.nombre.toLowerCase().includes(q) || p.codigo.toLowerCase().includes(q)
    );
  });

  pedidosFiltrados = computed(() => {
    const texto = this.busqueda().toLowerCase();
    if (!texto) return this.grabadosService.pedidos();
    return this.grabadosService.pedidos().filter(
      (p) =>
        p.cliente.toLowerCase().includes(texto) ||
        p.producto.toLowerCase().includes(texto) ||
        p.numeroOrden.toLowerCase().includes(texto),
    );
  });

  porEstado(estado: EstadoGrabado) {
    return computed(() => this.pedidosFiltrados().filter((p) => p.estado === estado));
  }

  pendientes = this.porEstado('PENDIENTE');
  enTaller = this.porEstado('EN_TALLER');
  listos = this.porEstado('LISTO');
  entregados = this.porEstado('ENTREGADO');

  pedidosDelTab = computed(() => {
    const estado = this.tabActivo();
    return this.pedidosFiltrados().filter((p) => p.estado === estado);
  });

  formatearFecha(fecha: Date): string {
    const hoy = new Date();
    const ayer = new Date(hoy);
    ayer.setDate(ayer.getDate() - 1);
    if (fecha.toDateString() === hoy.toDateString()) return 'Hoy';
    if (fecha.toDateString() === ayer.toDateString()) return 'Ayer';
    return fecha.toLocaleDateString('es-AR', { day: 'numeric', month: 'short' });
  }

  formatearPeso(valor: number): string {
    return new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 }).format(valor);
  }

  abrirModalNuevo() {
    this.productoQuery.set('');
    this.dropdownProductoVisible.set(false);
    this.nuevoPedidoForm.set({
      cliente: '',
      producto: '',
      descripcionGrabado: '',
      precioTotal: null,
      metodoPagoSenia: 'EFECTIVO',
      modoCobro: 'SEÑA_50',
    });
    this.modalNuevoAbierto.set(true);
  }

  cerrarModalNuevo() {
    this.modalNuevoAbierto.set(false);
  }

  actualizarNuevoPedido(campo: keyof NuevoPedidoForm, valor: unknown) {
    this.nuevoPedidoForm.update((f) => ({ ...f, [campo]: valor }));
  }

  // Typeahead de producto
  onProductoInput(valor: string) {
    this.productoQuery.set(valor);
    this.actualizarNuevoPedido('producto', valor);
    this.dropdownProductoVisible.set(valor.length > 0);
  }

  seleccionarProducto(p: ProductoCatalogo) {
    this.productoQuery.set(p.nombre);
    this.actualizarNuevoPedido('producto', p.nombre);
    this.dropdownProductoVisible.set(false);
  }

  cerrarDropdownProducto() {
    setTimeout(() => this.dropdownProductoVisible.set(false), 150);
  }

  productoEsLibre(): boolean {
    const q = this.productoQuery().toLowerCase();
    return q.trim().length > 0 && !PRODUCTOS_GRABABLES.some(
      (p) => p.nombre.toLowerCase() === q
    );
  }

  crearPedido() {
    const form = this.nuevoPedidoForm();
    if (!form.cliente.trim() || !form.producto.trim() || !form.precioTotal || form.precioTotal <= 0) return;
    this.grabadosService.crearPedido({
      cliente: form.cliente.trim(),
      producto: form.producto.trim(),
      descripcionGrabado: form.descripcionGrabado.trim(),
      precioTotal: form.precioTotal,
      metodoPagoSenia: form.metodoPagoSenia,
      modoCobro: form.modoCobro,
    });
    this.cerrarModalNuevo();
  }

  abrirDetalle(pedido: PedidoGrabado) {
    this.pedidoSeleccionado.set(pedido);
    this.modalDetalleAbierto.set(true);
  }

  cerrarDetalle() {
    this.modalDetalleAbierto.set(false);
    this.pedidoSeleccionado.set(null);
  }

  avanzarEstado(pedido: PedidoGrabado) {
    this.grabadosService.avanzarEstado(pedido.id);
    // Sincronizar el pedido seleccionado con el estado actualizado
    const actualizado = this.grabadosService.pedidos().find((p) => p.id === pedido.id);
    if (actualizado && this.pedidoSeleccionado()?.id === pedido.id) {
      this.pedidoSeleccionado.set(actualizado);
    }
  }

  abrirModalEntregar(pedido: PedidoGrabado) {
    this.pedidoSeleccionado.set(pedido);
    this.entregarForm.set({ metodoPagoSaldo: 'EFECTIVO' });
    this.modalEntregarAbierto.set(true);
    this.modalDetalleAbierto.set(false);
  }

  cerrarModalEntregar() {
    this.modalEntregarAbierto.set(false);
  }

  actualizarMetodoPagoSaldo(valor: MetodoPago) {
    this.entregarForm.update((f) => ({ ...f, metodoPagoSaldo: valor }));
  }

  confirmarEntrega() {
    const pedido = this.pedidoSeleccionado();
    if (!pedido) return;
    this.grabadosService.cobrarSaldo(pedido.id);
    this.modalEntregarAbierto.set(false);
    this.pedidoSeleccionado.set(null);
  }

  etiquetaEstado(estado: EstadoGrabado): string {
    const labels: Record<EstadoGrabado, string> = {
      PENDIENTE: 'En Espera',
      EN_TALLER: 'En Taller',
      LISTO: 'Listo para Retirar',
      ENTREGADO: 'Entregado',
    };
    return labels[estado];
  }

  labelBotonAvanzar(estado: EstadoGrabado): string {
    const labels: Record<EstadoGrabado, string> = {
      PENDIENTE: 'Enviar al Taller',
      EN_TALLER: 'Marcar como Listo',
      LISTO: 'Registrar Entrega',
      ENTREGADO: '',
    };
    return labels[estado];
  }
}

