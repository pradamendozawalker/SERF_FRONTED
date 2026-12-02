
import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import html2pdf from 'html2pdf.js';

import { Productos as ProductosService } from '../../services/productos';

@Component({
  selector: 'app-vista-reporte',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './vista-reporte.html',
  styleUrl: './vista-reporte.css',
})
export class VistaReporte {

  // INFORMACIÓN DEL REPORTE
  reporte: any = {
    tipo: 'Reporte de ventas',
    fechaInicio: '',
    fechaFin: '',
    formato: 'PDF'
  };

  // RESUMEN GENERAL
  resumen: any = {
    cantidadVentas: 0,
    totalVendido: 0,
    totalProductos: 0,
    totalUnidades: 0,
    valorTotalInventario: 0,
    productosSinStock: 0,
    productosStockBajo: 0,
    totalIngresos: 0,
    costoVentas: 0,
    utilidadBruta: 0
  };

  // VENTAS
  ventas: any[] = [];

  // PRODUCTOS DEL INVENTARIO
  productos: any[] = [];

  // REPORTE DECORADO
  reporteDecorado: any = {};

  // PRODUCTOS SIN STOCK
  productosSinStock: any[] = [];

  // PRODUCTOS CON STOCK BAJO
  productosStockBajo: any[] = [];

  // CATÁLOGO
  productosCatalogo: any[] = [];

  // PRODUCTOS VENDIDOS
  productosVendidos: any[] = [];

  // TOTAL DE PRODUCTOS VENDIDOS
  totalProductos = 0;

  // GRÁFICO DE VENTAS
  graficoVentas: { mes: string; total: number }[] = [];

  constructor(
    private router: Router,
    private productosService: ProductosService
  ) {

    const datos =
      this.router.getCurrentNavigation()?.extras.state
      ?? history.state;

    this.cargarDatosReporte(datos);
  }

  // ==========================================
  // CARGAR DATOS DEL REPORTE
  // ==========================================

  cargarDatosReporte(datos: any): void {

    if (!datos) {
      console.warn('No se recibieron datos del reporte.');
      return;
    }

    console.log('ESTADO RECIBIDO:', datos);

    /*
     * RECIBIR REPORTE DECORADO
     *
     * Se busca el objeto decorado sin confundirlo
     * con el reporte normal.
     */

    this.reporteDecorado =
      datos.reporteDecorado ??
      datos.decorado ??
      datos.respuestaDecorada ??
      (
        datos.marca_agua !== undefined ||
        datos.firma !== undefined
          ? datos
          : {}
      );

    console.log(
      'REPORTE DECORADO:',
      this.reporteDecorado
    );

    console.log(
      'MARCA DE AGUA:',
      this.reporteDecorado?.marca_agua
    );

    console.log(
      'FIRMA:',
      this.reporteDecorado?.firma
    );

    // INFORMACIÓN PRINCIPAL

    const reporteRecibido =
      datos.reporte ??
      this.reporteDecorado?.reporte ??
      {};

    this.reporte = {
      ...this.reporte,
      ...reporteRecibido
    };

    // RESUMEN

    this.resumen = {
      ...this.resumen,
      ...(datos.resumen ?? {})
    };

    // VENTAS

    this.ventas = datos.ventas ?? [];

    // PRODUCTOS

    this.productos = datos.productos ?? [];

    // PRODUCTOS SIN STOCK

    this.productosSinStock =
      datos.productosSinStock ?? [];

    // PRODUCTOS CON STOCK BAJO

    this.productosStockBajo =
      datos.productosStockBajo ?? [];

    // PROCESAR REPORTE DE VENTAS

    if (this.esReporteVentas()) {

      this.generarGrafico();

      this.construirProductosVendidos();

      this.cargarCatalogoProductos();
    }
  }

  // ==========================================
  // IDENTIFICAR TIPO DE REPORTE
  // ==========================================

  esReporteVentas(): boolean {

    return (
      this.reporte?.tipo
        ?.toLowerCase()
        .includes('ventas') ?? false
    );
  }

  esReporteInventario(): boolean {

    return (
      this.reporte?.tipo
        ?.toLowerCase()
        .includes('inventario') ?? false
    );
  }

  esReporteFinanciero(): boolean {

    return (
      this.reporte?.tipo
        ?.toLowerCase()
        .includes('financiero') ?? false
    );
  }

