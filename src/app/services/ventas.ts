import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class VentasService {

  private apiUrl = 'http://127.0.0.1:8000/api/ventas';

  constructor(private http: HttpClient) {}

  listar(): Observable<any> {
    return this.http.get(`${this.apiUrl}/`);
  }

  registrar(venta: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/`, venta);
  }

  // ANULAR VENTA
    anular(ventaId: number): Observable<any> {
        return this.http.post(
        `   ${this.apiUrl}/${ventaId}/anular`,
            {}
        );
    }
}