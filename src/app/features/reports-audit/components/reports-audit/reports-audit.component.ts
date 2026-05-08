import {
  Component,
  OnInit,
  OnDestroy,
  AfterViewInit,
  ElementRef,
  ViewChild,
  PLATFORM_ID,
  Inject
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ReportsAuditService } from '@features/reports-audit/services/reports-audit.service';
import {
  DashboardCompleto
} from '@core/models/audit/dashboard.interface';
import { BeneficiaryListItem } from '@core/models/beneficiary/beneficiary-list-item.interface';
import { Chart, registerables } from 'chart.js';
import * as XLSX from 'xlsx';

Chart.register(...registerables);

@Component({
  selector: 'app-reports-audit',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './reports-audit.component.html',
  styleUrl: './reports-audit.component.scss'
})
export class ReportsAuditComponent implements OnInit, AfterViewInit, OnDestroy {

  @ViewChild('barChartCanvas')   barChartCanvas!:   ElementRef<HTMLCanvasElement>;
  @ViewChild('pieChartCanvas')   pieChartCanvas!:   ElementRef<HTMLCanvasElement>;
  @ViewChild('lineChartCanvas')  lineChartCanvas!:  ElementRef<HTMLCanvasElement>;
  @ViewChild('radarChartCanvas') radarChartCanvas!: ElementRef<HTMLCanvasElement>;
  @ViewChild('visualContent')    visualContent!:    ElementRef<HTMLDivElement>;

  // â”€â”€ Estado general â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  isLoading = true;
  errorMessage = '';

  // â”€â”€ Dashboard â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  dashboard: DashboardCompleto | null = null;

  // â”€â”€ Beneficiarios (reporte consolidado) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  beneficiaries: BeneficiaryListItem[] = [];
  isLoadingBenef = false;
  benefPage = 1;
  benefPageSize = 20;
  benefTotal = 0;
  benefTotalPages = 0;

  // â”€â”€ GrÃ¡ficos â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  private barChart:   Chart | null = null;
  private pieChart:   Chart | null = null;
  private lineChart:  Chart | null = null;
  private radarChart: Chart | null = null;

  // â”€â”€ Vista activa â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  activeView: 'visual' | 'consolidado' = 'visual';

  private isBrowser: boolean;

