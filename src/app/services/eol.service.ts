import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, forkJoin, map, of, shareReplay } from 'rxjs';
import { Cycle, ProductSummary, RawCycle } from '../models/eol.models';
import { mapCycles, summarizeProduct } from '../utils/eol-utils';

export const EOL_API = 'https://endoflife.date/api';

@Injectable({ providedIn: 'root' })
export class EolService {
  private readonly http = inject(HttpClient);
  private allCache?: Observable<string[]>;
  private readonly productCache = new Map<string, Observable<Cycle[]>>();

  listProducts(): Observable<string[]> {
    this.allCache ??= this.http
      .get<string[]>(`${EOL_API}/all.json`)
      .pipe(shareReplay({ bufferSize: 1, refCount: false }));
    return this.allCache;
  }

  getCycles(slug: string): Observable<Cycle[]> {
    let cached = this.productCache.get(slug);
    if (!cached) {
      cached = this.http
        .get<RawCycle[]>(`${EOL_API}/${encodeURIComponent(slug)}.json`)
        .pipe(
          map((raw) => mapCycles(raw)),
          shareReplay({ bufferSize: 1, refCount: false }),
        );
      this.productCache.set(slug, cached);
    }
    return cached;
  }

  /** Carrega vários produtos em paralelo; falhas individuais viram resumo com erro. */
  getSummaries(slugs: string[]): Observable<ProductSummary[]> {
    if (slugs.length === 0) return of([]);
    return forkJoin(
      slugs.map((slug) =>
        this.getCycles(slug).pipe(
          map((cycles) => summarizeProduct(slug, cycles)),
          catchError(() => of(summarizeProduct(slug, [], true))),
        ),
      ),
    );
  }

  clearCache(): void {
    this.allCache = undefined;
    this.productCache.clear();
  }
}
