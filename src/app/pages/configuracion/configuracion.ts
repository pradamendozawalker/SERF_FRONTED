
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';


@Component({
  selector: 'app-configuracion',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './configuracion.html',
  styleUrl: './configuracion.css',
})
export class Configuracion {

  
  constructor(private router: Router) {}

  configuracion = {
    nombreEmpresa: '',
    ruc: '',
    moneda: 'PEN',
    impuesto: 18,
    tipoCambio: 1,
    fechaActualizacion: new Date().toISOString().slice(0, 10)
  };


  // CARGAR CONFIGURACIÓN GUARDADA
  cargarConfiguracion(): void {
    const datosGuardados = localStorage.getItem('serf_configuracion');

    if (datosGuardados) {
      try {
        const datos = JSON.parse(datosGuardados);

        this.configuracion = {
          ...this.configuracion,
          ...datos
        };
      } catch (error) {
        console.error('Error al cargar la configuración:', error);
      }
    }
  }

  // GUARDAR CONFIGURACIÓN
  guardarConfiguracion(): void {
    try {
      localStorage.setItem(
        'serf_configuracion',
        JSON.stringify(this.configuracion)
      );

      alert('Configuración guardada correctamente.');

    } catch (error) {
      console.error('Error al guardar la configuración:', error);
      alert('No se pudo guardar la configuración.');
    }
  }

  // CANCELAR Y REGRESAR
  cancelar(): void {
    this.router.navigate(['/dashboard']);
  }
}
