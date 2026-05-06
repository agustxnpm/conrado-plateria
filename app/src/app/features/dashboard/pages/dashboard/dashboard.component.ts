import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgxEchartsDirective, provideEchartsCore } from 'ngx-echarts';
import { AuthService } from '../../../../core/services/auth.service';
import * as echarts from 'echarts/core';
import { LineChart, BarChart } from 'echarts/charts';
import {
  GridComponent,
  TooltipComponent,
  LegendComponent,
} from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';
import type { EChartsOption } from 'echarts';

echarts.use([
  LineChart,
  BarChart,
  GridComponent,
  TooltipComponent,
  LegendComponent,
  CanvasRenderer,
]);

export interface CajaResumen {
  sucursal: string;
  estado: 'ABIERTA' | 'CERRADA';
  apertura: string;
  cierre: string | null;
  totalEfectivo: number;
  totalTransferencia: number;
  totalMercadoPago: number;
}

export interface GastoItem {
  sucursal: string;
  descripcion: string;
  monto: number;
  categoria: string;
  fecha: string;
}

export interface PedidoPersonalizado {
  numero: string;
  cliente: string;
  producto: string;
  sucursal: string;
  estado: 'PENDIENTE' | 'EN_TALLER' | 'LISTO' | 'ENTREGADO';
  senia: number;
  total: number;
  fecha: string;
}

export interface Traspaso {
  numero: string;
  producto: string;
  cantidad: number;
  origen: string;
  destino: string;
  estado: 'SOLICITADO' | 'EN_CAMINO' | 'RECIBIDO';
  fecha: string;
}

type PeriodoChart = 'dia' | 'semana' | 'mes';

@Component({
  selector: 'app-dashboard',
  imports: [CommonModule, NgxEchartsDirective],
  providers: [provideEchartsCore({ echarts })],
  templateUrl: './dashboard.component.html',
})
export class DashboardComponent implements OnInit {
  private readonly authService = inject(AuthService);

  get sucursalActual(): string {
    return this.authService.usuarioActual()?.sucursalNombre ?? 'Todas las sucursales';
  }

  // --- KPIs ---
  ventasMensuales = 248500;
  variacionVentas = 12.5;
  porcentajeSucursal = 45;
  grabadosPendientes = 34;
  grabadosAtrasados = 8;

  // --- Chart ---
  ventasChartOption: EChartsOption = {};
  periodoChart: PeriodoChart = 'mes';

  private readonly datosPorPeriodo: Record<PeriodoChart, { xAxis: string[]; mercedesCentro: number[]; mercedesNorte: number[]; curuzuCuatia: number[] }> = {
    dia: {
      xAxis: ['29/04', '30/04', '01/05', '02/05', '03/05', '04/05', '05/05'],
      mercedesCentro: [8200, 9100, 7800, 11200, 13400, 15600, 9800],
      mercedesNorte: [5100, 5900, 5400, 7300, 8700, 9200, 6100],
      curuzuCuatia: [4200, 4800, 4100, 5900, 7100, 7800, 5200],
    },
    semana: {
      xAxis: ['07/04–13/04', '14/04–20/04', '21/04–27/04', '28/04–04/05'],
      mercedesCentro: [54000, 67000, 72000, 84000],
      mercedesNorte: [34000, 41000, 48000, 54000],
      curuzuCuatia: [28000, 33000, 38000, 44000],
    },
    mes: {
      xAxis: ['Ene', 'Feb', 'Mar', 'Abr', 'May'],
      mercedesCentro: [62000, 71000, 68000, 84000, 97000],
      mercedesNorte: [41000, 48000, 45000, 56000, 64200],
      curuzuCuatia: [35000, 38000, 42000, 44000, 51000],
    },
  };

