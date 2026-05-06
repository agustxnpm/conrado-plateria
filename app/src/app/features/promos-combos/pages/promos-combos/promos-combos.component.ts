import { Component, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

type TipoDescuento = 'PORCENTUAL' | 'PRECIO_FIJO';
type TipoPanelAbierto = 'PROMO' | 'COMBO' | null;

interface Promocion {
  id: number;
  nombre: string;
  tipoDescuento: TipoDescuento;
  descuento: number;
  fechaDesde: string;
  fechaHasta: string;
  sucursales: string[]; // vacío = todas las sucursales
  categorias: string[];
  activa: boolean;
}

interface ItemCombo {
  nombre: string;
  cantidad: number;
}

interface Combo {
  id: number;
  nombre: string;
  precio: number;
  items: ItemCombo[];
  activo: boolean;
}

interface PromocionForm {
  id: number | null;
  nombre: string;
  tipoDescuento: TipoDescuento;
  descuento: number | null;
  fechaDesde: string;
  fechaHasta: string;
  alcance: string; // 'TODAS' o nombre de sucursal
  categorias: string[];
  activa: boolean;
}

interface ComboForm {
  id: number | null;
  nombre: string;
  precio: number | null;
  items: ItemCombo[];
  activo: boolean;
}

const SUCURSALES: string[] = ['Mercedes Centro', 'Mercedes Norte', 'Curuzú Cuatiá'];

const CATALOGO_PRODUCTOS: string[] = [
  'Brazalete Luna de Plata',
  'Collar Cadena Pampa',
  'Anillo Andes',
  'Hebilla Gaucho',
  'Dije Lágrima Patagonia',
  'Aros Filigrana Córdoba',
  'Esclava Río de la Plata',
  'Brazalete Cuero Mendoza',
  'Anillo Sello Tehuelche',
  'Aros Tachuela Sur Dorado',
  'Broche Hoja Pampas',
  'Cadena de Plata 925',
  'Dije Sol de Mayo',
  'Cinto de Cuero',
];
const CATEGORIAS: string[] = ['Anillos', 'Pulseras', 'Collares', 'Aros', 'Hebillas', 'Mates'];

const PROMOCIONES_MOCK: Promocion[] = [
  {
    id: 1,
    nombre: 'Descuento Verano Anillos',
    tipoDescuento: 'PORCENTUAL',
    descuento: 15,
    fechaDesde: '2025-01-01',
    fechaHasta: '2025-01-31',
    sucursales: ['Mercedes Centro', 'Mercedes Norte'],
    categorias: ['Anillos'],
    activa: true,
  },
  {
    id: 2,
    nombre: 'Black Friday Pulseras',
    tipoDescuento: 'PORCENTUAL',
    descuento: 20,
    fechaDesde: '2024-11-24',
    fechaHasta: '2024-11-27',
    sucursales: [],
    categorias: ['Pulseras'],
    activa: false,
  },
];

const COMBOS_MOCK: Combo[] = [
  {
    id: 1,
    nombre: 'Set Gala Argentum',
    precio: 45000,
    items: [
      { nombre: 'Cadena de Plata 925', cantidad: 1 },
      { nombre: 'Dije Sol de Mayo', cantidad: 1 },
    ],
    activo: true,
  },
  {
    id: 2,
    nombre: 'Duo Gaucho',
    precio: 28500,
    items: [
      { nombre: 'Cinto de Cuero', cantidad: 1 },
      { nombre: 'Hebilla de Plata', cantidad: 1 },
    ],
    activo: true,
  },
];

function crearPromoFormVacio(): PromocionForm {
  return {
    id: null,
    nombre: '',
    tipoDescuento: 'PORCENTUAL',
    descuento: null,
    fechaDesde: '',
    fechaHasta: '',
    alcance: 'TODAS',
    categorias: [],
    activa: true,
  };
}

function crearComboFormVacio(): ComboForm {
  return {
    id: null,
    nombre: '',
    precio: null,
    items: [{ nombre: '', cantidad: 1 }],
    activo: true,
  };
}

@Component({
  selector: 'app-promos-combos',
  imports: [FormsModule],
  templateUrl: './promos-combos.component.html',
  styleUrl: './promos-combos.component.css',
})
export class PromosCombosComponent {
  readonly sucursales = SUCURSALES;
  readonly categorias = CATEGORIAS;
  readonly catalogoProductos = CATALOGO_PRODUCTOS;

  promociones = signal<Promocion[]>(PROMOCIONES_MOCK);
  combos = signal<Combo[]>(COMBOS_MOCK);
  panelAbierto = signal<TipoPanelAbierto>(null);

  promoForm: PromocionForm = crearPromoFormVacio();
  comboForm: ComboForm = crearComboFormVacio();
  nuevaCategoriaInput = '';

  typeaheadIndice = signal<number>(-1);
  queryTypeahead = signal<string>('');

  sugerencias = computed(() => {
    const q = this.queryTypeahead().toLowerCase().trim();
    if (!q) return this.catalogoProductos;
    return this.catalogoProductos.filter(p => p.toLowerCase().includes(q));
  });

  getPanelTitulo(): string {
    const panel = this.panelAbierto();
    if (!panel) return '';
    if (panel === 'PROMO') {
      return this.promoForm.id ? 'Editar Promoción' : 'Crear Promoción';
    }
    return this.comboForm.id ? 'Editar Combo' : 'Crear Combo';
  }

  clasesColumnaLista(): string {
    if (this.panelAbierto()) {
      return 'col-span-12 xl:col-span-8 flex flex-col gap-4';
    }
    return 'col-span-12 flex flex-col gap-4';
  }

  abrirPanelPromo(): void {
    this.promoForm = crearPromoFormVacio();
    this.nuevaCategoriaInput = '';
    this.panelAbierto.set('PROMO');
  }

  abrirPanelCombo(): void {
    this.comboForm = crearComboFormVacio();
    this.panelAbierto.set('COMBO');
  }

  cerrarPanel(): void {
    this.panelAbierto.set(null);
  }

  editarPromocion(promo: Promocion): void {
    this.promoForm = {
      id: promo.id,
      nombre: promo.nombre,
      tipoDescuento: promo.tipoDescuento,
      descuento: promo.descuento,
      fechaDesde: promo.fechaDesde,
      fechaHasta: promo.fechaHasta,
      alcance: promo.sucursales.length === 0 ? 'TODAS' : promo.sucursales[0],
      categorias: [...promo.categorias],
      activa: promo.activa,
    };
    this.nuevaCategoriaInput = '';
    this.panelAbierto.set('PROMO');
  }

  editarCombo(combo: Combo): void {
    this.comboForm = {
      id: combo.id,
      nombre: combo.nombre,
      precio: combo.precio,
      items: combo.items.map(i => ({ ...i })),
      activo: combo.activo,
    };
    this.panelAbierto.set('COMBO');
  }

  togglePromocion(id: number): void {
    this.promociones.update(list =>
      list.map(p => p.id === id ? { ...p, activa: !p.activa } : p)
    );
  }

  toggleCombo(id: number): void {
    this.combos.update(list =>
      list.map(c => c.id === id ? { ...c, activo: !c.activo } : c)
    );
  }

  guardarPromocion(): void {
    const f = this.promoForm;
    if (!f.nombre.trim() || !f.descuento) return;

    const sucursales = f.alcance === 'TODAS' ? [] : [f.alcance];
    const promo: Promocion = {
      id: f.id ?? Date.now(),
      nombre: f.nombre.trim(),
      tipoDescuento: f.tipoDescuento,
      descuento: f.descuento,
      fechaDesde: f.fechaDesde,
      fechaHasta: f.fechaHasta,
      sucursales,
      categorias: [...f.categorias],
      activa: f.activa,
    };

    if (f.id) {
      this.promociones.update(list => list.map(p => p.id === f.id ? promo : p));
    } else {
      this.promociones.update(list => [...list, promo]);
    }
    this.cerrarPanel();
  }

  guardarCombo(): void {
    const f = this.comboForm;
    if (!f.nombre.trim() || !f.precio) return;

    const combo: Combo = {
      id: f.id ?? Date.now(),
      nombre: f.nombre.trim(),
      precio: f.precio,
      items: f.items.filter(i => i.nombre.trim()),
      activo: f.activo,
    };

    if (f.id) {
      this.combos.update(list => list.map(c => c.id === f.id ? combo : c));
    } else {
      this.combos.update(list => [...list, combo]);
    }
    this.cerrarPanel();
  }

  agregarCategoria(): void {
    const cat = this.nuevaCategoriaInput.trim();
    if (!cat || this.promoForm.categorias.includes(cat)) {
      this.nuevaCategoriaInput = '';
      return;
    }
    this.promoForm.categorias = [...this.promoForm.categorias, cat];
    this.nuevaCategoriaInput = '';
  }

  quitarCategoria(cat: string): void {
    this.promoForm.categorias = this.promoForm.categorias.filter(c => c !== cat);
  }

  agregarItemCombo(): void {
    this.comboForm.items = [...this.comboForm.items, { nombre: '', cantidad: 1 }];
  }

  quitarItemCombo(index: number): void {
    this.comboForm.items = this.comboForm.items.filter((_, i) => i !== index);
    if (this.typeaheadIndice() === index) this.typeaheadIndice.set(-1);
  }

  onNombreItemChange(valor: string, idx: number): void {
    this.comboForm.items[idx].nombre = valor;
    this.queryTypeahead.set(valor);
    this.typeaheadIndice.set(idx);
  }

  abrirTypeahead(idx: number): void {
    this.queryTypeahead.set(this.comboForm.items[idx].nombre);
    this.typeaheadIndice.set(idx);
  }

  seleccionarProducto(nombre: string, idx: number): void {
    this.comboForm.items[idx].nombre = nombre;
    this.typeaheadIndice.set(-1);
  }

  cerrarTypeahead(): void {
    this.typeaheadIndice.set(-1);
  }

  togglePromoActiva(): void {
    this.promoForm.activa = !this.promoForm.activa;
  }

  toggleComboActivo(): void {
    this.comboForm.activo = !this.comboForm.activo;
  }

  formatearDescuento(promo: Promocion): string {
    if (promo.tipoDescuento === 'PORCENTUAL') return `${promo.descuento}% OFF`;
    return `$${promo.descuento.toLocaleString('es-AR')} OFF`;
  }

  formatearPeso(valor: number): string {
    return `$${valor.toLocaleString('es-AR')}`;
  }

  formatearFecha(fecha: string): string {
    if (!fecha) return '';
    const [year, month, day] = fecha.split('-');
    return `${day}/${month}/${year}`;
  }

  alcanceTexto(promo: Promocion): string {
    if (!promo.sucursales.length) return 'Todas las sucursales';
    return promo.sucursales.join(', ');
  }
}
