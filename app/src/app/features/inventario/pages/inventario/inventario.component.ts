import { Component, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

type EstadoStock = 'EN_STOCK' | 'STOCK_BAJO' | 'SIN_STOCK';

interface Sucursal {
  id: number;
  nombre: string;
  abrev: string;
  ciudad: string;
}

interface StockSucursal {
  sucursalId: number;
  stock: number;
}

interface Producto {
  id: number;
  nombre: string;
  material: string;
  sku: string;
  precio: number;
  imagen: string;
  categoria: string;
  stockPorSucursal: StockSucursal[];
}

interface NuevoProductoForm {
  nombre: string;
  material: string;
  sku: string;
  categoria: string;
  precio: number | null;
  stock: number | null;
}

const SUCURSALES: Sucursal[] = [
  { id: 1, nombre: 'Mercedes Centro', abrev: 'Mdes. C.', ciudad: 'Mercedes' },
  { id: 2, nombre: 'Mercedes Norte', abrev: 'Mdes. N.', ciudad: 'Mercedes' },
  { id: 3, nombre: 'Curuzú Cuatiá', abrev: 'Curuzú', ciudad: 'Curuzú Cuatiá' },
];

function calcularEstado(stock: number): EstadoStock {
  if (stock === 0) return 'SIN_STOCK';
  if (stock < 5) return 'STOCK_BAJO';
  return 'EN_STOCK';
}

const PRODUCTOS_MOCK: Producto[] = [
  {
    id: 1,
    nombre: 'Brazalete Luna de Plata',
    material: '.925 Sterling Silver',
    sku: 'CUF-925-01',
    precio: 245,
    imagen: 'https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=96&h=96&fit=crop&auto=format',
    categoria: 'Pulseras',
    stockPorSucursal: [{ sucursalId: 1, stock: 12 }, { sucursalId: 2, stock: 8 }, { sucursalId: 3, stock: 4 }],
  },
  {
    id: 2,
    nombre: 'Collar Cadena Pampa',
    material: '.925 Sterling Silver',
    sku: 'NCK-925-08',
    precio: 480,
    imagen: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=96&h=96&fit=crop&auto=format',
    categoria: 'Collares',
    stockPorSucursal: [{ sucursalId: 1, stock: 0 }, { sucursalId: 2, stock: 2 }, { sucursalId: 3, stock: 1 }],
  },
  {
    id: 3,
    nombre: 'Anillo Andes',
    material: '.925 Sterling / Onyx',
    sku: 'RNG-925-12',
    precio: 310,
    imagen: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=96&h=96&fit=crop&auto=format',
    categoria: 'Anillos',
    stockPorSucursal: [{ sucursalId: 1, stock: 7 }, { sucursalId: 2, stock: 5 }, { sucursalId: 3, stock: 3 }],
  },
  {
    id: 4,
    nombre: 'Hebilla Gaucho',
    material: 'Alpaca Silver',
    sku: 'BCK-ALP-01',
    precio: 185,
    imagen: 'https://images.unsplash.com/photo-1559338218-59e2ad84e1b7?w=96&h=96&fit=crop&auto=format',
    categoria: 'Accesorios',
    stockPorSucursal: [{ sucursalId: 1, stock: 0 }, { sucursalId: 2, stock: 0 }, { sucursalId: 3, stock: 0 }],
  },
  {
    id: 5,
    nombre: 'Dije Lágrima Patagonia',
    material: '.950 Silver',
    sku: 'PND-950-03',
    precio: 165,
    imagen: 'https://images.unsplash.com/photo-1573408301185-9519f94bf1a4?w=96&h=96&fit=crop&auto=format',
    categoria: 'Colgantes',
    stockPorSucursal: [{ sucursalId: 1, stock: 20 }, { sucursalId: 2, stock: 12 }, { sucursalId: 3, stock: 10 }],
  },
  {
    id: 6,
    nombre: 'Aros Filigrana Córdoba',
    material: '.925 Sterling Silver',
    sku: 'EAR-925-05',
    precio: 130,
    imagen: 'https://images.unsplash.com/photo-1535632787350-4e68ef0ac584?w=96&h=96&fit=crop&auto=format',
    categoria: 'Aretes',
    stockPorSucursal: [{ sucursalId: 1, stock: 10 }, { sucursalId: 2, stock: 5 }, { sucursalId: 3, stock: 3 }],
  },
  {
    id: 7,
    nombre: 'Esclava Río de la Plata',
    material: '.925 Sterling Silver',
    sku: 'BNG-925-07',
    precio: 290,
    imagen: 'https://images.unsplash.com/photo-1588444837495-c6cfeb53f32d?w=96&h=96&fit=crop&auto=format',
    categoria: 'Pulseras',
    stockPorSucursal: [{ sucursalId: 1, stock: 1 }, { sucursalId: 2, stock: 1 }, { sucursalId: 3, stock: 0 }],
  },
  {
    id: 8,
    nombre: 'Brazalete Cuero Mendoza',
    material: 'Alpaca & Leather',
    sku: 'CUF-ALP-02',
    precio: 220,
    imagen: 'https://images.unsplash.com/photo-1492707731799-b9b87e38e16c?w=96&h=96&fit=crop&auto=format',
    categoria: 'Pulseras',
    stockPorSucursal: [{ sucursalId: 1, stock: 4 }, { sucursalId: 2, stock: 3 }, { sucursalId: 3, stock: 2 }],
  },
  {
    id: 9,
    nombre: 'Anillo Sello Tehuelche',
    material: '.925 Sterling Silver',
    sku: 'RNG-925-15',
    precio: 340,
    imagen: 'https://images.unsplash.com/photo-1515562141395-2f5e86e91bde?w=96&h=96&fit=crop&auto=format',
    categoria: 'Anillos',
    stockPorSucursal: [{ sucursalId: 1, stock: 0 }, { sucursalId: 2, stock: 0 }, { sucursalId: 3, stock: 0 }],
  },
  {
    id: 10,
    nombre: 'Aros Tachuela Sur Dorado',
    material: '.925 Gold Plated',
    sku: 'EAR-GLD-01',
    precio: 95,
    imagen: 'https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?w=96&h=96&fit=crop&auto=format',
    categoria: 'Aretes',
    stockPorSucursal: [{ sucursalId: 1, stock: 15 }, { sucursalId: 2, stock: 10 }, { sucursalId: 3, stock: 6 }],
  },
  {
    id: 11,
    nombre: 'Broche Hoja Pampas',
    material: '.925 Sterling Silver',
    sku: 'BRO-925-01',
    precio: 275,
    imagen: 'https://images.unsplash.com/photo-1562157873-818bc0726f68?w=96&h=96&fit=crop&auto=format',
    categoria: 'Accesorios',
    stockPorSucursal: [{ sucursalId: 1, stock: 3 }, { sucursalId: 2, stock: 2 }, { sucursalId: 3, stock: 2 }],
  },
  {
    id: 12,
    nombre: 'Dije Sol Inca',
    material: '.950 Silver / Lapis',
    sku: 'PND-950-07',
    precio: 390,
    imagen: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=96&h=96&fit=crop&auto=format',
    categoria: 'Colgantes',
    stockPorSucursal: [{ sucursalId: 1, stock: 2 }, { sucursalId: 2, stock: 1 }, { sucursalId: 3, stock: 1 }],
  },
];

@Component({
  selector: 'app-inventario',
  imports: [FormsModule],
  templateUrl: './inventario.component.html',
  styleUrl: './inventario.component.css',
})
export class InventarioComponent {
  readonly itemsPorPagina = 8;
  readonly sucursales = SUCURSALES;

  busqueda = signal('');
  paginaActual = signal(1);
  mostrarModal = signal(false);
  panelFiltrosAbierto = signal(false);

  filtroCategoria = signal('');
  filtroStock = signal<EstadoStock | ''>('');
  ordenPor = signal<'nombre' | 'precio' | 'stock'>('nombre');
  ordenDesc = signal(false);

  readonly categorias = ['Pulseras', 'Collares', 'Anillos', 'Aretes', 'Colgantes', 'Accesorios'];
  sucursalId = signal<number | null>(null); // null = vista general

  modoGeneral = computed(() => this.sucursalId() === null);

  sucursalActual = computed(() =>
    SUCURSALES.find((s) => s.id === this.sucursalId()) ?? null,
  );

  nuevoProducto: NuevoProductoForm = {
    nombre: '',
    material: '',
    sku: '',
    categoria: '',
    precio: null,
    stock: null,
  };

  productosFiltrados = computed(() => {
    const q = this.busqueda().toLowerCase().trim();
    const cat = this.filtroCategoria();
    const stockFiltro = this.filtroStock();
    const orden = this.ordenPor();
    const desc = this.ordenDesc();

    let lista = PRODUCTOS_MOCK.filter((p) => {
      const matchQ = !q ||
        p.nombre.toLowerCase().includes(q) ||
        p.material.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.categoria.toLowerCase().includes(q);
      const matchCat = !cat || p.categoria === cat;
      const matchStock = !stockFiltro || this.estadoActual(p) === stockFiltro;
      return matchQ && matchCat && matchStock;
    });

    lista = [...lista].sort((a, b) => {
      let diff = 0;
      if (orden === 'precio') diff = a.precio - b.precio;
      else if (orden === 'stock') diff = this.stockActual(a) - this.stockActual(b);
      else diff = a.nombre.localeCompare(b.nombre, 'es');
      return desc ? -diff : diff;
    });

    return lista;
  });

  totalPaginas = computed(() =>
    Math.ceil(this.productosFiltrados().length / this.itemsPorPagina),
  );

  productosPaginados = computed(() => {
    const inicio = (this.paginaActual() - 1) * this.itemsPorPagina;
    return this.productosFiltrados().slice(inicio, inicio + this.itemsPorPagina);
  });

  primerItem = computed(() =>
    this.productosFiltrados().length === 0
      ? 0
      : (this.paginaActual() - 1) * this.itemsPorPagina + 1,
  );

  ultimoItem = computed(() =>
    Math.min(
      this.paginaActual() * this.itemsPorPagina,
      this.productosFiltrados().length,
    ),
  );

  cambiarSucursal(id: number | null): void {
    this.sucursalId.set(id);
    this.paginaActual.set(1);
  }

  onBusqueda(valor: string): void {
    this.busqueda.set(valor);
    this.paginaActual.set(1);
  }

  toggleOrdenDesc(): void {
    this.ordenDesc.update((v) => !v);
  }

  tieneFiltrosActivos(): boolean {
    return this.filtroCategoria() !== '' || this.filtroStock() !== '';
  }

  resetFiltros(): void {
    this.filtroCategoria.set('');
    this.filtroStock.set('');
    this.ordenPor.set('nombre');
    this.ordenDesc.set(false);
    this.paginaActual.set(1);
  }

  paginaAnterior(): void {
    if (this.paginaActual() > 1) this.paginaActual.update((p) => p - 1);
  }

  paginaSiguiente(): void {
    if (this.paginaActual() < this.totalPaginas())
      this.paginaActual.update((p) => p + 1);
  }

  abrirModal(): void {
    this.nuevoProducto = { nombre: '', material: '', sku: '', categoria: '', precio: null, stock: null };
    this.mostrarModal.set(true);
  }

  cerrarModal(): void {
    this.mostrarModal.set(false);
  }

  guardarProducto(): void {
    this.cerrarModal();
  }

  stockDeSucursal(producto: Producto, sucursalId: number): number {
    return producto.stockPorSucursal.find((s) => s.sucursalId === sucursalId)?.stock ?? 0;
  }

  stockTotal(producto: Producto): number {
    return producto.stockPorSucursal.reduce((acc, s) => acc + s.stock, 0);
  }

  stockActual(producto: Producto): number {
    const id = this.sucursalId();
    return id === null ? this.stockTotal(producto) : this.stockDeSucursal(producto, id);
  }

  estadoActual(producto: Producto): EstadoStock {
    return calcularEstado(this.stockActual(producto));
  }

  badgeClass(producto: Producto): string {
    switch (this.estadoActual(producto)) {
      case 'EN_STOCK':  return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'STOCK_BAJO': return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'SIN_STOCK':  return 'bg-red-50 text-red-600 border-red-200';
    }
  }

  chipSucursalClass(stock: number): string {
    const estado = calcularEstado(stock);
    if (estado === 'EN_STOCK')  return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    if (estado === 'STOCK_BAJO') return 'bg-amber-50 text-amber-700 border-amber-200';
    return 'bg-surface-container-high text-outline border-outline-variant';
  }

  stockLabel(producto: Producto): string {
    const stock = this.stockActual(producto);
    const estado = this.estadoActual(producto);
    if (estado === 'SIN_STOCK') return 'Sin stock';
    if (estado === 'STOCK_BAJO') return `Stock bajo (${stock})`;
    return `En stock (${stock})`;
  }

  formatPrecio(precio: number): string {
    return `$${precio.toLocaleString('es-AR')}`;
  }
}