  // --- Cajas ---
  cajas: CajaResumen[] = [
    {
      sucursal: 'Mercedes Centro',
      estado: 'ABIERTA',
      apertura: '09:00',
      cierre: null,
      totalEfectivo: 45200,
      totalTransferencia: 32100,
      totalMercadoPago: 18700,
    },
    {
      sucursal: 'Mercedes Norte',
      estado: 'ABIERTA',
      apertura: '09:30',
      cierre: null,
      totalEfectivo: 28400,
      totalTransferencia: 21500,
      totalMercadoPago: 14300,
    },
    {
      sucursal: 'Curuzú Cuatiá',
      estado: 'CERRADA',
      apertura: '09:00',
      cierre: '18:00',
      totalEfectivo: 31000,
      totalTransferencia: 18900,
      totalMercadoPago: 12600,
    },
  ];

  // --- Gastos ---
  gastos: GastoItem[] = [
    { sucursal: 'Mercedes Centro', descripcion: 'Limpieza semanal', monto: 4500, categoria: 'Servicios', fecha: '05/05/2026' },
    { sucursal: 'Mercedes Norte', descripcion: 'Insumos de taller', monto: 8200, categoria: 'Insumos', fecha: '05/05/2026' },
    { sucursal: 'Curuzú Cuatiá', descripcion: 'Bolsas y packaging', monto: 3100, categoria: 'Insumos', fecha: '04/05/2026' },
    { sucursal: 'Mercedes Centro', descripcion: 'Reparación vitrina', monto: 12000, categoria: 'Mantenimiento', fecha: '04/05/2026' },
    { sucursal: 'Mercedes Norte', descripcion: 'Tóner impresora', monto: 2800, categoria: 'Oficina', fecha: '03/05/2026' },
  ];

  // --- Pedidos personalizados ---
  pedidos: PedidoPersonalizado[] = [
    { numero: '#GR-2094', cliente: 'Elena Rodríguez', producto: 'Mate de Plata', sucursal: 'Mercedes Centro', estado: 'EN_TALLER', senia: 3750, total: 7500, fecha: 'Hoy' },
    { numero: '#GR-2088', cliente: 'Isabella Santos', producto: 'Hebilla de Alpaca', sucursal: 'Mercedes Norte', estado: 'EN_TALLER', senia: 2200, total: 4400, fecha: 'Ayer' },
    { numero: '#GR-2075', cliente: 'Carlos Mendoza', producto: 'Cuchillo de Plata', sucursal: 'Curuzú Cuatiá', estado: 'LISTO', senia: 4500, total: 9000, fecha: '12 Abr' },
    { numero: '#GR-2069', cliente: 'Sofía García', producto: 'Pulsera grabada', sucursal: 'Mercedes Centro', estado: 'PENDIENTE', senia: 1800, total: 3600, fecha: '10 Abr' },
    { numero: '#GR-2061', cliente: 'Martín López', producto: 'Anillo de compromiso', sucursal: 'Mercedes Norte', estado: 'PENDIENTE', senia: 6000, total: 12000, fecha: '08 Abr' },
  ];

  // --- Traspasos ---
  traspasos: Traspaso[] = [
    { numero: '#TR-089', producto: 'Cadena Veneciana 925', cantidad: 3, origen: 'Mercedes Centro', destino: 'Mercedes Norte', estado: 'EN_CAMINO', fecha: '05/05/2026' },
    { numero: '#TR-088', producto: 'Anillo Pampa x5', cantidad: 5, origen: 'Curuzú Cuatiá', destino: 'Mercedes Centro', estado: 'SOLICITADO', fecha: '04/05/2026' },
    { numero: '#TR-085', producto: 'Hebilla Gaucho', cantidad: 2, origen: 'Mercedes Norte', destino: 'Curuzú Cuatiá', estado: 'RECIBIDO', fecha: '02/05/2026' },
    { numero: '#TR-082', producto: 'Dije Corazón', cantidad: 8, origen: 'Mercedes Centro', destino: 'Curuzú Cuatiá', estado: 'RECIBIDO', fecha: '01/05/2026' },
  ];

  ngOnInit(): void {
    this.ventasChartOption = this.buildChartOption(this.periodoChart);
  }

  cambiarPeriodo(periodo: PeriodoChart): void {
    this.periodoChart = periodo;
    this.ventasChartOption = this.buildChartOption(periodo);
  }

