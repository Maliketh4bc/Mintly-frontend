import { Component, inject } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormsModule, NgForm } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { DesktopNoticeComponent } from '../../components/desktop-notice/desktop-notice.component';
import { AuthService } from '../../services/auth.service';
import { LogoComponent } from '../../components/logo/logo.component';

@Component({
  selector: 'app-login',
  imports: [FormsModule, RouterLink, DesktopNoticeComponent, LogoComponent],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {
  private router = inject(Router);
  private authService = inject(AuthService);

  email = '';
  password = '';
  showPassword = false;
  sending = false;
  errorMessage = '';

  onSubmit(form: NgForm): void {
    this.errorMessage = '';

    if (form.invalid) {
      return;
    }

    this.sending = true;

    this.authService.login(this.email, this.password).subscribe({
      next: response => {
        this.sending = false;

        if (response.user.role !== 'SHOP') {
          this.authService.logout();
          this.errorMessage = 'Esta cuenta es de coleccionista. Mintly para coleccionistas está en la app móvil.';
          return;
        }

        this.router.navigate(['/panel']);
      },
      error: (err: HttpErrorResponse) => {
        this.sending = false;

        if (err.status === 401) {
          this.errorMessage = 'El correo o la contraseña no son correctos.';
        } else if (err.status === 400) {
          this.errorMessage = 'Revisa el formato del correo y la contraseña.';
        } else if (err.status === 0) {
          this.errorMessage = 'No se puede conectar con el servidor. Comprueba que la API está arrancada.';
        } else {
          this.errorMessage = 'Ha ocurrido un error inesperado. Inténtalo de nuevo.';
        }
      }
    });
  }
}
