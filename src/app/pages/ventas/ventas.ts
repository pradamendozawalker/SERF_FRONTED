
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';

import { Productos as ProductosService } from '../../services/productos';
import { VentasService } from '../../services/ventas';
import { ChangeDetectorRef } from '@angular/core';

@Component({
  selector: 'app-ventas',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './ventas.html',
  styleUrl: './ventas.css',
})
export class Ventas implements OnInit {

  venta = {
    numeroFactura: '',
    cliente: '',
    producto_id: 0,
    cantidad: 1,
    metodoPago: 'EFECTIVO'
  };

  listaProductos: any[] = [];
  listaVentas: any[] = [];

  registrandoVenta = false;
  cargandoVentas = false;

  constructor(
    private router: Router,
    private productosService: ProductosService,
    private ventasService: VentasService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.cargarProductos();
    this.cargarHistorialVentas();
    this.generarNumeroFactura();
  }
   
  // GENERAR NÚMERO DE FACTURA AUTOMÁTICO
generarNumeroFactura(): void {
  this.ventasService.listar().subscribe({
    next: (respuesta) => {
      const ventas = Array.isArray(respuesta) ? respuesta : [];

      let numeroMayor = 0;

      ventas.forEach((venta: any) => {
        const numeroFactura = venta.numero_factura;

        if (typeof numeroFactura === 'string') {
          const coincidencia = numeroFactura.match(
            /F001-(\d+)/
          );

          if (coincidencia) {
            const numero = Number(coincidencia[1]);

            if (numero > numeroMayor) {
              numeroMayor = numero;
            }
          }
        }
      });

      const siguienteNumero = numeroMayor + 1;

      this.venta.numeroFactura =
        `F001-${String(siguienteNumero).padStart(6, '0')}`;

      this.cdr.detectChanges();
    },
    error: (error) => {
      console.error('Error al generar número de factura:', error);

      alert('No se pudo generar el número de factura.');
    }
  });
 }
  // CARGAR PRODUCTOS
  cargarProductos(): void {
    this.productosService.listar().subscribe({
      next: (respuesta) => {
        this.listaProductos = respuesta;
        console.log('Productos disponibles:', respuesta);
      },
      error: (error) => {
        console.error('Error al cargar productos:', error);

        alert(
          this.obtenerMensajeError(
            error,
            'No se pudieron cargar los productos.'
          )
        );
      }
    });
  }

  // CARGAR HISTORIAL DE VENTAS


