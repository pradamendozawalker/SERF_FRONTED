
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';

import { Productos as ProductosService } from '../../services/productos';

@Component({
  selector: 'app-productos',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './productos.html',
  styleUrl: './productos.css',
})
export class Productos implements OnInit {

  // CATEGORÍAS
  categorias: string[] = [
    'Electrónica',
    'Computación',
    'Accesorios',
    'Alimentos',
    'Bebidas',
    'Limpieza',
    'Hogar',
    'Ropa',
    'Otros'
  ];

  // DATOS DEL FORMULARIO
  producto = {
    codigo: '',
    nombre: '',
    descripcion: '',
    categoria: '',
    costoImportacion: 0,
    precioVenta: 0,
    proveedor: '',
    fechaImportacion: '',
    cantidadStock: 0
  };

  // LISTA DE PRODUCTOS
  listaProductos: any[] = [];

  // BÚSQUEDA
  terminoBusqueda: string = '';

  // CONTROL DE EDICIÓN
  productoIdEditar: number | null = null;
  modoEdicion: boolean = false;

  constructor(
    private router: Router,
    private productosService: ProductosService
  ) {}

  // SE EJECUTA AL ABRIR LA PÁGINA
  ngOnInit(): void {
    this.cargarProductos();
  }

  // ==========================================
  // LISTAR PRODUCTOS
  // ==========================================

  cargarProductos(): void {

    this.productosService.listar().subscribe({

      next: (respuesta: any) => {

        this.listaProductos = this.obtenerLista(respuesta);

        console.log('Productos cargados:', this.listaProductos);

      },

      error: (error) => {

        console.error('Error al cargar productos:', error);

        alert('No se pudieron cargar los productos.');

      }

    });

  }

  // ==========================================
  // BUSCAR PRODUCTOS
  // ==========================================

  buscarProductos(): void {

    const termino = this.terminoBusqueda.trim();

    if (termino === '') {

      this.cargarProductos();

      return;
    }

    this.productosService.buscar(termino).subscribe({

      next: (respuesta: any) => {

        this.listaProductos = this.obtenerLista(respuesta);

        console.log('Resultado de búsqueda:', this.listaProductos);

      },

      error: (error) => {

        console.error('Error al buscar productos:', error);

        alert('No se pudo realizar la búsqueda.');

      }

    });

  }

  // ==========================================
  // SELECCIONAR PRODUCTO PARA EDITAR
  // ==========================================

  editarProducto(productoSeleccionado: any): void {

    if (productoSeleccionado.id == null) {

      alert('El producto seleccionado no tiene un ID válido.');

      return;
    }

    this.productoIdEditar = productoSeleccionado.id;

    this.modoEdicion = true;

    this.producto = {

      codigo: productoSeleccionado.codigo,

      nombre: productoSeleccionado.nombre,

      descripcion: productoSeleccionado.descripcion || '',

      categoria: productoSeleccionado.categoria,

      costoImportacion: Number(
        productoSeleccionado.costo_importacion ?? 0
      ),

      precioVenta: Number(
        productoSeleccionado.precio_venta_sugerido ?? 0
      ),

      proveedor: productoSeleccionado.proveedor,

      fechaImportacion: productoSeleccionado.fecha_importacion,

      cantidadStock: Number(
        productoSeleccionado.cantidad_stock ?? 0
      )

    };

    console.log('Producto seleccionado:', productoSeleccionado);

  }

  // ==========================================
  // REGISTRAR O ACTUALIZAR PRODUCTO
  // ==========================================

