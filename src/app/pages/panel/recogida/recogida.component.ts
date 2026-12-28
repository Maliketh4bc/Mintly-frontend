import { Component, inject } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { FormControl, FormGroup, FormGroupDirective, ReactiveFormsModule, Validators } from '@angular/forms';
import { HeaderComponent } from '../../../components/header/header.component';
import { ReservationService } from '../../../services/reservation.service';
import { ShopReservation } from '../../../models/reservation';

@Component({
  selector: 'app-recogida',
  imports: [HeaderComponent, ReactiveFormsModule, CurrencyPipe, DatePipe],
  templateUrl: './recogida.component.html',
  styleUrl: './recogida.component.css'
})
export class RecogidaComponent {
  private reservationService = inject(ReservationService);

  codeForm = new FormGroup({
    code: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(/^\s*mnt-[a-z0-9]{4}\s*$/i)]
    })
  });

  reservation: ShopReservation | undefined;
  saving = false;
  errorMessage = '';

  confirmar(form: FormGroupDirective): void {
    this.reservation = undefined;
    this.errorMessage = '';
    this.codeForm.markAllAsTouched();

    if (this.codeForm.invalid || this.saving) {
      return;
    }

    const code = this.codeForm.getRawValue().code.trim().toUpperCase();
    this.saving = true;

    this.reservationService.confirmPickup(code).subscribe({
      next: reservation => {
        this.reservation = reservation;
        this.saving = false;
        form.resetForm();
      },
      error: (error: HttpErrorResponse) => {
        this.saving = false;
        if (error.status === 404 || error.status === 409) {
          this.errorMessage = error.error.message;
        } else {
          this.errorMessage = 'No se pudo confirmar la recogida. Comprueba que la API está arrancada.';
        }
      }
    });
  }
}
