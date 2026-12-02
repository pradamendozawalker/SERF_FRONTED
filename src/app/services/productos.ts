
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';


@Injectable({
  providedIn: 'root'
})
export class Productos {

  private apiUrl = 'http://127.0.0.1:8000/api/productos';

  constructor(private http: HttpClient) {}

  listar(): Observable<any> {
    return this.http.get(`${this.apiUrl}/`);
  }

  crear(producto: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/`, producto);
  }

  buscar(termino: string): Observable<any> {
    return this.http.get(
      `${this.apiUrl}/buscar?termino=${encodeURIComponent(termino)}`
    );
  }

  actualizar(id: number, producto: any): Observable<any> {
    return this.http.patch(`${this.apiUrl}/${id}`, producto);
  }

  eliminar(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }
}
