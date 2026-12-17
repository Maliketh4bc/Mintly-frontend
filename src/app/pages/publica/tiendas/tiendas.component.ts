import { AfterViewInit, Component, ElementRef, OnDestroy, OnInit, ViewChild, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { HeaderComponent } from '../../../components/header/header.component';
import { ShopService } from '../../../services/shop.service';
import { PublicShop } from '../../../models/shop';

const PAGE_SIZE = 12;

@Component({
  selector: 'app-tiendas',
  imports: [HeaderComponent, RouterLink],
  templateUrl: './tiendas.component.html',
  styleUrl: './tiendas.component.css'
})
export class TiendasComponent implements OnInit, AfterViewInit, OnDestroy {
  private shopService = inject(ShopService);

  @ViewChild('sentinel') sentinel!: ElementRef<HTMLElement>;
  private observer?: IntersectionObserver;
  private request?: Subscription;

  shops: PublicShop[] = [];
  page = 0;
  total = 0;
  loading = false;
  errorMessage = '';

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
    return this.page === 0 || this.shops.length < this.total;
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

    this.request = this.shopService.getShops(this.page + 1, PAGE_SIZE).subscribe({
      next: result => {
        this.shops = [...this.shops, ...result.data];
        this.page = result.page;
        this.total = result.total;
        this.loading = false;
        this.recheckSentinel();
      },
      error: () => {
        this.errorMessage = 'No se pudieron cargar las tiendas. Comprueba que la API está arrancada.';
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
