import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { CycleTimelineComponent } from '../../components/cycle-timeline/cycle-timeline';
import { FEATURED_PRODUCTS, productName } from '../../data/products';
import { ProductSummary, STATUS_LABELS } from '../../models/eol.models';
import { EolService } from '../../services/eol.service';
import { describeDays, formatDate, formatEol, searchProducts } from '../../utils/eol-utils';

export const COMPARE_KEY = 'eol-radar:comparacao';
export const MAX_COMPARE = 4;
const DEFAULT_COMPARE = ['nodejs', 'angular', 'react'];

function readSaved(): string[] {
  try {
    const raw = localStorage.getItem(COMPARE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : null;
    if (Array.isArray(parsed)) {
      const list = parsed.filter((v): v is string => typeof v === 'string').slice(0, MAX_COMPARE);
      if (list.length) return list;
    }
  } catch {
    // ignora armazenamento inválido
  }
  return [...DEFAULT_COMPARE];
}

@Component({
  selector: 'app-compare-page',
  imports: [ReactiveFormsModule, RouterLink, CycleTimelineComponent],
  templateUrl: './compare-page.html',
  styleUrl: './compare-page.scss',
})
export class ComparePageComponent implements OnInit {
  private readonly api = inject(EolService);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  private request?: Subscription;

  readonly selected = signal<string[]>(readSaved());
  readonly summaries = signal<ProductSummary[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly products = signal<string[]>([]);
  readonly addControl = new FormControl('', { nonNullable: true });
  readonly addTerm = signal('');
  readonly notice = signal<string | null>(null);

  readonly maxCompare = MAX_COMPARE;
  readonly featured = FEATURED_PRODUCTS;
  readonly statusLabels = STATUS_LABELS;
  readonly productName = productName;
  readonly formatDate = formatDate;
  readonly formatEol = formatEol;
  readonly describeDays = describeDays;

  readonly suggestions = computed(() => {
    const term = this.addTerm();
    if (!term.trim()) return [];
    return searchProducts(this.products(), term)
      .filter((s) => !this.selected().includes(s))
      .slice(0, 8);
  });

  readonly loaded = computed(() => this.summaries().filter((s) => !s.error));

  ngOnInit(): void {
    const fromQuery = this.route.snapshot.queryParamMap.get('produtos');
    if (fromQuery) {
      const list = fromQuery
        .split(',')
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean);
      const merged = [...new Set([...list, ...this.selected()])].slice(0, MAX_COMPARE);
      this.selected.set(merged);
    }
    this.addControl.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((v) => this.addTerm.set(v));
    this.api
      .listProducts()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({ next: (list) => this.products.set(list), error: () => this.products.set([]) });
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set(null);
    this.request?.unsubscribe();
    const slugs = this.selected();
    if (slugs.length === 0) {
      this.summaries.set([]);
      this.loading.set(false);
      return;
    }
    this.request = this.api
      .getSummaries(slugs)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (list) => {
          this.summaries.set(list);
          this.loading.set(false);
          if (list.every((s) => s.error)) {
            this.error.set('Não foi possível carregar as tecnologias selecionadas. Tente novamente.');
          }
        },
        error: () => {
          this.loading.set(false);
          this.error.set('Não foi possível carregar as tecnologias selecionadas. Tente novamente.');
        },
      });
  }

  add(slug: string): void {
    this.notice.set(null);
    if (!slug || this.selected().includes(slug)) return;
    if (this.selected().length >= MAX_COMPARE) {
      this.notice.set(`Você pode comparar até ${MAX_COMPARE} tecnologias ao mesmo tempo.`);
      return;
    }
    this.selected.update((list) => [...list, slug]);
    this.addControl.setValue('');
    this.persist();
    this.load();
  }

  remove(slug: string): void {
    this.notice.set(null);
    this.selected.update((list) => list.filter((s) => s !== slug));
    this.persist();
    this.load();
  }

  private persist(): void {
    try {
      localStorage.setItem(COMPARE_KEY, JSON.stringify(this.selected()));
    } catch {
      // armazenamento indisponível
    }
  }
}
