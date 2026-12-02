
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class VentasService {

  private apiUrl = 'https://serf-backend-5.onrender.com/api/ventas';

  constructor(private http: HttpClient) {}

  // LISTAR VENTAS
  listar(): Observable<any> {
    return this.http.get(`${this.apiUrl}/`);
  }

  // REGISTRAR VENTA
  registrar(venta: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/`, venta);
  }

  // ANULAR VENTA
  anular(ventaId: number): Observable<any> {
    return this.http.post(
      `${this.apiUrl}/${ventaId}/anular`,
      {}
    );
  }
}
