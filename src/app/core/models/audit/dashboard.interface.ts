// ── Distribución por tipo de discapacidad ──────────────────────────────────
export interface DistribucionDiscapacidad {
  tipoDiscapacidad: string;
  cantidad: number;
  porcentaje: number;
}

// ── Distribución de riesgo ─────────────────────────────────────────────────
export interface DistribucionRiesgo {
  title: string;
  count: number;
  porcent: number;
}

// ── Evolución mensual ─────────────────────────────────────────────────────
export interface EvolucionMensual {
  periodo: string;
  cantidad: number;
  acumulado: number;
}

// ── KPIs del modelo ───────────────────────────────────────────────────────
export interface DashboardKpis {
  precision: number;
  recall: number;
  f1Score: number;
  clasificacionesHoy: number;
  usuariosActivos: number;
  ultimaActualizacion: string;
}

// ── Próximas acciones ──────────────────────────────────────────────────────
export interface ProximasAcciones {
  casosValidacionPendiente: number;
  evaluacionesPendientes: number;
  proximoReentrenamiento: string;
  diasHastaReentrenamiento: number;
}

// ── Ítem de auditoría ─────────────────────────────────────────────────────
export interface AuditoriaDashboardItem {
  idAuditoria: number;
  beneficiario: string;
  fecha: string;
  nivelRiesgo: string;
  responsable: string;
  accionRealizada: string;
  estado: string;
  modulo: string;
}

// ── Respuesta paginada de auditorías ──────────────────────────────────────
export interface AuditoriasPagedResponse {
  items: AuditoriaDashboardItem[];
  totalRegistros: number;
  paginaActual: number;
  tamanoPagina: number;
  totalPaginas: number;
}

// ── Dashboard completo ─────────────────────────────────────────────────────
export interface DashboardCompleto {
  distribucionDiscapacidad: DistribucionDiscapacidad[];
  distribucionRiesgo: DistribucionRiesgo[];
  evolucionMensual: EvolucionMensual[];
  kpIs: DashboardKpis;
  proximasAcciones: ProximasAcciones;
}

// ── Respuesta genérica de la API ───────────────────────────────────────────
export interface DashboardApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}
