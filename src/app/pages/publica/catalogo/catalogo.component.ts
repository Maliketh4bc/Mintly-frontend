import { AfterViewInit, Component, ElementRef, OnDestroy, OnInit, ViewChild, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import { HeaderComponent } from '../../../components/header/header.component';
import { CardItemComponent } from '../../../components/card-item/card-item.component';
import { CardService } from '../../../services/card.service';
import { Card } from '../../../models/card';

const PAGE_SIZE = 24;

@Component({
  selector: 'app-catalogo',
  imports: [HeaderComponent, CardItemComponent, ReactiveFormsModule],
  templateUrl: './catalogo.component.html',
  styleUrl: './catalogo.component.css'
})
export class CatalogoComponent implements OnInit, AfterViewInit, OnDestroy {
  private cardService = inject(CardService);

  @ViewChild('sentinel') sentinel!: ElementRef<HTMLElement>;
  private observer?: IntersectionObserver;
  private request?: Subscription;

  form = new FormGroup({
    busqueda: new FormControl('', { nonNullable: true }),
  });
  busquedaActual = '';

  cards: Card[] = [];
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
    return this.page === 0 || this.cards.length < this.total;
  }

  buscar(): void {
    const texto = this.form.controls.busqueda.value.trim();

    if (texto === '') {
      this.limpiar();
      return;
    }

    this.busquedaActual = texto;
    this.restart();
  }

  limpiar(): void {
    this.form.reset();
    this.busquedaActual = '';
    this.restart();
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

    this.request = this.cardService
      .getCards(this.page + 1, PAGE_SIZE, this.busquedaActual || undefined)
      .subscribe({
        next: result => {
          this.cards = [...this.cards, ...result.data];
          this.page = result.page;
          this.total = result.total;
          this.loading = false;
          this.recheckSentinel();
        },
        error: () => {
          this.errorMessage = 'No se pudo cargar el catálogo. Comprueba que la API está arrancada.';
          this.loading = false;
        }
      });
  }

  private restart(): void {
    this.request?.unsubscribe();
    this.cards = [];
    this.page = 0;
    this.total = 0;
    this.loading = false;
    this.errorMessage = '';
    this.loadNextPage();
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
