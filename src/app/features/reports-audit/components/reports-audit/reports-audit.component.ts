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
  DashboardCompleto,
  AuditoriaDashboardItem,
  AuditoriasPagedResponse
} from '@core/models/audit/dashboard.interface';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

@Component({
  selector: 'app-reports-audit',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './reports-audit.component.html',
  styleUrl: './reports-audit.component.scss'
})
export class ReportsAuditComponent implements OnInit, AfterViewInit, OnDestroy {

  @ViewChild('barChartCanvas') barChartCanvas!: ElementRef<HTMLCanvasElement>;
  @ViewChild('pieChartCanvas') pieChartCanvas!: ElementRef<HTMLCanvasElement>;
  @ViewChild('lineChartCanvas') lineChartCanvas!: ElementRef<HTMLCanvasElement>;

  // Estado general
  isLoading = true;
  errorMessage = '';

  // Datos del dashboard
  dashboard: DashboardCompleto | null = null;

  // Auditorías
  auditorias: AuditoriaDashboardItem[] = [];
  auditPage = 1;
  auditPageSize = 10;
  auditTotal = 0;
  auditTotalPages = 0;
  isLoadingAudit = false;

  // Gráficos
  private barChart: Chart | null = null;
  private pieChart: Chart | null = null;
  private lineChart: Chart | null = null;

  // Vista activa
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
    this.loadAuditorias();
  }

  ngAfterViewInit(): void {
    // los gráficos se crean cuando llegan los datos
  }

  ngOnDestroy(): void {
    this.destroyCharts();
  }

  // ── Carga de datos ──────────────────────────────────────────────────────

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

  async loadAuditorias(): Promise<void> {
    this.isLoadingAudit = true;
    try {
      const res = await this.reportsService.getAuditorias(this.auditPage, this.auditPageSize);
      if (res.success && res.data) {
        const data: AuditoriasPagedResponse = res.data;
        this.auditorias = data.items;
        this.auditTotal = data.totalRegistros;
        this.auditTotalPages = data.totalPaginas;
      }
    } catch {
      // silencioso – la tabla se queda vacía
    } finally {
      this.isLoadingAudit = false;
    }
  }

  // ── Paginación de auditorías ────────────────────────────────────────────

  goToAuditPage(page: number): void {
    if (page < 1 || page > this.auditTotalPages) return;
    this.auditPage = page;
    this.loadAuditorias();
  }

  get auditPages(): number[] {
    return Array.from({ length: this.auditTotalPages }, (_, i) => i + 1);
  }

  // ── Construcción de gráficos ────────────────────────────────────────────

  private buildCharts(): void {
    if (!this.dashboard) return;
    this.destroyCharts();
    this.buildBarChart();
    this.buildPieChart();
    this.buildLineChart();
  }

  private buildBarChart(): void {
    if (!this.barChartCanvas) return;
    const data = this.dashboard!.distribucionDiscapacidad;
    this.barChart = new Chart(this.barChartCanvas.nativeElement, {
      type: 'bar',
      data: {
        labels: data.map(d => this.shortLabel(d.tipoDiscapacidad)),
        datasets: [{
          data: data.map(d => d.cantidad),
          backgroundColor: '#22c55e',
          borderRadius: 4,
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
      'Riesgo Alto': '#ef4444',
      'Riesgo Medio': '#f59e0b',
      'Riesgo Bajo': '#22c55e'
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
        datasets: [{
          label: 'Atenciones',
          data: data.map(d => d.cantidad),
          borderColor: '#3b82f6',
          backgroundColor: 'rgba(59,130,246,0.08)',
          tension: 0.4,
          fill: true,
          pointBackgroundColor: '#3b82f6',
          pointRadius: 4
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

  private destroyCharts(): void {
    this.barChart?.destroy();
    this.pieChart?.destroy();
    this.lineChart?.destroy();
    this.barChart = null;
    this.pieChart = null;
    this.lineChart = null;
  }

  // ── Helpers de vista ────────────────────────────────────────────────────

  setView(view: 'visual' | 'consolidado'): void {
    this.activeView = view;
    if (view === 'visual' && this.isBrowser) {
      setTimeout(() => this.buildCharts(), 50);
    }
  }

  get totalBeneficiarios(): number {
    return this.dashboard?.distribucionDiscapacidad.reduce((s, d) => s + d.cantidad, 0) ?? 0;
  }

  get riesgoAlto() {
    return this.dashboard?.distribucionRiesgo.find(r => r.title === 'Riesgo Alto');
  }

  get riesgoMedio() {
    return this.dashboard?.distribucionRiesgo.find(r => r.title === 'Riesgo Medio');
  }

  get registrosCompletos(): number {
    const kpi = this.dashboard?.kpIs;
    if (!kpi) return 0;
    return Math.round(kpi.precision * 100);
  }

  nivelRiesgoClass(nivel: string): string {
    const n = nivel?.toUpperCase();
    if (n === 'ALTO') return 'badge-alto';
    if (n === 'MEDIO') return 'badge-medio';
    if (n === 'BAJO') return 'badge-bajo';
    return 'badge-default';
  }

  estadoClass(estado: string): string {
    const e = estado?.toLowerCase();
    if (e === 'actualizado') return 'estado-validado';
    if (e === 'completado') return 'estado-validado';
    if (e === 'pendiente') return 'estado-pendiente';
    if (e === 'en proceso') return 'estado-proceso';
    return 'estado-default';
  }

  formatDate(dateStr: string): string {
    if (!dateStr) return '-';
    const d = new Date(dateStr);
    return d.toLocaleDateString('es-PE', { day: '2-digit', month: '2-digit', year: 'numeric' });
  }

  formatTime(dateStr: string): string {
    if (!dateStr) return '-';
    const d = new Date(dateStr);
    return d.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' }) + ' hrs';
  }

  formatReentrenamiento(dateStr: string): string {
    if (!dateStr) return '-';
    const d = new Date(dateStr);
    return d.toLocaleDateString('es-PE', { day: '2-digit', month: 'short' });
  }

  private shortLabel(label: string): string {
    const map: Record<string, string> = {
      'Física o motora': 'Motora',
      'Mental o psicosocial': 'Psicosocial',
      'Auditiva': 'Auditiva',
      'Visual': 'Visual',
      'Múltiple': 'Múltiple',
      'Intelectual': 'Intelectual',
      'Otro': 'Otro'
    };
    return map[label] ?? label;
  }

  private formatPeriod(periodo: string): string {
    if (!periodo) return '';
    const [year, month] = periodo.split('-');
    const months = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];
    return months[parseInt(month, 10) - 1] ?? periodo;
  }

  exportExcel(): void {
    // Placeholder – integrar con ExcelExportService si se requiere
    alert('Función de exportación a Excel próximamente disponible.');
  }
}