  cargarHistorialVentas(): void {
    this.cargandoVentas = true;

    this.ventasService.listar()
      .pipe(
        finalize(() => {
          this.cargandoVentas = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: (respuesta) => {

          this.listaVentas = respuesta.filter(
            (venta: any) => !venta.anulada
          );

          this.cdr.detectChanges();
        },

        error: (error) => {
          console.error('Error al cargar historial:', error);

          alert(
            this.obtenerMensajeError(
              error,
              'No se pudo cargar el historial de ventas.'
            )
          );
        }
      });
  }

  // OBTENER NOMBRE DEL PRODUCTO
  obtenerNombreProducto(productoId: number): string {
    const producto = this.listaProductos.find(
      (item: any) => item.id === productoId
    );

    return producto
      ? producto.nombre
      : `Producto #${productoId}`;
  }

  // ANULAR VENTA
  anularVenta(venta: any): void {

    if (venta.anulada) {
      alert('Esta venta ya se encuentra anulada.');
      return;
    }

    const confirmar = confirm(
      `¿Estás seguro de anular la venta ${venta.numero_factura}?`
    );

    if (!confirmar) {
      return;
    }

    this.ventasService.anular(venta.id).subscribe({
      next: (respuesta) => {
        alert(respuesta.mensaje || 'Venta anulada correctamente.');

        // Actualizar historial y stock
        this.cargarHistorialVentas();
        this.cargarProductos();
      },
      error: (error) => {
        console.error('Error al anular venta:', error);

        alert(
          this.obtenerMensajeError(
            error,
            'No se pudo anular la venta.'
          )
        );
      }
    });
  }

  // PRODUCTO SELECCIONADO
  get productoSeleccionado(): any {
    return this.listaProductos.find(
      producto =>
        producto.id === Number(this.venta.producto_id)
    );
  }

  // PRECIO UNITARIO
  get precioUnitario(): number {
    return Number(
      this.productoSeleccionado?.precio_venta_sugerido ?? 0
    );
  }

  // TOTAL ESTIMADO
  get total(): number {
    return Number(this.venta.cantidad) * this.precioUnitario;
  }

  // REGISTRAR VENTA
  registrarVenta(): void {

    if (this.registrandoVenta) {
      return;
    }

   if (!this.venta.numeroFactura) {
      alert('Espera a que se genere el número de factura.');
      return;
    }

    if (!this.venta.cliente.trim()) {
      alert('Ingresa el nombre del cliente.');
      return;
    }

    if (this.venta.producto_id <= 0) {
      alert('Selecciona un producto.');
      return;
    }

    if (
      !Number.isInteger(Number(this.venta.cantidad)) ||
      Number(this.venta.cantidad) <= 0
    ) {
      alert('La cantidad debe ser un número entero mayor que cero.');
      return;
    }

    const producto = this.productoSeleccionado;

    if (!producto) {
      alert('No se encontró el producto seleccionado.');
      return;
    }

    if (
      Number(this.venta.cantidad) >
      Number(producto.cantidad_stock)
    ) {
      alert(
        `Stock insuficiente. Disponible: ${producto.cantidad_stock}`
      );
      return;
    }

    const datosVenta = {
      numero_factura: this.venta.numeroFactura.trim(),
      cliente: this.venta.cliente.trim(),
      metodo_pago: this.venta.metodoPago,
      moneda_local: 'PEN',
      detalles: [
        {
          producto_id: Number(this.venta.producto_id),
          cantidad: Number(this.venta.cantidad)
        }
      ]
    };

    console.log('Datos enviados a la API:', datosVenta);

    this.registrandoVenta = true;

    this.ventasService.registrar(datosVenta)
      .pipe(
        finalize(() => {
          this.registrandoVenta = false;
        })
      )
      .subscribe({
        next: (respuesta) => {
          console.log('Venta registrada:', respuesta);

          alert('Venta registrada correctamente.');

          this.limpiarFormulario();

          this.cargarProductos();
          this.cargarHistorialVentas();
        },
        error: (error) => {
          console.error('Error al registrar venta:', error);
          console.error('Detalle del backend:', error.error);

          if (
            error.status === 401 ||
            error.status === 403
          ) {
            alert(
              'Tu sesión no está autorizada. Inicia sesión nuevamente.'
            );
            return;
          }

          alert(
            this.obtenerMensajeError(
              error,
              'No se pudo registrar la venta.'
            )
          );
        }
      });
  }

  // OBTENER MENSAJE DE ERROR
  private obtenerMensajeError(
    error: any,
    mensajePredeterminado: string
  ): string {

    const detalle = error?.error?.detail;

    if (typeof detalle === 'string') {
      return detalle;
    }

    if (Array.isArray(detalle)) {
      return detalle
        .map((item: any) => {
          const campo = Array.isArray(item.loc)
            ? item.loc.join(' → ')
            : 'Dato';

          const mensaje = item.msg ?? 'Error de validación';

          return `${campo}: ${mensaje}`;
        })
        .join('\n');
    }

    if (detalle && typeof detalle === 'object') {
      return JSON.stringify(detalle, null, 2);
    }

    if (error?.message) {
      return error.message;
    }

    return mensajePredeterminado;
  }

  // LIMPIAR FORMULARIO
  limpiarFormulario(): void {
    this.venta = {
      numeroFactura: '',
      cliente: '',
      producto_id: 0,
      cantidad: 1,
      metodoPago: 'EFECTIVO'
    };

    this.generarNumeroFactura();
  }

  // CANCELAR
  cancelar(): void {
    this.router.navigate(['/dashboard']);
  }
}
