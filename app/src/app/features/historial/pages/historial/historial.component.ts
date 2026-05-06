import { Component, inject, signal, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HistorialService, Venta } from '../../../../core/services/historial.service';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

type OrdenCampo = 'fecha' | 'total' | 'sucursal';

@Component({
  selector: 'app-historial',
  imports: [FormsModule],
  templateUrl: './historial.component.html',
  styleUrl: './historial.component.css',
})
export class HistorialComponent {
  private readonly historialService = inject(HistorialService);

  readonly busqueda = signal('');
  readonly filtroSucursal = signal('todas');
  readonly filtroMetodoPago = signal('todos');
  readonly filtroTipo = signal('todos');
  readonly filtroFechaDesde = signal('');
  readonly filtroFechaHasta = signal('');
  readonly ordenPor = signal<OrdenCampo>('fecha');
  readonly ordenDesc = signal(true);
  readonly ventaExpandida = signal<string | null>(null);
  readonly paginaActual = signal(1);
  readonly itemsPorPagina = 10;

  readonly sucursales = ['Mercedes Centro', 'Mercedes Norte', 'Curuzú Cuatiá'];

  readonly ventasFiltradas = computed(() => {
    let ventas = this.historialService.ventas();
    const busq = this.busqueda().toLowerCase().trim();
    const sucursal = this.filtroSucursal();
    const metodoPago = this.filtroMetodoPago();
    const tipo = this.filtroTipo();
    const fechaDesde = this.filtroFechaDesde();
    const fechaHasta = this.filtroFechaHasta();

    if (busq) {
      ventas = ventas.filter(v =>
        v.id.toLowerCase().includes(busq) ||
        (v.cliente ?? '').toLowerCase().includes(busq) ||
        v.vendedor.toLowerCase().includes(busq) ||
        v.sucursalNombre.toLowerCase().includes(busq) ||
        v.items.some(i => i.descripcion.toLowerCase().includes(busq) || (i.grabadoTexto ?? '').toLowerCase().includes(busq))
      );
    }
    if (sucursal !== 'todas') {
      ventas = ventas.filter(v => v.sucursalNombre === sucursal);
    }
    if (metodoPago !== 'todos') {
      ventas = ventas.filter(v => v.metodoPago === metodoPago);
    }
    if (tipo === 'con-grabado') {
      ventas = ventas.filter(v => v.tieneGrabado);
    } else if (tipo === 'sin-grabado') {
      ventas = ventas.filter(v => !v.tieneGrabado);
    }
    if (fechaDesde) {
      const [y, m, d] = fechaDesde.split('-').map(Number);
      const desde = new Date(y, m - 1, d, 0, 0, 0, 0);
      ventas = ventas.filter(v => v.fecha >= desde);
    }
    if (fechaHasta) {
      const [y, m, d] = fechaHasta.split('-').map(Number);
      const hasta = new Date(y, m - 1, d, 23, 59, 59, 999);
      ventas = ventas.filter(v => v.fecha <= hasta);
    }

    const campo = this.ordenPor();
    const desc = this.ordenDesc();
    return [...ventas].sort((a, b) => {
      let cmp = 0;
      if (campo === 'fecha') cmp = a.fecha.getTime() - b.fecha.getTime();
      else if (campo === 'total') cmp = a.total - b.total;
      else if (campo === 'sucursal') cmp = a.sucursalNombre.localeCompare(b.sucursalNombre);
      return desc ? -cmp : cmp;
    });
  });

  readonly totalPaginas = computed(() =>
    Math.max(1, Math.ceil(this.ventasFiltradas().length / this.itemsPorPagina))
  );

  readonly ventasPaginadas = computed(() => {
    const inicio = (this.paginaActual() - 1) * this.itemsPorPagina;
    return this.ventasFiltradas().slice(inicio, inicio + this.itemsPorPagina);
  });

  readonly primerItem = computed(() =>
    this.ventasFiltradas().length === 0 ? 0 : (this.paginaActual() - 1) * this.itemsPorPagina + 1
  );

