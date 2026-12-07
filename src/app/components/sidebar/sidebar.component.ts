import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { LogoComponent } from '../logo/logo.component';

interface EnlacePanel {
  ruta: string;
  texto: string;
}

@Component({
  selector: 'app-sidebar',
  imports: [RouterLink, RouterLinkActive, LogoComponent],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.css'
})
export class SidebarComponent {
  private authService = inject(AuthService);
  private router = inject(Router);

  enlaces: EnlacePanel[] = [
    { ruta: '/panel/resumen', texto: 'Resumen' },
    { ruta: '/panel/ofertas', texto: 'Mis ofertas' },
    { ruta: '/panel/reservas', texto: 'Reservas' },
    { ruta: '/panel/recogida', texto: 'Confirmar recogida' },
    { ruta: '/panel/tienda', texto: 'Datos de la tienda' },
  ];

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
