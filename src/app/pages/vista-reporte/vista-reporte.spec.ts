
import { Component } from '@angular/core';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-vista-reporte',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './vista-reporte.html',
  styleUrl: './vista-reporte.css',
})
export class VistaReporte {

  reporte = {
    tipo: 'Reporte de ventas',
    fechaInicio: '',
    fechaFin: '',
    formato: 'PDF'
  };

  resumen = {
    cantidadVentas: 0,
    totalVendido: 0
  };

  ventas: any[] = [];

  constructor(private router: Router) {

    const datos = this.router.getCurrentNavigation()?.extras.state
      ?? history.state;

    if (datos?.reporte) {
      this.reporte = datos.reporte;
      this.resumen = datos.resumen;
      this.ventas = datos.ventas ?? [];
    }
  }

  obtenerFecha(fecha: string): string {
    return fecha ? fecha.substring(0, 10) : 'No disponible';
  }

  obtenerCliente(venta: any): string {
    if (typeof venta.cliente === 'string') {
      return venta.cliente;
    }

    return venta.cliente?.nombre ?? 'No especificado';
  }

  formatearMonto(monto: number): string {
    return Number(monto || 0).toLocaleString('es-PE', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  }

  descargarReporte(): void {
    window.print();
  }

  regresar(): void {
    this.router.navigate(['/reportes']);
  }

  
}
