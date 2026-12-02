import { Component } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-principal',
  standalone: true,
  imports: [
    RouterLink,
    RouterLinkActive,
    RouterOutlet
  ],
  templateUrl: './principal.html',
  styleUrl: './principal.css'
})
export class PrincipalComponent {

  constructor(private router: Router) {}

  // Cerrar sesión
  cerrarSesion(): void {

    const confirmar = confirm('¿Desea cerrar sesión?');

    if (!confirmar) {
      return;
    }

    localStorage.removeItem('token');
    sessionStorage.clear();

    this.router.navigate(['/login']);
  }

}