  readonly ultimoItem = computed(() =>
    Math.min(this.paginaActual() * this.itemsPorPagina, this.ventasFiltradas().length)
  );

  readonly stats = computed(() => {
    const v = this.ventasFiltradas();
    return {
      total: v.length,
      recaudado: v.reduce((acc, venta) => acc + venta.total, 0),
      conGrabado: v.filter(venta => venta.tieneGrabado).length,
    };
  });

  tieneAlgunFiltro(): boolean {
    return (
      this.busqueda() !== '' ||
      this.filtroSucursal() !== 'todas' ||
      this.filtroMetodoPago() !== 'todos' ||
      this.filtroTipo() !== 'todos' ||
      this.filtroFechaDesde() !== '' ||
      this.filtroFechaHasta() !== ''
    );
  }

  toggleExpand(id: string): void {
    this.ventaExpandida.update(actual => (actual === id ? null : id));
  }

  estaExpandida(id: string): boolean {
    return this.ventaExpandida() === id;
  }

  cambiarOrden(campo: OrdenCampo): void {
    if (this.ordenPor() === campo) {
      this.ordenDesc.update(d => !d);
    } else {
      this.ordenPor.set(campo);
      this.ordenDesc.set(true);
    }
    this.paginaActual.set(1);
  }

  iconoOrden(campo: string): string {
    if (this.ordenPor() !== campo) return 'unfold_more';
    return this.ordenDesc() ? 'keyboard_arrow_down' : 'keyboard_arrow_up';
  }

  resetFiltros(): void {
    this.busqueda.set('');
    this.filtroSucursal.set('todas');
    this.filtroMetodoPago.set('todos');
    this.filtroTipo.set('todos');
    this.filtroFechaDesde.set('');
    this.filtroFechaHasta.set('');
    this.paginaActual.set(1);
  }

  paginaAnterior(): void {
    if (this.paginaActual() > 1) this.paginaActual.update(p => p - 1);
  }

  paginaSiguiente(): void {
    if (this.paginaActual() < this.totalPaginas()) this.paginaActual.update(p => p + 1);
  }

  formatearFecha(fecha: Date): string {
    return fecha.toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric' });
  }

  formatearHora(fecha: Date): string {
    return fecha.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' });
  }

  formatearMetodoPago(metodo: string): string {
    const map: Record<string, string> = {
      EFECTIVO: 'Efectivo',
      TRANSFERENCIA: 'Transferencia',
      MERCADO_PAGO: 'Mercado Pago',
    };
    return map[metodo] ?? metodo;
  }

  iconoMetodoPago(metodo: string): string {
    const map: Record<string, string> = {
      EFECTIVO: 'payments',
      TRANSFERENCIA: 'account_balance',
      MERCADO_PAGO: 'qr_code_scanner',
    };
    return map[metodo] ?? 'credit_card';
  }

