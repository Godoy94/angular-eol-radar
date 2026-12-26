import { Injectable, computed, signal } from '@angular/core';
import { DEFAULT_STACK } from '../data/products';

export const STACK_KEY = 'eol-radar:stack';

function readStorage(): string[] {
  try {
    const raw = localStorage.getItem(STACK_KEY);
    if (raw === null) return [...DEFAULT_STACK];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : [];
  } catch {
    return [...DEFAULT_STACK];
  }
}

@Injectable({ providedIn: 'root' })
export class StackService {
  private readonly items = signal<string[]>(readStorage());

  readonly stack = this.items.asReadonly();
  readonly count = computed(() => this.items().length);

  has(slug: string): boolean {
    return this.items().includes(slug);
  }

  toggle(slug: string): boolean {
    const next = this.has(slug) ? this.items().filter((s) => s !== slug) : [...this.items(), slug];
    this.items.set(next);
    this.persist(next);
    return next.includes(slug);
  }

  remove(slug: string): void {
    const next = this.items().filter((s) => s !== slug);
    this.items.set(next);
    this.persist(next);
  }

  private persist(value: string[]): void {
    try {
      localStorage.setItem(STACK_KEY, JSON.stringify(value));
    } catch {
      // Armazenamento indisponível: mantém apenas em memória.
    }
  }
}
