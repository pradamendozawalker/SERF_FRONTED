import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';

import { VentasService } from '../../services/ventas';
import { Productos } from '../../services/productos';
import { ReportesService } from '../../services/reportes';

@Component({
  selector: 'app-reportes',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './reportes.html',
  styleUrl: './reportes.css',
})
export class Reportes {

  reporte = {
    tipo: 'VENTAS',
    fechaInicio: '',
    fechaFin: '',
    formato: 'PDF'
  };

  cargando = false;

  constructor(
    private router: Router,
    private ventasService: VentasService,
    private productosService: Productos,
    private reportesService: ReportesService
  ) {}

  generarReporte(): void {

    if (!this.reporte.fechaInicio || !this.reporte.fechaFin) {
      alert('Seleccione las fechas del reporte.');
      return;
    }

    if (this.reporte.fechaInicio > this.reporte.fechaFin) {
      alert('La fecha de inicio no puede ser posterior a la fecha de fin.');
      return;
    }

    this.cargando = true;

    switch (this.reporte.tipo) {

      case 'VENTAS':
        this.generarReporteVentas();
        break;

      case 'INVENTARIO':
        this.generarReporteInventario();
        break;

      case 'FINANCIERO':
        this.generarReporteFinanciero();
        break;

      default:
        this.cargando = false;
        alert('Seleccione un tipo de reporte válido.');
    }
  }

  // ==========================================
  // REPORTE DE VENTAS
  // ==========================================

  private generarReporteVentas(): void {

    this.ventasService.listar().subscribe({
      next: (respuesta: any) => {

        const ventas = this.obtenerLista(respuesta, 'ventas');

        const ventasFiltradas = ventas.filter((venta: any) => {

          if (venta.anulada === true) {
            return false;
          }

          const fechaVenta = venta.fecha?.substring(0, 10);

          return fechaVenta >= this.reporte.fechaInicio &&
                 fechaVenta <= this.reporte.fechaFin;
        });

        const totalVendido = ventasFiltradas.reduce(
          (total: number, venta: any) =>
            total + Number(venta.total || 0),
          0
        );

        const datosReporte = {
          reporte: {
            ...this.reporte,
            tipo: 'Reporte de ventas'
          },
          resumen: {
            cantidadVentas: ventasFiltradas.length,
            totalVendido
          },
          ventas: ventasFiltradas
        };

        this.abrirVistaReporte(datosReporte);
      },

      error: (error) => {
        this.manejarError(error, 'No se pudieron consultar las ventas.');
      }
    });
  }

  // ==========================================
  // REPORTE DE INVENTARIO
  // ==========================================

  private generarReporteInventario(): void {

    this.productosService.listar().subscribe({
      next: (respuesta: any) => {

        const productos = this.obtenerLista(respuesta, 'productos');

        const productosProcesados = productos.map((producto: any) => {

          const stock = this.obtenerStock(producto);
          const costo = this.obtenerCosto(producto);

          return {
            ...producto,
            stockReporte: stock,
            costoReporte: costo,
            valorInventario: stock * costo
          };
        });

        const totalProductos = productosProcesados.length;

        const totalUnidades = productosProcesados.reduce(
          (total: number, producto: any) =>
            total + producto.stockReporte,
          0
        );

        const valorTotalInventario = productosProcesados.reduce(
          (total: number, producto: any) =>
            total + producto.valorInventario,
          0
        );

        const productosSinStock = productosProcesados.filter(
          (producto: any) => producto.stockReporte <= 0
        );

        const productosStockBajo = productosProcesados.filter(
          (producto: any) =>
            producto.stockReporte > 0 &&
            producto.stockReporte <= 5
        );

        const datosReporte = {
          reporte: {
            ...this.reporte,
            tipo: 'Reporte de inventario'
          },
          resumen: {
            totalProductos,
            totalUnidades,
            valorTotalInventario,
            productosSinStock: productosSinStock.length,
            productosStockBajo: productosStockBajo.length
          },
          productos: productosProcesados,
          productosSinStock,
          productosStockBajo
        };

        this.abrirVistaReporte(datosReporte);
      },

      error: (error) => {
        this.manejarError(
          error,
          'No se pudo consultar el inventario.'
        );
      }
    });
  }

