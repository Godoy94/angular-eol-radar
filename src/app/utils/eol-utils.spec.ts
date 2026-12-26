import { NODE_CYCLES, REACT_CYCLES, TODAY } from '../testing/eol-fixtures';
import {
  cycleStatus,
  daysBetween,
  describeDays,
  formatDate,
  formatEol,
  isLts,
  lifecycleProgress,
  mapCycle,
  mapCycles,
  parseDate,
  searchProducts,
  summarizeProduct,
} from './eol-utils';

describe('eol-utils', () => {
  it('parseDate aceita apenas datas ISO', () => {
    expect(parseDate('2026-04-30')?.toISOString()).toBe('2026-04-30T00:00:00.000Z');
    expect(parseDate(true)).toBeNull();
    expect(parseDate(false)).toBeNull();
    expect(parseDate(undefined)).toBeNull();
  });

  it('daysBetween conta dias em relação a hoje', () => {
    expect(daysBetween(parseDate('2026-12-31')!, TODAY)).toBe(5);
    expect(daysBetween(parseDate('2026-12-26')!, TODAY)).toBe(0);
    expect(daysBetween(parseDate('2026-12-20')!, TODAY)).toBe(-6);
  });

  it('classifica ciclo com suporte ativo', () => {
    expect(cycleStatus({ eol: '2029-04-30', support: '2027-10-27' }, TODAY)).toBe('active');
  });

  it('classifica ciclo só em manutenção após o fim do suporte ativo', () => {
    expect(cycleStatus({ eol: '2027-04-30', support: '2025-10-21' }, TODAY)).toBe('maintenance');
    expect(cycleStatus({ eol: false, support: '2024-12-05' }, TODAY)).toBe('maintenance');
  });

  it('classifica ciclo em fim de vida por data passada ou flag true', () => {
    expect(cycleStatus({ eol: '2026-06-01' }, TODAY)).toBe('eol');
    expect(cycleStatus({ eol: true }, TODAY)).toBe('eol');
  });

  it('classifica ciclo sem EOL anunciado como ativo', () => {
    expect(cycleStatus({ eol: false, support: true }, TODAY)).toBe('active');
  });

  it('retorna desconhecido quando não há informação', () => {
    expect(cycleStatus({}, TODAY)).toBe('unknown');
  });

  it('mapCycle normaliza campos e calcula dias até o EOL', () => {
    const c = mapCycle(NODE_CYCLES[0], TODAY);
    expect(c.cycle).toBe('26');
    expect(c.label).toBe('26');
    expect(c.latest).toBe('26.15.1');
    expect(c.status).toBe('active');
    expect(c.daysToEol).toBe(daysBetween(parseDate('2029-04-30')!, TODAY));
  });

  it('mapCycle usa releaseLabel quando existe', () => {
    expect(mapCycle({ cycle: '11-26h2-e', releaseLabel: '11 26H2 (E)' }, TODAY).label).toBe('11 26H2 (E)');
  });

  it('mapCycles lida com resposta inválida', () => {
    expect(mapCycles(null)).toEqual([]);
    expect(mapCycles(NODE_CYCLES, TODAY).length).toBe(5);
  });

  it('isLts reconhece booleano e data de início do LTS', () => {
    const cycles = mapCycles(NODE_CYCLES, TODAY);
    expect(isLts(cycles[0])).toBe(true);
    expect(isLts(cycles[3])).toBe(false);
  });

  it('summarizeProduct conta ciclos com suporte e em fim de vida', () => {
    const s = summarizeProduct('nodejs', mapCycles(NODE_CYCLES, TODAY));
    expect(s.name).toBe('Node.js');
    expect(s.latestCycle?.cycle).toBe('26');
    expect(s.totalCycles).toBe(5);
    expect(s.supportedCycles).toBe(3);
    expect(s.eolCycles).toBe(2);
  });

  it('searchProducts busca por slug ou nome amigável', () => {
    const all = ['docker-engine', 'nodejs', 'postgresql'];
    expect(searchProducts(all, 'node')).toEqual(['nodejs']);
    expect(searchProducts(all, 'Docker Engine')).toEqual(['docker-engine']);
    expect(searchProducts(all, '')).toEqual(all);
    expect(searchProducts(all, 'xyz')).toEqual([]);
  });

  it('formatDate e formatEol formatam datas e flags em pt-BR', () => {
    expect(formatDate('2026-04-30')).toBe('30/04/2026');
    expect(formatDate(true)).toBe('Sim');
    expect(formatDate(undefined)).toBe('—');
    const react = mapCycles(REACT_CYCLES, TODAY);
    expect(formatEol(react[0])).toBe('Não anunciado');
    expect(formatEol(react[2])).toBe('Encerrado');
  });

  it('describeDays descreve prazos relativos', () => {
    expect(describeDays(null)).toBe('');
    expect(describeDays(0)).toBe('hoje');
    expect(describeDays(1)).toBe('em 1 dia');
    expect(describeDays(-3)).toBe('há 3 dias');
    expect(describeDays(120)).toBe('em ~4 meses');
    expect(describeDays(800)).toBe('em ~2,2 anos');
  });

  it('lifecycleProgress calcula percentual decorrido limitado a 0–100', () => {
    const cycles = mapCycles(NODE_CYCLES, TODAY);
    const pct = lifecycleProgress(cycles[0], TODAY)!;
    expect(pct).toBeGreaterThan(0);
    expect(pct).toBeLessThan(100);
    expect(lifecycleProgress(cycles[3], TODAY)).toBe(100);
    expect(lifecycleProgress(mapCycles(REACT_CYCLES, TODAY)[0], TODAY)).toBeNull();
  });
});
