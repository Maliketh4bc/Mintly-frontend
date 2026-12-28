import { Component, inject } from '@angular/core';
import { HeaderComponent } from '../../../components/header/header.component';
import { StatusBadgeComponent } from '../../../components/status-badge/status-badge.component';
import { ReservationService } from '../../../services/reservation.service';
import { OfferService } from '../../../services/offer.service';
import { ShopReservation } from '../../../models/reservation';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-resumen',
  imports: [HeaderComponent, StatusBadgeComponent, CurrencyPipe, DatePipe, RouterLink],
  templateUrl: './resumen.component.html',
  styleUrl: './resumen.component.css'
})
export class ResumenComponent {
  private reservationService = inject(ReservationService);
  private offerService = inject(OfferService);

  pendingCount = 0;
  activeOffersCount = 0;
  weeklyPickupsCount = 0;
  latestReservations: ShopReservation[] = [];

  ngOnInit(): void {
    this.reservationService.getReservations('ACTIVE', 1, 1).subscribe(result => {
      this.pendingCount = result.total;
    });

    this.reservationService.getReservations('PICKED_UP', 1, 50).subscribe(result => {
      const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
      this.weeklyPickupsCount = result.data.filter(r =>
        r.pickedUpAt !== null && new Date(r.pickedUpAt).getTime() >= weekAgo
      ).length;
    });

    this.reservationService.getReservations(undefined, 1, 5).subscribe(result => {
      this.latestReservations = result.data;
    });

    this.offerService.getMyOffers(1, 50).subscribe(result => {
      this.activeOffersCount = result.data.filter(o => o.stock > 0).length;
    });
  }
}
