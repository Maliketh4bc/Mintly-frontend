import { Component, OnInit, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { HeaderComponent } from '../../../components/header/header.component';
import { OfferService } from '../../../services/offer.service';
import { Shop } from '../../../models/shop';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  selector: 'app-datos-tienda',
  imports: [ReactiveFormsModule, HeaderComponent],
  templateUrl: './datos-tienda.component.html',
  styleUrl: './datos-tienda.component.css'
})
export class DatosTiendaComponent implements OnInit {
  private offerService = inject(OfferService);

  private originalShop: Shop | undefined;
  loading = true;
  saving = false;
  errorMessage = '';
  successMessage = '';

  shopForm = new FormGroup({
    name: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(80)] }),
    address: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    city: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    openingHours: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    phone: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.pattern(/^\+?[0-9 .-]{9,15}$/)] }),
    email: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
  });

    ngOnInit(): void {
    this.offerService.getMyShop().subscribe({
      next: shop => {
        this.loading = false;
        this.originalShop = shop;
        this.resetForm(shop);
        if (this.shopForm.invalid) {
          this.shopForm.markAllAsTouched();
        }
      },
      error: (error: HttpErrorResponse) => {
        this.loading = false;
        this.errorMessage = error.status === 404
          ? 'Tu cuenta no tiene ninguna tienda asociada.'
          : 'No se pudieron cargar los datos. Revisa que la API esté arrancada.';
      }
    });
  }

  onSave(): void {
    this.shopForm.markAllAsTouched();
    this.successMessage = '';
    this.errorMessage = '';

    if (this.shopForm.invalid) {
      return;
    }

    this.saving = true;
    this.offerService.updateMyShop(this.shopForm.getRawValue()).subscribe({
      next: shop => {
        this.saving = false;
        this.originalShop = shop;
        this.resetForm(shop);
        this.successMessage = 'Datos guardados.';
      },
      error: (error: HttpErrorResponse) => {
        this.saving = false;
        this.errorMessage = error.status === 400
          ? 'Hay datos que no son válidos. Revísalos y vuelve a guardar.'
          : 'No se pudieron guardar los datos. Revisa que la API esté arrancada.';
      }
    });
  }

  onDiscard(): void {
    if (this.originalShop) {
      this.resetForm(this.originalShop);
    }
    this.successMessage = '';
  }

  resetForm(shop: Shop): void {
    this.shopForm.reset({
      name: shop.name,
      address: shop.address ?? '',
      city: shop.city,
      openingHours: shop.openingHours ?? '',
      phone: shop.phone ?? '',
      email: shop.email ?? '',
    });
  }
}
