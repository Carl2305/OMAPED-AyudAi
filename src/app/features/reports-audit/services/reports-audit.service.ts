import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '@environments/environment';
import {
  DashboardApiResponse,
  DashboardCompleto,
  DistribucionDiscapacidad,
  DistribucionRiesgo,
  EvolucionMensual,
  DashboardKpis,
  ProximasAcciones,
  AuditoriasPagedResponse
} from '@core/models/audit/dashboard.interface';
import { ApiResponse } from '@core/models/response/api-response-base.module';
import { BeneficiaryListItem, PagedResponse } from '@core/models/beneficiary/beneficiary-list-item.interface';

@Injectable({
  providedIn: 'root'
})
export class ReportsAuditService {
  private readonly apiUrl = `${environment.apiUrl}/Dashboard`;
  private readonly benefUrl = `${environment.apiUrl}/beneficiario`;

  constructor(private http: HttpClient) {}

  /** Dashboard completo en una sola llamada */
  async getDashboardCompleto(): Promise<DashboardApiResponse<DashboardCompleto>> {
    return firstValueFrom(
      this.http.get<DashboardApiResponse<DashboardCompleto>>(`${this.apiUrl}/completo`)
    );
  }

  /** Distribución por tipo de discapacidad */
  async getDistribucionDiscapacidad(): Promise<DashboardApiResponse<DistribucionDiscapacidad[]>> {
    return firstValueFrom(
      this.http.get<DashboardApiResponse<DistribucionDiscapacidad[]>>(
        `${this.apiUrl}/distribucion-discapacidad`
      )
    );
  }

  /** Distribución por nivel de riesgo */
  async getDistribucionRiesgo(): Promise<DashboardApiResponse<DistribucionRiesgo[]>> {
    return firstValueFrom(
      this.http.get<DashboardApiResponse<DistribucionRiesgo[]>>(
        `${this.apiUrl}/distribucion-riesgo`
      )
    );
  }

  /** Evolución mensual de atenciones */
  async getEvolucionMensual(meses: number = 12): Promise<DashboardApiResponse<EvolucionMensual[]>> {
    const params = new HttpParams().set('meses', meses);
    return firstValueFrom(
      this.http.get<DashboardApiResponse<EvolucionMensual[]>>(
        `${this.apiUrl}/evolucion-mensual`,
        { params }
      )
    );
  }

  /** KPIs del modelo */
  async getKpis(): Promise<DashboardApiResponse<DashboardKpis>> {
    return firstValueFrom(
      this.http.get<DashboardApiResponse<DashboardKpis>>(`${this.apiUrl}/kpis`)
    );
  }

  /** Próximas acciones */
  async getProximasAcciones(): Promise<DashboardApiResponse<ProximasAcciones>> {
    return firstValueFrom(
      this.http.get<DashboardApiResponse<ProximasAcciones>>(`${this.apiUrl}/proximas-acciones`)
    );
  }

  /** Historial de auditorías paginado */
  async getAuditorias(
    pageNumber: number = 1,
    pageSize: number = 10
  ): Promise<DashboardApiResponse<AuditoriasPagedResponse>> {
    const params = new HttpParams()
      .set('pageNumber', pageNumber)
      .set('pageSize', pageSize);
    return firstValueFrom(
      this.http.get<DashboardApiResponse<AuditoriasPagedResponse>>(
        `${this.apiUrl}/auditorias`,
        { params }
      )
    );
  }

  /** Lista paginada de beneficiarios para el reporte consolidado */
  async getBeneficiariesPaged(
    pageNumber: number = 1,
    pageSize: number = 20
  ): Promise<ApiResponse<PagedResponse<BeneficiaryListItem>>> {
    const params = new HttpParams()
      .set('pageNumber', pageNumber)
      .set('pageSize', pageSize);
    return firstValueFrom(
      this.http.get<ApiResponse<PagedResponse<BeneficiaryListItem>>>(
        `${this.benefUrl}/list`,
        { params }
      )
    );
  }
}

