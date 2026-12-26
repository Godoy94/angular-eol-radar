import { RawCycle } from '../models/eol.models';

export const TODAY = new Date(2026, 11, 26);

export const NODE_CYCLES: RawCycle[] = [
  { cycle: '26', releaseDate: '2026-05-05', lts: '2026-10-28', eol: '2029-04-30', latest: '26.15.1', support: '2027-10-27' },
  { cycle: '24', releaseDate: '2025-05-06', lts: '2025-10-28', eol: '2028-04-30', latest: '24.24.0', support: '2026-10-20' },
  { cycle: '22', releaseDate: '2024-04-24', lts: '2024-10-29', eol: '2027-04-30', latest: '22.24.0', support: '2025-10-21' },
  { cycle: '25', releaseDate: '2025-10-15', eol: '2026-06-01', latest: '25.9.0', lts: false, support: '2026-04-01' },
  { cycle: '20', releaseDate: '2023-04-18', lts: '2023-10-24', eol: '2026-04-30', latest: '20.20.2', support: '2024-10-22' },
];

export const REACT_CYCLES: RawCycle[] = [
  { cycle: '19', releaseDate: '2024-12-05', eol: false, latest: '19.3.1', lts: false, support: true },
  { cycle: '18', releaseDate: '2022-03-29', eol: false, latest: '18.3.1', lts: false, support: '2024-12-05' },
  { cycle: '17', releaseDate: '2020-10-20', eol: true, latest: '17.0.2', lts: false },
];

export const ALL_PRODUCTS = ['angular', 'docker-engine', 'kubernetes', 'nodejs', 'postgresql', 'python', 'react', 'vue'];