  // ==========================================
  // FORMATEAR FECHA
  // ==========================================

  obtenerFecha(fecha: string): string {

    return fecha
      ? fecha.substring(0, 10)
      : 'No disponible';
  }

  // ==========================================
  // OBTENER CLIENTE
  // ==========================================

  obtenerCliente(venta: any): string {

    if (typeof venta.cliente === 'string') {
      return venta.cliente;
    }

    return venta.cliente?.nombre
      ?? 'No especificado';
  }

  // ==========================================
  // FORMATEAR MONTO
  // ==========================================

  formatearMonto(monto: number): string {

    return Number(monto || 0).toLocaleString(
      'es-PE',
      {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      }
    );
  }

  // ==========================================
  // OBTENER STOCK
  // ==========================================

  obtenerStock(producto: any): number {

    return Number(
      producto.stockReporte ??
      producto.cantidad_stock ??
      producto.stock_actual ??
      producto.stock ??
      producto.existencias ??
      producto.stock_inicial ??
      0
    );
  }

  // ==========================================
  // OBTENER COSTO
  // ==========================================

  obtenerCosto(producto: any): number {

    return Number(
      producto.costoReporte ??
      producto.costo_importacion ??
      producto.costo_adquisicion ??
      producto.costo ??
      0
    );
  }

  // ==========================================
  // CALCULAR VALOR DE INVENTARIO
  // ==========================================

  obtenerValorInventario(producto: any): number {

    if (producto.valorInventario !== undefined) {

      return Number(producto.valorInventario);
    }

    return (
      this.obtenerStock(producto) *
      this.obtenerCosto(producto)
    );
  }

  // ==========================================
  // GRÁFICO DE VENTAS
  // ==========================================

  generarGrafico(): void {

    const ventasPorMes: {
      [mes: string]: number
    } = {};

    this.ventas.forEach((venta: any) => {

      if (!venta.fecha) {
        return;
      }

      const mes = venta.fecha.substring(0, 7);

      ventasPorMes[mes] =
        (ventasPorMes[mes] || 0) +
        Number(venta.total || 0);
    });

    this.graficoVentas = Object.entries(
      ventasPorMes
    )
      .sort(([mesA], [mesB]) =>
        mesA.localeCompare(mesB)
      )
      .slice(-4)
      .map(([mes, total]) => {

        const [anio, numeroMes] = mes.split('-');

        const nombreMes = new Date(
          Number(anio),
          Number(numeroMes) - 1
        ).toLocaleDateString(
          'es-PE',
          {
            month: 'short'
          }
        );

        return {
          mes: nombreMes,
          total
        };
      });
  }

  // ==========================================
  // ALTURA DE BARRAS
  // ==========================================

  alturaBarra(total: number): number {

    const maximo = Math.max(
      ...this.graficoVentas.map(
        item => item.total
      ),
      1
    );

    return Math.max(
      (total / maximo) * 110,
      8
    );
  }

  // ==========================================
  // CARGAR CATÁLOGO
  // ==========================================

  cargarCatalogoProductos(): void {

    this.productosService.listar().subscribe({

      next: (respuesta: any) => {

        this.productosCatalogo =
          Array.isArray(respuesta)
            ? respuesta
            : respuesta.productos ?? [];

        this.construirProductosVendidos();
      },

      error: (error) => {

        console.error(
          'Error al cargar productos del reporte:',
          error
        );
      }
    });
  }

  // ==========================================
  // CONSTRUIR PRODUCTOS VENDIDOS
  // ==========================================

  construirProductosVendidos(): void {

    this.productosVendidos = [];

    this.ventas.forEach((venta: any) => {

      const detalles = venta.detalles ?? [];

      detalles.forEach((detalle: any) => {

        const productoId =
          detalle.producto_id ??
          detalle.producto?.id;

        const producto =
          this.productosCatalogo.find(
            (item: any) =>
              Number(item.id) ===
              Number(productoId)
          );

        const cantidad = Number(
          detalle.cantidad || 0
        );

        const precioUnitario = Number(
          detalle.precio_unitario || 0
        );

        const subtotal = Number(
          detalle.subtotal ??
          cantidad * precioUnitario
        );

        this.productosVendidos.push({

          nombre:
            detalle.producto?.nombre ??
            producto?.nombre ??
            `Producto ID ${productoId ?? 'desconocido'}`,

          cantidad,

          precioUnitario,

          subtotal
        });
      });
    });

    this.totalProductos =
      this.productosVendidos.reduce(
        (total, producto) =>
          total + producto.subtotal,
        0
      );
  }

