import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReportsAuditRoutingModule } from './reports-audit.routing.module';
import { ReportsAuditComponent } from './components/reports-audit/reports-audit.component';



@NgModule({
  declarations: [],
  imports: [
    CommonModule,
    ReportsAuditRoutingModule,
    SharedModule,
    ReportsAuditComponent
  ]
})
export class ReportsAuditModule { }

