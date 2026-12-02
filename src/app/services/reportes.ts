
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ReportesService {

 private readonly apiUrl =
  'https://serf-backend-5.onrender.com/api/reportes';

  constructor(private http: HttpClient) {}

  generarReporteFinanciero(datos: any): Observable<any> {

    const params = new HttpParams()
      .set('tipo', datos.tipo)
      .set('fecha_inicio', datos.fecha_inicio)
      .set('fecha_fin', datos.fecha_fin)
      .set('periodo', datos.periodo);

    return this.http.get<any>(
      `${this.apiUrl}/financiero`,
      { params }
    );
  }
}