  constructor(
    private reportsService: ReportsAuditService,
    @Inject(PLATFORM_ID) platformId: Object
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  ngOnInit(): void {
    this.loadDashboard();
  }

  ngAfterViewInit(): void {}

  ngOnDestroy(): void {
    this.destroyCharts();
  }

  // â”€â”€ Carga de datos â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

  async loadDashboard(): Promise<void> {
    this.isLoading = true;
    this.errorMessage = '';
    try {
      const res = await this.reportsService.getDashboardCompleto();
      if (res.success && res.data) {
        this.dashboard = res.data;
        if (this.isBrowser) {
          setTimeout(() => this.buildCharts(), 0);
        }
      }
    } catch {
      this.errorMessage = 'Error al cargar el dashboard. Intente nuevamente.';
    } finally {
      this.isLoading = false;
    }
  }

  async loadBeneficiaries(page: number = 1): Promise<void> {
    this.isLoadingBenef = true;
    try {
      const res = await this.reportsService.getBeneficiariesPaged(page, this.benefPageSize);
      if (res.success && res.data) {
        this.beneficiaries    = res.data.items;
        this.benefTotal       = res.data.totalCount;
        this.benefTotalPages  = res.data.totalPages;
        this.benefPage        = page;
      }
    } catch {
      this.beneficiaries = [];
    } finally {
      this.isLoadingBenef = false;
    }
  }

  // â”€â”€ PaginaciÃ³n beneficiarios â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

  goToBenefPage(page: number): void {
    if (page < 1 || page > this.benefTotalPages) return;
    this.loadBeneficiaries(page);
  }

  get benefPages(): number[] {
    return Array.from({ length: this.benefTotalPages }, (_, i) => i + 1);
  }

  // â”€â”€ ConstrucciÃ³n de grÃ¡ficos â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

  private buildCharts(): void {
    if (!this.dashboard) return;
    this.destroyCharts();
    this.buildBarChart();
    this.buildPieChart();
    this.buildLineChart();
    this.buildRadarChart();
  }

  private buildBarChart(): void {
    if (!this.barChartCanvas) return;
    const data = this.dashboard!.distribucionDiscapacidad;
    this.barChart = new Chart(this.barChartCanvas.nativeElement, {
      type: 'bar',
      data: {
        labels: data.map(d => this.shortLabel(d.tipoDiscapacidad)),
        datasets: [{
          label: 'Beneficiarios',
          data: data.map(d => d.cantidad),
          backgroundColor: [
            '#3b82f6','#22c55e','#f59e0b','#ef4444','#8b5cf6','#14b8a6','#f97316'
          ],
          borderRadius: 6,
          borderSkipped: false
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { display: false } },
          y: { grid: { color: '#e5e7eb' }, beginAtZero: true }
        }
      }
    });
  }

  private buildPieChart(): void {
    if (!this.pieChartCanvas) return;
    const data = this.dashboard!.distribucionRiesgo;
    const colorMap: Record<string, string> = {
      'Riesgo Alto':  '#ef4444',
      'Riesgo Medio': '#f59e0b',
      'Riesgo Bajo':  '#22c55e'
    };
    this.pieChart = new Chart(this.pieChartCanvas.nativeElement, {
      type: 'pie',
      data: {
        labels: data.map(d => `${d.title}: ${(d.porcent * 100).toFixed(0)}%`),
        datasets: [{
          data: data.map(d => d.count),
          backgroundColor: data.map(d => colorMap[d.title] ?? '#94a3b8'),
          borderWidth: 2,
          borderColor: '#fff'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: { font: { size: 12 }, padding: 12 }
          }
        }
      }
    });
  }

  private buildLineChart(): void {
    if (!this.lineChartCanvas) return;
    const data = this.dashboard!.evolucionMensual;
    this.lineChart = new Chart(this.lineChartCanvas.nativeElement, {
      type: 'line',
      data: {
        labels: data.map(d => this.formatPeriod(d.periodo)),
        datasets: [
          {
            label: 'Atenciones',
            data: data.map(d => d.cantidad),
            borderColor: '#3b82f6',
            backgroundColor: 'rgba(59,130,246,0.08)',
            tension: 0.4,
            fill: true,
            pointBackgroundColor: '#3b82f6',
            pointRadius: 4
          },
          {
            label: 'Acumulado',
            data: data.map(d => d.acumulado),
            borderColor: '#22c55e',
            backgroundColor: 'rgba(34,197,94,0.05)',
            tension: 0.4,
            fill: false,
            pointBackgroundColor: '#22c55e',
            pointRadius: 3,
            borderDash: [4, 4]
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: true, position: 'top', labels: { font: { size: 12 } } }
        },
        scales: {
          x: { grid: { display: false } },
          y: { grid: { color: '#e5e7eb' }, beginAtZero: true }
        }
      }
    });
  }

  private buildRadarChart(): void {
    if (!this.radarChartCanvas || !this.dashboard) return;
    const kpi = this.dashboard.kpIs;
    this.radarChart = new Chart(this.radarChartCanvas.nativeElement, {
      type: 'radar',
      data: {
        labels: ['PrecisiÃ³n', 'Recall', 'F1-Score', 'Usuarios Activos\n(norm.)', 'Clasif. Hoy\n(norm.)'],
        datasets: [{
          label: 'Modelo IA',
          data: [
            kpi.precision * 100,
            kpi.recall    * 100,
            kpi.f1Score   * 100,
            Math.min(kpi.usuariosActivos / 100 * 100, 100),
            Math.min(kpi.clasificacionesHoy / 50 * 100, 100)
          ],
          backgroundColor: 'rgba(37,99,235,0.15)',
          borderColor: '#2563eb',
          pointBackgroundColor: '#2563eb',
          pointRadius: 4,
          borderWidth: 2
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          r: {
            beginAtZero: true,
            max: 100,
            ticks: { stepSize: 20, font: { size: 10 } },
            pointLabels: { font: { size: 11 } },
            grid: { color: '#e5e7eb' }
          }
        },
        plugins: {
          legend: { display: false }
        }
      }
    });
  }

  private destroyCharts(): void {
    this.barChart?.destroy();
    this.pieChart?.destroy();
    this.lineChart?.destroy();
    this.radarChart?.destroy();
    this.barChart   = null;
    this.pieChart   = null;
    this.lineChart  = null;
    this.radarChart = null;
  }

  // â”€â”€ Cambio de tab â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

  setView(view: 'visual' | 'consolidado'): void {
    this.activeView = view;
    if (view === 'visual' && this.isBrowser) {
      setTimeout(() => this.buildCharts(), 50);
    }
    if (view === 'consolidado' && this.beneficiaries.length === 0) {
      this.loadBeneficiaries(1);
    }
  }

  // â”€â”€ Getters de KPIs â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

  get totalBeneficiarios(): number {
    return this.dashboard?.distribucionDiscapacidad.reduce((s, d) => s + d.cantidad, 0) ?? 0;
  }

  get riesgoAlto() {
    return this.dashboard?.distribucionRiesgo.find(r => r.title === 'Riesgo Alto');
  }

  get riesgoMedio() {
    return this.dashboard?.distribucionRiesgo.find(r => r.title === 'Riesgo Medio');
  }

  get riesgoBajo() {
    return this.dashboard?.distribucionRiesgo.find(r => r.title === 'Riesgo Bajo');
  }

  get registrosCompletos(): number {
    return Math.round((this.dashboard?.kpIs.precision ?? 0) * 100);
  }

  // â”€â”€ Totalizados (consolidado) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

  get totalAlto():  number { return this.riesgoAlto?.count  ?? 0; }
  get totalMedio(): number { return this.riesgoMedio?.count ?? 0; }
  get totalBajo():  number { return this.riesgoBajo?.count  ?? 0; }

  // â”€â”€ Exportar PDF â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

  exportPdf(): void {
    if (!this.isBrowser) return;
    window.print();
  }

  // â”€â”€ Exportar Excel (hasta 500 registros) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

  async exportExcel(): Promise<void> {
    let data = this.beneficiaries;
    try {
      const res = await this.reportsService.getBeneficiariesPaged(1, 500);
      if (res.success && res.data) {
        data = res.data.items;
      }
    } catch { /* usar datos ya cargados */ }

    const wsData = data.map(b => ({
      'ID':               b.idBeneficiario,
      'Tipo Documento':   b.tipoDocumento,
      'Nro. Documento':   b.numeroDocumento,
      'Nombre Completo':  b.nombreCompleto,
      'Tipo Discapacidad': b.tipoDiscapacidad,
      'Edad':             b.edad,
      'Nivel de Riesgo':  b.nivelRiesgo,
      'Score Modelo':     b.scoreModelo.toFixed(4),
      'Rango Ingresos':   b.rangoIngresos,
      'Servicios BÃ¡sicos': b.serviciosBasicos ?? '-'
    }));

    const ws = XLSX.utils.json_to_sheet(wsData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Beneficiarios');
    XLSX.writeFile(wb, `reporte-consolidado-${new Date().toISOString().slice(0, 10)}.xlsx`);
  }

  // â”€â”€ Helpers de estilo â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

  nivelRiesgoClass(nivel: string): string {
    const n = nivel?.toUpperCase();
    if (n === 'ALTO')  return 'badge-alto';
    if (n === 'MEDIO') return 'badge-medio';
    if (n === 'BAJO')  return 'badge-bajo';
    return 'badge-default';
  }

  formatDate(dateStr: string): string {
    if (!dateStr) return '-';
    return new Date(dateStr).toLocaleDateString('es-PE', {
      day: '2-digit', month: '2-digit', year: 'numeric'
    });
  }

  formatTime(dateStr: string): string {
    if (!dateStr) return '-';
    return new Date(dateStr).toLocaleTimeString('es-PE', {
      hour: '2-digit', minute: '2-digit'
    }) + ' hrs';
  }

  formatReentrenamiento(dateStr: string): string {
    if (!dateStr) return '-';
    return new Date(dateStr).toLocaleDateString('es-PE', {
      day: '2-digit', month: 'short'
    });
  }

  private shortLabel(label: string): string {
    const map: Record<string, string> = {
      'FÃ­sica o motora':       'Motora',
      'Mental o psicosocial':  'Psicosocial',
      'Auditiva':              'Auditiva',
      'Visual':                'Visual',
      'MÃºltiple':              'MÃºltiple',
      'Intelectual':           'Intelectual',
      'Otro':                  'Otro'
    };
    return map[label] ?? label;
  }

  private formatPeriod(periodo: string): string {
    if (!periodo) return '';
    const [, month] = periodo.split('-');
    const months = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];
    return months[parseInt(month, 10) - 1] ?? periodo;
  }
}

