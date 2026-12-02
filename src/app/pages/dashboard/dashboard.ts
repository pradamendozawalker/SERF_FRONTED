
import {
  Component,
  OnInit,
  ChangeDetectorRef
} from '@angular/core';

import { forkJoin } from 'rxjs';

import { Productos } from '../../services/productos';
import { VentasService } from '../../services/ventas';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard implements OnInit {

  productosTotal: number = 0;
  ventasTotal: number = 0;
  inventarioTotal: number = 0;

  cargando: boolean = true;
  error: string = '';

  constructor(
    private productosService: Productos,
    private ventasService: VentasService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.cargarIndicadores();
  }

  cargarIndicadores(): void {
    this.cargando = true;
    this.error = '';

    forkJoin({
      productos: this.productosService.listar(),
      ventas: this.ventasService.listar()
    }).subscribe({

      next: (respuesta) => {

        const productos = this.obtenerLista(
          respuesta.productos,
          ['productos', 'data', 'items']
        );

        const ventas = this.obtenerLista(
          respuesta.ventas,
          ['ventas', 'data', 'items']
        );

        // Cantidad de productos registrados
        this.productosTotal = productos.length;

        // Suma del stock disponible
        this.inventarioTotal = productos.reduce(
          (total: number, producto: any) => {
            return total + Number(producto.cantidad_stock ?? 0);
          },
          0
        );

        // Ventas no anuladas
        this.ventasTotal = ventas.filter(
          (venta: any) => venta.anulada !== true
        ).length;

        this.cargando = false;

        // Actualizar la vista
        this.cdr.detectChanges();
      },

      error: (err) => {
        console.error('Error al cargar indicadores:', err);

        this.error = 'No se pudieron cargar los datos del dashboard.';
        this.cargando = false;

        this.cdr.detectChanges();
      }

    });
  }

  private obtenerLista(
    respuesta: any,
    propiedades: string[]
  ): any[] {

    if (Array.isArray(respuesta)) {
      return respuesta;
    }

    if (respuesta && typeof respuesta === 'object') {
      for (const propiedad of propiedades) {
        if (Array.isArray(respuesta[propiedad])) {
          return respuesta[propiedad];
        }
      }
    }

    return [];
  }
}
