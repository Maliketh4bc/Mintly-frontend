import { AfterViewInit, Component, ElementRef, OnDestroy, OnInit, ViewChild, inject } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { HeaderComponent } from '../../../components/header/header.component';
import { OfferService } from '../../../services/offer.service';
import { OfferCondition, ShopOffer } from '../../../models/offer';

const PAGE_SIZE = 20;

@Component({
  selector: 'app-ofertas',
  imports: [HeaderComponent, RouterLink, CurrencyPipe],
  templateUrl: './ofertas.component.html',
  styleUrl: './ofertas.component.css'
})
export class OfertasComponent implements OnInit, AfterViewInit, OnDestroy {
  private offerService = inject(OfferService);

  @ViewChild('sentinel') sentinel!: ElementRef<HTMLElement>;
  private observer?: IntersectionObserver;
  private request?: Subscription;

  conditionLabels: Record<OfferCondition, string> = {
    MINT: 'Mint',
    NEAR_MINT: 'Near Mint',
    EXCELLENT: 'Excellent',
    GOOD: 'Good',
    PLAYED: 'Played',
    POOR: 'Poor'
  };

  offers: ShopOffer[] = [];
  page = 0;
  total = 0;
  loading = false;
  errorMessage = '';
  deleteError = '';
  confirmingId: number | null = null;

  ngOnInit(): void {
    this.loadNextPage();
  }

  ngAfterViewInit(): void {
    this.observer = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) {
        this.loadNextPage();
      }
    }, { rootMargin: '400px' });

    this.observer.observe(this.sentinel.nativeElement);
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
    this.request?.unsubscribe();
  }

  hasMore(): boolean {
    return this.page === 0 || this.offers.length < this.total;
  }

  retry(): void {
    this.errorMessage = '';
    this.loadNextPage();
  }

  loadNextPage(): void {
    if (this.loading || !this.hasMore() || this.errorMessage) {
      return;
    }

    this.loading = true;

    this.request = this.offerService.getMyOffers(this.page + 1, PAGE_SIZE).subscribe({
      next: result => {
        this.offers = [...this.offers, ...result.data];
        this.page = result.page;
        this.total = result.total;
        this.loading = false;
        this.recheckSentinel();
      },
      error: () => {
        this.errorMessage = 'No se pudieron cargar las ofertas. Comprueba que la API está arrancada.';
        this.loading = false;
      }
    });
  }

  askDelete(offer: ShopOffer): void {
    this.confirmingId = offer.id;
  }

  cancelDelete(): void {
    this.confirmingId = null;
  }

  confirmDelete(offer: ShopOffer): void {
    this.deleteError = '';

    this.offerService.deleteMyOffer(offer.id).subscribe({
      next: () => {
        this.offers = this.offers.filter(o => o.id !== offer.id);
        this.total--;
        this.confirmingId = null;
      },
      error: () => {
        this.deleteError = 'No se pudo quitar la oferta.';
        this.confirmingId = null;
      }
    });
  }

  private recheckSentinel(): void {
    if (!this.observer || !this.hasMore()) {
      return;
    }
    const element = this.sentinel.nativeElement;
    this.observer.unobserve(element);
    this.observer.observe(element);
  }
}
