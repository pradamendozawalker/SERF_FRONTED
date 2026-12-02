
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class Productos {

  private apiUrl = 'https://serf-backend-5.onrender.com/api/productos';

  constructor(private http: HttpClient) {}

  // LISTAR PRODUCTOS
  listar(): Observable<any> {
    return this.http.get(`${this.apiUrl}/`);
  }

  // CREAR PRODUCTO
  crear(producto: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/`, producto);
  }

  // BUSCAR PRODUCTO
  buscar(termino: string): Observable<any> {
    return this.http.get(
      `${this.apiUrl}/buscar?termino=${encodeURIComponent(termino)}`
    );
  }

  // ACTUALIZAR PRODUCTO
  actualizar(id: number, producto: any): Observable<any> {
    return this.http.patch(`${this.apiUrl}/${id}`, producto);
  }

  // ELIMINAR PRODUCTO
  eliminar(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }
}