  // ==========================================
  // DESCARGAR PDF
  // ==========================================

  descargarReporte(): void {

  const elemento = document.getElementById('reporte-pdf');

  if (!elemento) {
    console.error('No se encontró el documento del reporte.');
    return;
  }

  const tipoReporte = (
    this.reporte?.tipo || 'Reporte_SERF'
  )
    .replace(/[<>:"/\\|?*]/g, '')
    .replace(/\s+/g, '_');

  const fecha = new Date()
    .toISOString()
    .slice(0, 10);

  const opciones = {

    margin: 8,

    filename: `${tipoReporte}_${fecha}.pdf`,

    image: {
      type: 'jpeg' as const,
      quality: 0.98
    },

    html2canvas: {
      scale: 2,
      useCORS: true,
      logging: false,

      // Capturar el ancho completo del reporte
      windowWidth: Math.max(
        elemento.scrollWidth,
        elemento.clientWidth
      ),

      scrollX: 0,
      scrollY: 0,

      onclone: (documentoClonado: Document) => {

        const reporteClonado =
          documentoClonado.getElementById('reporte-pdf');

        if (!reporteClonado) {
          return;
        }

        // Evitar que el contenedor recorte la tabla
        reporteClonado.style.width = '100%';
        reporteClonado.style.maxWidth = 'none';
        reporteClonado.style.overflow = 'visible';
        reporteClonado.style.boxSizing = 'border-box';

        // Corregir el contenedor Bootstrap
        const contenedores =
          reporteClonado.querySelectorAll('.table-responsive');

        contenedores.forEach((contenedor) => {
          const elementoTabla =
            contenedor as HTMLElement;

          elementoTabla.style.width = '100%';
          elementoTabla.style.maxWidth = '100%';
          elementoTabla.style.overflow = 'visible';
        });

        // Ajustar la tabla al ancho del documento
        const tablas =
          reporteClonado.querySelectorAll('table');

        tablas.forEach((tabla) => {
          const tablaHTML = tabla as HTMLTableElement;

          tablaHTML.style.width = '100%';
          tablaHTML.style.maxWidth = '100%';
          tablaHTML.style.tableLayout = 'fixed';
          tablaHTML.style.borderCollapse = 'collapse';
        });

        // Ajustar celdas para evitar desbordamientos
        const celdas =
          reporteClonado.querySelectorAll('th, td');

        celdas.forEach((celda) => {
          const celdaHTML = celda as HTMLElement;

          celdaHTML.style.fontSize = '8px';
          celdaHTML.style.padding = '4px 3px';
          celdaHTML.style.whiteSpace = 'normal';
          celdaHTML.style.overflowWrap = 'anywhere';
          celdaHTML.style.boxSizing = 'border-box';
        });

        // Mantener visibles los estados
        const estados =
          reporteClonado.querySelectorAll('.badge');

        estados.forEach((estado) => {
          const estadoHTML = estado as HTMLElement;

          estadoHTML.style.whiteSpace = 'normal';
          estadoHTML.style.maxWidth = '100%';
          estadoHTML.style.fontSize = '7px';
        });
      }
    },

    jsPDF: {
      unit: 'mm' as const,
      format: 'a4' as const,

      // IMPORTANTE: horizontal
      orientation: 'landscape' as const
    },

    pagebreak: {
      mode: ['css', 'legacy'] as const
    }
  };

  html2pdf()
    .set(opciones)
    .from(elemento)
    .save()
    .catch((error: unknown) => {
      console.error(
        'Error al generar el PDF:',
        error
      );
    });
}

  // ==========================================
  // ESTADO DEL STOCK
  // ==========================================

  obtenerEstadoStock(producto: any): string {

    const stock = this.obtenerStock(producto);

    if (stock <= 0) {
      return 'Agotado';
    }

    if (stock <= 5) {
      return 'Stock bajo';
    }

    return 'Disponible';
  }

  // ==========================================
  // REGRESAR
  // ==========================================

  regresar(): void {

    this.router.navigate(['/reportes']);
  }
}
