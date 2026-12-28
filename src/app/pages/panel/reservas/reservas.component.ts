import { AfterViewInit, Component, ElementRef, OnDestroy, OnInit, ViewChild, inject } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { HeaderComponent } from '../../../components/header/header.component';
import { StatusBadgeComponent } from '../../../components/status-badge/status-badge.component';
import { ReservationService } from '../../../services/reservation.service';
import { ReservationStatus, ShopReservation } from '../../../models/reservation';

const PAGE_SIZE = 20;

interface OpcionFiltro {
  valor: ReservationStatus | undefined;
  texto: string;
}

@Component({
  selector: 'app-reservas',
  imports: [HeaderComponent, StatusBadgeComponent, RouterLink, CurrencyPipe, DatePipe],
  templateUrl: './reservas.component.html',
  styleUrl: './reservas.component.css'
})
export class ReservasComponent implements OnInit, AfterViewInit, OnDestroy {
  private reservationService = inject(ReservationService);

  @ViewChild('sentinel') sentinel!: ElementRef<HTMLElement>;
  private observer?: IntersectionObserver;
  private request?: Subscription;

  reservations: ShopReservation[] = [];
  page = 0;
  total = 0;
  loading = false;
  errorMessage = '';
  filtro: ReservationStatus | undefined;

  opciones: OpcionFiltro[] = [
    { valor: undefined, texto: 'Todas' },
    { valor: 'ACTIVE', texto: 'Activas' },
    { valor: 'PICKED_UP', texto: 'Recogidas' },
    { valor: 'EXPIRED', texto: 'Caducadas' },
    { valor: 'CANCELLED', texto: 'Canceladas' },
  ];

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

  cambiarFiltro(valor: ReservationStatus | undefined): void {
    this.request?.unsubscribe();
    this.filtro = valor;
    this.reservations = [];
    this.page = 0;
    this.total = 0;
    this.loading = false;
    this.errorMessage = '';
    this.loadNextPage();
  }

  hasMore(): boolean {
    return this.page === 0 || this.reservations.length < this.total;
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

    this.request = this.reservationService.getReservations(this.filtro, this.page + 1, PAGE_SIZE).subscribe({
      next: result => {
        this.reservations = [...this.reservations, ...result.data];
        this.page = result.page;
        this.total = result.total;
        this.loading = false;
        this.recheckSentinel();
      },
      error: () => {
        this.errorMessage = 'No se pudieron cargar las reservas. Comprueba que la API está arrancada.';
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