  guardarProducto(): void {

    // DATOS QUE SE ENVÍAN AL BACKEND
  const datosProducto = {
    codigo: this.producto.codigo,
    nombre: this.producto.nombre,
    descripcion: this.producto.descripcion,
    categoria: this.producto.categoria,
    costo_importacion: this.producto.costoImportacion,
    precio_venta_sugerido: this.producto.precioVenta,
    proveedor: this.producto.proveedor,
    fecha_importacion: this.producto.fechaImportacion,

    // STOCK INICIAL DEL PRODUCTO
    stock_inicial: Number(this.producto.cantidadStock),

    moneda_origen: 'CNY',
    moneda_local: 'PEN'
  };
    // ==========================================
    // MODO EDICIÓN
    // ==========================================
// ==========================================
// MODO EDICIÓN
// ==========================================

if (this.modoEdicion) {

  if (this.productoIdEditar === null) {

    alert('No se reconoce el ID del producto.');

    return;
  }

  // Datos que se enviarán para actualizar
  const datosActualizacion = {
    ...datosProducto,
    cantidad_stock: this.producto.cantidadStock
  };

  console.log('Datos de actualización:', datosActualizacion);

  this.productosService.actualizar(
    this.productoIdEditar,
    datosActualizacion
  ).subscribe({

    next: () => {

      alert('Producto actualizado correctamente.');

      // Limpiar formulario
      this.limpiarFormulario();

      // Recargar tabla con los datos actualizados
      this.cargarProductos();

    },

    error: (error) => {

      console.error('Error al actualizar:', error);

      console.error('Detalle del backend:', error.error);

      alert('No se pudo actualizar el producto.');

    }

  });

  return;
}
    // ==========================================
    // MODO REGISTRO
    // GENERAR CÓDIGO AUTOMÁTICAMENTE
    // ==========================================

    this.productosService.listar().subscribe({

      next: (respuesta: any) => {

        const productos = this.obtenerLista(respuesta);

        let mayor = 0;

        // BUSCAR EL MAYOR CÓDIGO EXISTENTE
        productos.forEach((producto: any) => {

          const codigo = String(producto.codigo ?? '');

          const coincidencia = codigo.match(/PRD-(\d+)/);

          if (coincidencia) {

            const numero = Number(coincidencia[1]);

            if (numero > mayor) {

              mayor = numero;

            }

          }

        });

        // GENERAR EL SIGUIENTE CÓDIGO
        const siguiente = mayor + 1;

        const codigoAutomatico =
          'PRD-' + String(siguiente).padStart(4, '0');

        // AGREGAR EL CÓDIGO AL PRODUCTO
        const productoConCodigo = {

          ...datosProducto,

          codigo: codigoAutomatico

        };

        console.log('Código generado:', codigoAutomatico);

        console.log('Producto enviado:', productoConCodigo);

        // REGISTRAR EN EL BACKEND
        this.productosService.crear(productoConCodigo).subscribe({

          next: () => {

            alert(
              'Producto registrado correctamente.\nCódigo: ' +
              codigoAutomatico
            );

            this.limpiarFormulario();

            this.cargarProductos();

          },

          error: (error) => {

            console.error('Error al registrar:', error);

            console.error('Detalle del backend:', error.error);

            alert('No se pudo registrar el producto.');

          }

        });

      },

      error: (error) => {

        console.error('Error al obtener productos:', error);

        alert('No se pudo generar el código automático.');

      }

    });

  }

  // ==========================================
  // ELIMINAR PRODUCTO
  // ==========================================

  eliminarProducto(id: number): void {

    const confirmar = confirm(
      '¿Estás seguro de que deseas eliminar este producto?'
    );

    if (!confirmar) {

      return;
    }

    this.productosService.eliminar(id).subscribe({

      next: () => {

        alert('Producto eliminado correctamente.');

        this.cargarProductos();

      },

      error: (error) => {

        console.error('Error al eliminar producto:', error);

        console.error('Detalle:', error.error);

        alert('No se pudo eliminar el producto.');

      }

    });

  }

  // ==========================================
  // LIMPIAR FORMULARIO
  // ==========================================

  limpiarFormulario(): void {

    this.producto = {

      codigo: '',

      nombre: '',

      descripcion: '',

      categoria: '',

      costoImportacion: 0,

      precioVenta: 0,

      proveedor: '',

      fechaImportacion: '',

      cantidadStock: 0

    };

    this.productoIdEditar = null;

    this.modoEdicion = false;

  }

  // ==========================================
  // CANCELAR Y REGRESAR
  // ==========================================

  cancelar(): void {

    this.limpiarFormulario();

    this.router.navigate(['/dashboard']);

  }

  // ==========================================
  // FORMATEAR MONTOS EN SOLES
  // ==========================================

  formatearMonto(monto: number): string {

    return Number(monto || 0).toLocaleString('es-PE', {

      style: 'currency',

      currency: 'PEN',

      minimumFractionDigits: 2,

      maximumFractionDigits: 2

    });

  }

  // ==========================================
  // OBTENER LISTA DE PRODUCTOS
  // ==========================================

  private obtenerLista(respuesta: any): any[] {

    if (Array.isArray(respuesta)) {

      return respuesta;

    }

    if (respuesta && typeof respuesta === 'object') {

      if (Array.isArray(respuesta.productos)) {

        return respuesta.productos;

      }

      if (Array.isArray(respuesta.data)) {

        return respuesta.data;

      }

      if (Array.isArray(respuesta.items)) {

        return respuesta.items;

      }

    }

    return [];

  }

}
