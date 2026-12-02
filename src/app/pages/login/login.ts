
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {

  correo: string = '';
  password: string = '';
  cargando: boolean = false;

  
private apiUrl = 'https://serf-backend-5.onrender.com/api/auth/login';


  constructor(
    private router: Router,
    private http: HttpClient
  ) {}

  iniciarSesion(): void {

    if (!this.correo.trim() || !this.password) {
      alert('Ingresa tu correo y contraseña.');
      return;
    }

    const datosLogin = {
      correo: this.correo.trim(),
      password: this.password
    };

    this.cargando = true;

    this.http.post<any>(this.apiUrl, datosLogin).subscribe({
      next: (respuesta) => {

        // Guardar token JWT
        localStorage.setItem(
          'access_token',
          respuesta.access_token
        );

        // Guardar datos del usuario
        localStorage.setItem(
          'usuario',
          JSON.stringify(respuesta.usuario)
        );

        console.log('Inicio de sesión correcto:', respuesta.usuario);

        this.cargando = false;

        // Ir al dashboard
        this.router.navigate(['/dashboard']);
      },

      error: (error) => {

        console.error('Error en el login:', error);
        console.error('Detalle del backend:', error.error);

        this.cargando = false;

        if (error.status === 401) {
          alert('Correo o contraseña incorrectos.');
        } else if (error.status === 0) {
          alert('No se pudo conectar con el servidor.');
        } else {
          alert(
            error.error?.detail ||
            'Ocurrió un error al iniciar sesión.'
          );
        }
      }
    });
  }
}
