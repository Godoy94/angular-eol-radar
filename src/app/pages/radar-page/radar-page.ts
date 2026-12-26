import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { FEATURED_PRODUCTS, productCategory, productName } from '../../data/products';
import { ProductSummary, STATUS_LABELS } from '../../models/eol.models';
import { EolService } from '../../services/eol.service';
import { StackService } from '../../services/stack.service';
import { describeDays, formatEol, searchProducts } from '../../utils/eol-utils';

type StatusFilter = 'all' | 'active' | 'maintenance' | 'eol';

@Component({
  selector: 'app-radar-page',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './radar-page.html',
  styleUrl: './radar-page.scss',
})
export class RadarPageComponent implements OnInit {
  private readonly api = inject(EolService);
  private readonly destroyRef = inject(DestroyRef);
  readonly stack = inject(StackService);
  private featuredRequest?: Subscription;
  private stackRequest?: Subscription;

  readonly search = new FormControl('', { nonNullable: true });
  readonly term = signal('');
  readonly statusFilter = signal<StatusFilter>('all');

  readonly products = signal<string[]>([]);
  readonly productsLoading = signal(false);
  readonly productsError = signal<string | null>(null);

  readonly featured = signal<ProductSummary[]>([]);
  readonly featuredLoading = signal(false);
  readonly featuredError = signal<string | null>(null);

  readonly stackSummaries = signal<ProductSummary[]>([]);
  readonly stackLoading = signal(false);

  readonly statusLabels = STATUS_LABELS;
  readonly productName = productName;
  readonly productCategory = productCategory;
  readonly formatEol = formatEol;
  readonly describeDays = describeDays;

  readonly searchResults = computed(() => searchProducts(this.products(), this.term()).slice(0, 60));

  readonly visibleFeatured = computed(() => {
    const filter = this.statusFilter();
    const list = this.featured();
    if (filter === 'all') return list;
    return list.filter((p) => p.latestCycle?.status === filter);
  });

  readonly counts = computed(() => {
    const list = this.featured().filter((p) => !p.error && p.latestCycle);
    return {
      total: list.length,
      active: list.filter((p) => p.latestCycle?.status === 'active').length,
      maintenance: list.filter((p) => p.latestCycle?.status === 'maintenance').length,
      eol: list.filter((p) => p.latestCycle?.status === 'eol').length,
    };
  });

  readonly stackAlerts = computed(
    () =>
      this.stackSummaries().filter(
        (p) =>
          p.latestCycle &&
          (p.latestCycle.status !== 'active' ||
            (p.latestCycle.daysToEol !== null && p.latestCycle.daysToEol <= 180)),
      ).length,
  );

  ngOnInit(): void {
    this.search.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((v) => this.term.set(v));
    this.loadProducts();
    this.loadFeatured();
    this.loadStack();
  }

  loadProducts(): void {
    this.productsLoading.set(true);
    this.productsError.set(null);
    this.api
      .listProducts()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (list) => {
          this.products.set(list);
          this.productsLoading.set(false);
        },
        error: () => {
          this.productsLoading.set(false);
          this.productsError.set('Não foi possível carregar o catálogo de tecnologias.');
        },
      });
  }

  loadFeatured(): void {
    this.featuredLoading.set(true);
    this.featuredError.set(null);
    this.featuredRequest?.unsubscribe();
    this.featuredRequest = this.api
      .getSummaries(FEATURED_PRODUCTS.map((p) => p.slug))
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (list) => {
          this.featured.set(list);
          this.featuredLoading.set(false);
          if (list.every((p) => p.error)) {
            this.featuredError.set(
              'Não foi possível carregar os ciclos das tecnologias em destaque. Verifique sua conexão.',
            );
          }
        },
        error: () => {
          this.featuredLoading.set(false);
          this.featuredError.set('Não foi possível carregar os ciclos das tecnologias em destaque.');
        },
      });
  }

  loadStack(): void {
    const slugs = this.stack.stack();
    this.stackRequest?.unsubscribe();
    if (slugs.length === 0) {
      this.stackSummaries.set([]);
      this.stackLoading.set(false);
      return;
    }
    this.stackLoading.set(true);
    this.stackRequest = this.api
      .getSummaries(slugs)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((list) => {
        this.stackSummaries.set(list);
        this.stackLoading.set(false);
      });
  }

  toggleStack(slug: string): void {
    this.stack.toggle(slug);
    this.loadStack();
  }

  removeFromStack(slug: string): void {
    this.stack.remove(slug);
    this.loadStack();
  }

  retryAll(): void {
    this.api.clearCache();
    this.loadProducts();
    this.loadFeatured();
    this.loadStack();
  }
}
