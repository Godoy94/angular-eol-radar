import { Component, DestroyRef, computed, effect, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { Subscription } from 'rxjs';
import { CycleTimelineComponent } from '../../components/cycle-timeline/cycle-timeline';
import { productCategory, productName } from '../../data/products';
import { Cycle, STATUS_LABELS } from '../../models/eol.models';
import { EolService } from '../../services/eol.service';
import { StackService } from '../../services/stack.service';
import {
  describeDays,
  formatDate,
  formatEol,
  isLts,
  lifecycleProgress,
} from '../../utils/eol-utils';

@Component({
  selector: 'app-product-page',
  imports: [RouterLink, CycleTimelineComponent],
  templateUrl: './product-page.html',
  styleUrl: './product-page.scss',
})
export class ProductPageComponent {
  private readonly api = inject(EolService);
  private readonly destroyRef = inject(DestroyRef);
  readonly stack = inject(StackService);
  private request?: Subscription;

  readonly slug = input.required<string>();

  readonly cycles = signal<Cycle[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly notFound = signal(false);
  readonly onlySupported = signal(false);

  readonly statusLabels = STATUS_LABELS;
  readonly formatDate = formatDate;
  readonly formatEol = formatEol;
  readonly describeDays = describeDays;
  readonly isLts = isLts;
  readonly lifecycleProgress = lifecycleProgress;

  readonly name = computed(() => productName(this.slug()));
  readonly category = computed(() => productCategory(this.slug()));
  readonly latest = computed(() => this.cycles()[0] ?? null);
  readonly visibleCycles = computed(() =>
    this.onlySupported()
      ? this.cycles().filter((c) => c.status === 'active' || c.status === 'maintenance')
      : this.cycles(),
  );
  readonly supportedCount = computed(
    () => this.cycles().filter((c) => c.status === 'active' || c.status === 'maintenance').length,
  );
  readonly newestSupported = computed(
    () => this.cycles().find((c) => c.status === 'active') ?? null,
  );

  constructor() {
    effect(() => this.load(this.slug()));
  }

  load(slug = this.slug()): void {
    this.loading.set(true);
    this.error.set(null);
    this.notFound.set(false);
    this.cycles.set([]);
    this.request?.unsubscribe();
    this.request = this.api
      .getCycles(slug)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (cycles) => {
          this.cycles.set(cycles);
          this.loading.set(false);
          if (cycles.length === 0) this.notFound.set(true);
        },
        error: (err: HttpErrorResponse) => {
          this.loading.set(false);
          if (err.status === 404) {
            this.notFound.set(true);
            return;
          }
          this.error.set(
            'Não foi possível carregar os ciclos desta tecnologia. Verifique sua conexão e tente novamente.',
          );
        },
      });
  }

  toggleStack(): void {
    this.stack.toggle(this.slug());
  }
}
