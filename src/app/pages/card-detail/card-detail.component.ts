import { Component, OnInit, inject, input } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { HeaderComponent } from '../../components/header/header.component';
import { CardService } from '../../services/card.service';
import { ShopService } from '../../services/shop.service';
import { Card } from '../../models/card';
import { PublicOffer } from '../../models/public-offer';
import { CONDITION_LABELS } from '../../models/condition';

@Component({
  selector: 'app-card-detail',
  imports: [HeaderComponent, RouterLink, CurrencyPipe, DatePipe],
  templateUrl: './card-detail.component.html',
  styleUrl: './card-detail.component.css'
})
export class CardDetailComponent implements OnInit {
  private cardService = inject(CardService);
  private shopService = inject(ShopService);

  id = input.required<string>();

  card: Card | undefined;
  noEncontrada = false;
  offers: PublicOffer[] = [];
  conditionLabels = CONDITION_LABELS;

  ngOnInit(): void {
    const id = Number(this.id());

    if (isNaN(id)) {
      this.noEncontrada = true;
      return;
    }

    this.cardService.getCard(id).subscribe(card => {
      this.card = card;
      this.noEncontrada = card === undefined;
    });

    this.shopService.getOffers({ cardId: id }, 1, 50).subscribe(page => {
      this.offers = page.data
        .filter(offer => offer.availableStock > 0)
        .sort((a, b) => a.price - b.price);
    });
  }
}
