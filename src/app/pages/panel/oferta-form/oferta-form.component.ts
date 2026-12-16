import { Component, OnInit, inject, input } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { Router, RouterLink } from '@angular/router';
import { CurrencyPipe } from '@angular/common';
import { Subscription } from 'rxjs';
import { HeaderComponent } from '../../../components/header/header.component';
import { OfferService } from '../../../services/offer.service';
import { CardService } from '../../../services/card.service';
import { OfferCondition } from '../../../models/offer';
import { Card } from '../../../models/card';

@Component({
  selector: 'app-oferta-form',
  imports: [ReactiveFormsModule, RouterLink, HeaderComponent, CurrencyPipe],
  templateUrl: './oferta-form.component.html',
  styleUrl: './oferta-form.component.css'
})
export class OfertaFormComponent implements OnInit {
  private offerService = inject(OfferService);
  private cardService = inject(CardService);
  private router = inject(Router);
  private searchRequest?: Subscription;

  id = input<string>();
  editId: number | undefined;

  conditions: OfferCondition[] = ['MINT', 'NEAR_MINT', 'EXCELLENT', 'GOOD', 'PLAYED', 'POOR'];
  conditionLabels: Record<OfferCondition, string> = {
    MINT: 'Mint',
    NEAR_MINT: 'Near Mint',
    EXCELLENT: 'Excellent',
    GOOD: 'Good',
    PLAYED: 'Played',
    POOR: 'Poor'
  };

  cards: Card[] = [];
  selectedCard: Card | undefined;
  searchText = '';
  errorMessage = '';

  offerForm = new FormGroup({
    cardId: new FormControl<number | null>(null, { validators: [Validators.required] }),
    price: new FormControl(0, { nonNullable: true, validators: [Validators.required, Validators.min(0.01)] }),
    condition: new FormControl<OfferCondition | ''>('', { nonNullable: true, validators: [Validators.required] }),
    stock: new FormControl(1, { nonNullable: true, validators: [Validators.required, Validators.min(0), Validators.pattern(/^\d+$/)] }),
  });

  ngOnInit(): void {
    const id = this.id();
    if (id) {
      this.editId = Number(id);
      this.offerService.getMyOffer(this.editId).subscribe({
        next: offer => {
          if (!offer) {
            this.errorMessage = 'Esta oferta no existe.';
            return;
          }
          this.selectedCard = offer.card;
          this.offerForm.patchValue({
            cardId: offer.card.id,
            price: offer.price,
            condition: offer.condition,
            stock: offer.stock
          });
        },
        error: () => this.errorMessage = 'No se pudo cargar la oferta. Comprueba que la API está arrancada.'
      });
    }
  }

  searchCards(text: string): void {
    this.searchText = text;
    this.searchRequest?.unsubscribe();

    if (!text.trim()) {
      this.cards = [];
      return;
    }

    this.searchRequest = this.cardService.getCards(1, 10, text.trim()).subscribe(result => {
      this.cards = result.data;
    });
  }

  selectCard(card: Card): void {
    this.selectedCard = card;
    this.offerForm.controls.cardId.setValue(card.id);
    this.offerForm.controls.cardId.markAsTouched();
    this.searchText = '';
    this.cards = [];
  }

  changeCard(): void {
    this.selectedCard = undefined;
    this.offerForm.controls.cardId.setValue(null);
  }

  onSave(): void {
    this.offerForm.markAllAsTouched();

    if (this.offerForm.invalid) {
      return;
    }

    const { cardId, price, condition, stock } = this.offerForm.getRawValue();
    const changes = { price, condition: condition as OfferCondition, stock };

    const request = this.editId
      ? this.offerService.updateMyOffer(this.editId, changes)
      : this.offerService.createMyOffer({ cardId: cardId as number, ...changes });

    request.subscribe({
      next: () => this.router.navigate(['/panel/ofertas']),
      error: (error: HttpErrorResponse) => {
        if (error.status === 400) {
          this.errorMessage = 'Revisa los datos de la oferta. Para crearla tiene que haber al menos 1 unidad.';
        } else {
          this.errorMessage = 'No se pudo guardar la oferta. Comprueba que la API está arrancada.';
        }
      }
    });
  }
}
