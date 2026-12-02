
import { Routes } from '@angular/router';

import { Login } from './pages/login/login';
import { Dashboard } from './pages/dashboard/dashboard';
import { Productos } from './pages/productos/productos';
import { Ventas } from './pages/ventas/ventas';
import { Configuracion } from './pages/configuracion/configuracion';
import { Reportes } from './pages/reportes/reportes';
import { VistaReporte } from './pages/vista-reporte/vista-reporte';

import { PrincipalComponent } from './layouts/principal/principal';

export const routes: Routes = [

  // LOGIN: pantalla independiente, sin menú ni barra superior
  {
    path: 'login',
    component: Login
  },

  // Redirección inicial
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },

  // PÁGINAS INTERNAS: comparten el layout principal
  {
    path: '',
    component: PrincipalComponent,
    children: [

      {
        path: 'dashboard',
        component: Dashboard
      },

      {
        path: 'productos',
        component: Productos
      },

      {
        path: 'ventas',
        component: Ventas
      },

      {
        path: 'configuracion',
        component: Configuracion
      },

      {
        path: 'reportes',
        component: Reportes
      },

      {
        path: 'vista-reporte',
        component: VistaReporte
      }

    ]
  },

  // Rutas no encontradas
  {
    path: '**',
    redirectTo: 'login'
  }

];
