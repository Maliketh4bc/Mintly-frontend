import { AfterViewInit, Component, ElementRef, OnDestroy, OnInit, ViewChild, inject, input } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { HeaderComponent } from '../../../components/header/header.component';
import { ShopService } from '../../../services/shop.service';
import { PublicShop } from '../../../models/shop';
import { PublicOffer } from '../../../models/public-offer';
import { CONDITION_LABELS } from '../../../models/condition';

const PAGE_SIZE = 20;

@Component({
  selector: 'app-tienda-detail',
  imports: [HeaderComponent, RouterLink, CurrencyPipe],
  templateUrl: './tienda-detail.component.html',
  styleUrl: './tienda-detail.component.css'
})
export class TiendaDetailComponent implements OnInit, AfterViewInit, OnDestroy {
  private shopService = inject(ShopService);

  id = input.required<string>();

  @ViewChild('sentinel') sentinel!: ElementRef<HTMLElement>;
  private observer?: IntersectionObserver;
  private request?: Subscription;

  shopId = 0;
  shop: PublicShop | undefined;
  noEncontrada = false;
  conditionLabels = CONDITION_LABELS;

  offers: PublicOffer[] = [];
  page = 0;
  total = 0;
  loading = false;
  errorMessage = '';

  ngOnInit(): void {
    this.shopId = Number(this.id());

    if (isNaN(this.shopId)) {
      this.noEncontrada = true;
      return;
    }

    this.shopService.getShop(this.shopId).subscribe(shop => {
      this.shop = shop;
      this.noEncontrada = shop === undefined;
    });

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
    if (this.noEncontrada || this.loading || !this.hasMore() || this.errorMessage) {
      return;
    }

    this.loading = true;

    this.request = this.shopService.getOffers({ shopId: this.shopId }, this.page + 1, PAGE_SIZE).subscribe({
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

  private recheckSentinel(): void {
    if (!this.observer || !this.hasMore()) {
      return;
    }
    const element = this.sentinel.nativeElement;
    this.observer.unobserve(element);
    this.observer.observe(element);
  }
}
