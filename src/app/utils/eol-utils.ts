import { Cycle, CycleStatus, DateOrFlag, ProductSummary, RawCycle } from '../models/eol.models';
import { productName } from '../data/products';

const DAY_MS = 86_400_000;

export function parseDate(value: DateOrFlag | undefined): Date | null {
  if (typeof value !== 'string') return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (!m) return null;
  return new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
}

function startOfUtcDay(date: Date): Date {
  return new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
}

export function daysBetween(target: Date, today: Date): number {
  return Math.round((target.getTime() - startOfUtcDay(today).getTime()) / DAY_MS);
}

/**
 * Regras do endoflife.date:
 * - eol = true → já encerrado; eol = false → sem fim de vida anunciado.
 * - support = data → fim do suporte ativo; depois disso, só manutenção/segurança até o EOL.
 */
export function cycleStatus(raw: Pick<RawCycle, 'eol' | 'support'>, today = new Date()): CycleStatus {
  const eol = raw.eol;
  if (eol === true) return 'eol';
  const eolDate = parseDate(eol);
  if (eolDate && daysBetween(eolDate, today) < 0) return 'eol';

  const support = raw.support;
  if (support === false) return 'maintenance';
  const supportDate = parseDate(support);
  if (supportDate && daysBetween(supportDate, today) < 0) return 'maintenance';

  if (eol === false || eolDate || support === true || supportDate) return 'active';
  return 'unknown';
}

export function mapCycle(raw: RawCycle, today = new Date()): Cycle {
  const cycle = String(raw.cycle);
  const eolDate = parseDate(raw.eol);
  return {
    cycle,
    label: raw.releaseLabel ?? cycle,
    codename: raw.codename ?? '',
    releaseDate: raw.releaseDate ?? '',
    eol: raw.eol ?? null,
    support: raw.support ?? null,
    extendedSupport: raw.extendedSupport ?? null,
    lts: raw.lts ?? false,
    latest: raw.latest ?? '',
    latestReleaseDate: raw.latestReleaseDate ?? '',
    status: cycleStatus(raw, today),
    daysToEol: eolDate ? daysBetween(eolDate, today) : null,
  };
}

export function mapCycles(raw: RawCycle[] | null | undefined, today = new Date()): Cycle[] {
  return Array.isArray(raw) ? raw.map((c) => mapCycle(c, today)) : [];
}

export function isLts(cycle: Cycle): boolean {
  return cycle.lts === true || typeof cycle.lts === 'string';
}

export function summarizeProduct(
  slug: string,
  cycles: Cycle[],
  error = false,
): ProductSummary {
  return {
    slug,
    name: productName(slug),
    latestCycle: cycles[0] ?? null,
    cycles,
    totalCycles: cycles.length,
    supportedCycles: cycles.filter((c) => c.status === 'active' || c.status === 'maintenance').length,
    eolCycles: cycles.filter((c) => c.status === 'eol').length,
    error,
  };
}

export function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function searchProducts(slugs: string[], term: string): string[] {
  const t = normalizeText(term);
  if (!t) return slugs;
  return slugs.filter(
    (slug) => normalizeText(slug).includes(t) || normalizeText(productName(slug)).includes(t),
  );
}

export function formatDate(value: DateOrFlag | undefined): string {
  if (value === true) return 'Sim';
  if (value === false) return 'Não';
  if (typeof value !== 'string' || !value) return '—';
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : value;
}

export function formatEol(cycle: Cycle): string {
  if (cycle.eol === false) return 'Não anunciado';
  if (cycle.eol === true) return 'Encerrado';
  return formatDate(cycle.eol);
}

export function describeDays(days: number | null): string {
  if (days === null) return '';
  if (days < 0) return `há ${Math.abs(days)} dia${Math.abs(days) === 1 ? '' : 's'}`;
  if (days === 0) return 'hoje';
  if (days < 60) return `em ${days} dia${days === 1 ? '' : 's'}`;
  const months = Math.round(days / 30.44);
  if (months < 24) return `em ~${months} meses`;
  return `em ~${(days / 365.25).toFixed(1).replace('.', ',')} anos`;
}

/** Percentual do ciclo de vida já decorrido entre o lançamento e o EOL (0–100). */
export function lifecycleProgress(cycle: Cycle, today = new Date()): number | null {
  const start = parseDate(cycle.releaseDate);
  const end = parseDate(cycle.eol);
  if (!start || !end || end <= start) return null;
  const pct = ((startOfUtcDay(today).getTime() - start.getTime()) / (end.getTime() - start.getTime())) * 100;
  return Math.max(0, Math.min(100, Math.round(pct)));
}