  formatearMonto(monto: number): string {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS',
      maximumFractionDigits: 0,
    }).format(monto);
  }

  tipoChipClass(tipo: string): string {
    if (tipo === 'GRABADO') return 'bg-secondary-container text-on-secondary-container';
    if (tipo === 'COMBO') return 'bg-primary-container text-on-primary-container';
    return 'bg-surface-container-high text-on-surface-variant';
  }

  rowClass(id: string): string {
    const base = 'border-b border-outline-variant cursor-pointer transition-colors hover:bg-surface-container-low';
    return this.estaExpandida(id) ? `${base} bg-surface-container-low` : base;
  }

  descargarPdf(): void {
    const ventas = this.ventasFiltradas();
    const stats = this.stats();
    const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
    const pageW = doc.internal.pageSize.getWidth();
    const margen = 14;

    // ── Encabezado ─────────────────────────────────────────────────
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.setTextColor(28, 27, 27);
    doc.text('CONRADO PLATERÍA', margen, 18);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(68, 71, 72);
    doc.text('Historial de Ventas', margen, 24);

    const fechaGen = new Date().toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric' });
    doc.setFontSize(9);
    doc.setTextColor(116, 120, 120);
    doc.text(`Generado el ${fechaGen}`, margen, 29);

    // ── Mini stats ─────────────────────────────────────────────────
    const statW = 60;
    const statH = 16;
    const statY = 34;
    const statsData = [
      { label: 'VENTAS', value: String(stats.total) },
      { label: 'TOTAL RECAUDADO', value: this.formatearMonto(stats.recaudado) },
      { label: 'CON GRABADO', value: String(stats.conGrabado) },
    ];
    statsData.forEach((s, i) => {
      const x = margen + i * (statW + 4);
      doc.setDrawColor(196, 199, 199);
      doc.setFillColor(247, 243, 242);
      doc.roundedRect(x, statY, statW, statH, 2, 2, 'FD');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7);
      doc.setTextColor(68, 71, 72);
      doc.text(s.label, x + 4, statY + 5);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      doc.setTextColor(28, 27, 27);
      doc.text(s.value, x + 4, statY + 13);
    });

    // ── Tabla principal ────────────────────────────────────────────
    const filas = ventas.map(v => {
      const itemsTexto = v.items
        .map(i => {
          const base = `${i.descripcion} · x${i.cantidad} · ${this.formatearMonto(i.subtotal)}`;
          return i.grabadoTexto ? `${base}\n  "${i.grabadoTexto}"` : base;
        })
        .join('\n');
      return [
        v.id,
        `${this.formatearFecha(v.fecha)}\n${this.formatearHora(v.fecha)}`,
        v.sucursalNombre,
        v.cliente ? `${v.vendedor}\n${v.cliente}` : v.vendedor,
        itemsTexto,
        this.formatearMetodoPago(v.metodoPago),
        this.formatearMonto(v.total),
      ];
    });

    autoTable(doc, {
      startY: statY + statH + 6,
      margin: { left: margen, right: margen },
      head: [['N°', 'Fecha · Hora', 'Sucursal', 'Vendedor / Cliente', 'Items', 'Método', 'Total']],
      body: filas,
      styles: {
        font: 'helvetica',
        fontSize: 8,
        cellPadding: 3,
        textColor: [28, 27, 27],
        lineColor: [196, 199, 199],
        lineWidth: 0.3,
      },
      headStyles: {
        fillColor: [30, 30, 30],
        textColor: [255, 255, 255],
        fontSize: 7,
        fontStyle: 'bold',
        halign: 'left',
      },
      alternateRowStyles: {
        fillColor: [247, 243, 242],
      },
      columnStyles: {
        0: { cellWidth: 18, font: 'courier', fontSize: 7 },
        1: { cellWidth: 26 },
        2: { cellWidth: 36 },
        3: { cellWidth: 38 },
        4: { cellWidth: 'auto' },
        5: { cellWidth: 28 },
        6: { cellWidth: 30, halign: 'right', fontStyle: 'bold' },
      },
      didDrawPage: (data) => {
        // Pie de página
        const pageCount = (doc as unknown as { internal: { getNumberOfPages(): number } }).internal.getNumberOfPages();
        doc.setFontSize(8);
        doc.setTextColor(116, 120, 120);
        doc.text(
          `Página ${data.pageNumber} de ${pageCount}`,
          pageW - margen,
          doc.internal.pageSize.getHeight() - 8,
          { align: 'right' }
        );
        doc.text('Conrado Platería — Historial de Ventas', margen, doc.internal.pageSize.getHeight() - 8);
      },
    });

    // ── Total final ────────────────────────────────────────────────
    const finalY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 6;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(28, 27, 27);
    doc.text(`Total recaudado: ${this.formatearMonto(stats.recaudado)}`, pageW - margen, finalY, { align: 'right' });

    doc.save(`historial-ventas-${fechaGen.replace(/\//g, '-')}.pdf`);
  }
}