  // ==========================================
  // REPORTE FINANCIERO
  // ==========================================

  private generarReporteFinanciero(): void {

    forkJoin({
      ventas: this.ventasService.listar(),
      productos: this.productosService.listar()
    }).subscribe({
      next: (respuesta: any) => {

        const ventas = this.obtenerLista(respuesta.ventas, 'ventas');
        const productos = this.obtenerLista(
          respuesta.productos,
          'productos'
        );

        const ventasFiltradas = ventas.filter((venta: any) => {

          if (venta.anulada === true) {
            return false;
          }

          const fechaVenta = venta.fecha?.substring(0, 10);

          return fechaVenta >= this.reporte.fechaInicio &&
                 fechaVenta <= this.reporte.fechaFin;
        });

        const totalIngresos = ventasFiltradas.reduce(
          (total: number, venta: any) =>
            total + Number(venta.total || 0),
          0
        );

        // Relacionar productos por su ID para obtener su costo.
        const mapaProductos = new Map<number, any>(
          productos.map((producto: any) => [
            Number(producto.id),
            producto
          ])
        );

        let costoVentas = 0;

        ventasFiltradas.forEach((venta: any) => {

          const detalles = Array.isArray(venta.detalles)
            ? venta.detalles
            : [];

          detalles.forEach((detalle: any) => {

            const producto = mapaProductos.get(
              Number(detalle.producto_id)
            );

            if (producto) {
              const cantidad = Number(detalle.cantidad || 0);
              const costoUnitario = this.obtenerCosto(producto);

              costoVentas += cantidad * costoUnitario;
            }
          });
        });

        const utilidadBruta = totalIngresos - costoVentas;

        const datosReporte: any = {
          reporte: {
            ...this.reporte,
            tipo: 'Reporte financiero'
          },
          resumen: {
            cantidadVentas: ventasFiltradas.length,
            totalIngresos,
            costoVentas,
            utilidadBruta
          },
          ventas: ventasFiltradas,
          productos
        };

      this.reportesService.generarReporteFinanciero({
  tipo: 'MENSUAL',
  fecha_inicio: this.reporte.fechaInicio,
  fecha_fin: this.reporte.fechaFin,
  periodo: `${this.reporte.fechaInicio} al ${this.reporte.fechaFin}`
})

.subscribe({

  next: (respuesta: any) => {

    console.log('RESPUESTA DEL BACKEND:', respuesta);

    const reporteDecorado =
      respuesta.reporteDecorado ??
      respuesta;

    datosReporte['reporteDecorado'] = reporteDecorado;

    this.abrirVistaReporte(datosReporte);
  },

  error: (error) => {

    console.error(
      'Error al generar reporte decorado:',
      error
    );

    this.cargando = false;

    alert(
      'No se pudo obtener la marca de agua y firma del backend.'
    );
  }
});
      },

      error: (error) => {
        this.manejarError(
          error,
          'No se pudo generar el reporte financiero.'
        );
      }
    });
  }

  // ==========================================
  // UTILIDADES
  // ==========================================

  private obtenerLista(
    respuesta: any,
    propiedad: string
  ): any[] {

    if (Array.isArray(respuesta)) {
      return respuesta;
    }

    if (Array.isArray(respuesta?.[propiedad])) {
      return respuesta[propiedad];
    }

    return [];
  }

  private obtenerStock(producto: any): number {

    return Number(
      producto.cantidad_stock ??
      producto.stock_actual ??
      producto.stock ??
      producto.existencias ??
      producto.stock_inicial ??
      0
    );
  }

  private obtenerCosto(producto: any): number {

    return Number(
      producto.costo_importacion ??
      producto.costo_adquisicion ??
      producto.costo ??
      0
    );
  }

  private abrirVistaReporte(datosReporte: any): void {

    this.cargando = false;

    this.router.navigate(['/vista-reporte'], {
      state: datosReporte
    });
  }

  private manejarError(error: any, mensaje: string): void {

    console.error('Error al generar reporte:', error);
    this.cargando = false;

    if (error.status === 401) {
      alert('La sesión ha expirado. Inicie sesión nuevamente.');
      return;
    }

    alert(mensaje);
  }

  cancelar(): void {
    this.router.navigate(['/dashboard']);
  }
}