  private buildChartOption(periodo: PeriodoChart): EChartsOption {
    const d = this.datosPorPeriodo[periodo];
    return {
      tooltip: {
        trigger: 'axis',
        backgroundColor: '#ffffff',
        borderColor: '#e5e2e1',
        borderWidth: 1,
        textStyle: { color: '#1c1b1b', fontFamily: 'Inter', fontSize: 13 },
        formatter: (params: any) => {
          const rows = params
            .map((p: any) => `<span style="font-weight:600">${p.seriesName}</span>: $${p.value.toLocaleString('es-AR')}`)
            .join('<br/>');
          return `<b>${params[0].axisValue}</b><br/>${rows}`;
        },
      },
      legend: {
        data: ['Mercedes Centro', 'Mercedes Norte', 'Curuzú Cuatiá'],
        bottom: 0,
        textStyle: { color: '#444748', fontFamily: 'Inter', fontSize: 12 },
        icon: 'circle',
        itemWidth: 8,
        itemHeight: 8,
      },
      grid: { left: 16, right: 16, top: 8, bottom: 40, containLabel: true },
      xAxis: {
        type: 'category',
        data: d.xAxis,
        axisLine: { lineStyle: { color: '#c4c7c7' } },
        axisTick: { show: false },
        axisLabel: { color: '#444748', fontFamily: 'Inter', fontSize: 12 },
      },
      yAxis: {
        type: 'value',
        axisLabel: {
          color: '#444748',
          fontFamily: 'Inter',
          fontSize: 12,
          formatter: (v: number) => `$${v / 1000}k`,
        },
        splitLine: { lineStyle: { color: '#f1edec' } },
        axisLine: { show: false },
        axisTick: { show: false },
      },
      series: [
        {
          name: 'Mercedes Centro',
          type: 'line',
          smooth: true,
          symbol: 'circle',
          symbolSize: 6,
          data: d.mercedesCentro,
          lineStyle: { color: '#1e1e1e', width: 2 },
          itemStyle: { color: '#1e1e1e' },
          areaStyle: { color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: 'rgba(30,30,30,0.08)' }, { offset: 1, color: 'rgba(30,30,30,0)' }] } },
        },
        {
          name: 'Mercedes Norte',
          type: 'line',
          smooth: true,
          symbol: 'circle',
          symbolSize: 6,
          data: d.mercedesNorte,
          lineStyle: { color: '#747878', width: 2 },
          itemStyle: { color: '#747878' },
        },
        {
          name: 'Curuzú Cuatiá',
          type: 'line',
          smooth: true,
          symbol: 'circle',
          symbolSize: 6,
          data: d.curuzuCuatia,
          lineStyle: { color: '#c4c7c7', width: 2 },
          itemStyle: { color: '#c4c7c7' },
        },
      ],
    };
  }

  // --- Helpers ---
  totalCaja(caja: CajaResumen): number {
    return caja.totalEfectivo + caja.totalTransferencia + caja.totalMercadoPago;
  }

  estadoPedidoLabel(estado: PedidoPersonalizado['estado']): string {
    const map: Record<string, string> = {
      PENDIENTE: 'Pendiente',
      EN_TALLER: 'En Taller',
      LISTO: 'Listo',
      ENTREGADO: 'Entregado',
    };
    return map[estado];
  }

  estadoPedidoClasses(estado: PedidoPersonalizado['estado']): string {
    const map: Record<string, string> = {
      PENDIENTE: 'bg-[#dfe2ee] text-[#424750]',
      EN_TALLER: 'bg-amber-100 text-amber-800',
      LISTO: 'bg-emerald-100 text-emerald-800',
      ENTREGADO: 'bg-neutral-100 text-neutral-500',
    };
    return map[estado];
  }

  estadoTraspasoClasses(estado: Traspaso['estado']): string {
    const map: Record<string, string> = {
      SOLICITADO: 'bg-[#dfe2ee] text-[#424750]',
      EN_CAMINO: 'bg-amber-100 text-amber-800',
      RECIBIDO: 'bg-emerald-100 text-emerald-800',
    };
    return map[estado];
  }
}

