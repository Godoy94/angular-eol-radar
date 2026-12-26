export type DateOrFlag = string | boolean | null;

export interface RawCycle {
  cycle: string | number;
  releaseDate?: string;
  eol?: DateOrFlag;
  latest?: string;
  latestReleaseDate?: string;
  lts?: DateOrFlag;
  support?: DateOrFlag;
  extendedSupport?: DateOrFlag;
  codename?: string;
  releaseLabel?: string;
  link?: string;
  discontinued?: DateOrFlag;
}

export type CycleStatus = 'active' | 'maintenance' | 'eol' | 'unknown';

export interface Cycle {
  cycle: string;
  label: string;
  codename: string;
  releaseDate: string;
  eol: DateOrFlag;
  support: DateOrFlag;
  extendedSupport: DateOrFlag;
  lts: DateOrFlag;
  latest: string;
  latestReleaseDate: string;
  status: CycleStatus;
  /** Dias até o fim de vida (negativo se já passou); null quando não há data. */
  daysToEol: number | null;
}

export interface ProductSummary {
  slug: string;
  name: string;
  latestCycle: Cycle | null;
  cycles: Cycle[];
  totalCycles: number;
  supportedCycles: number;
  eolCycles: number;
  error: boolean;
}

export const STATUS_LABELS: Record<CycleStatus, string> = {
  active: 'Suporte ativo',
  maintenance: 'Só manutenção',
  eol: 'Fim de vida',
  unknown: 'Sem data definida',
};
