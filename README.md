# EOL Radar (`angular-eol-radar`)

Radar de **ciclo de vida (EOL) de tecnologias** feito em **Angular 22**, com interface em português e dados públicos do [endoflife.date](https://endoflife.date/). Acompanhe Node.js, Angular, React, Vue, Python, Go, PostgreSQL, Docker e outras centenas de tecnologias, veja alertas de suporte ativo, manutenção ou fim de vida, compare ciclos e monte sua stack monitorada salva no navegador.

![Captura de tela do radar de ciclo de vida de tecnologias no EOL Radar](docs/screenshot.png)

## Funcionalidades

- **Stack monitorada** (`localStorage`): lista com ciclo mais recente, última versão, data de fim de vida, prazo relativo e selo de status; contador de alertas quando o ciclo atual não está em suporte ativo ou o EOL está a até 180 dias.
- **Tecnologias em destaque**: 16 tecnologias populares em cartões com categoria, ciclo mais recente, status, fim de vida e proporção de ciclos ainda com suporte, com filtro por status (suporte ativo, só manutenção, fim de vida).
- **Busca no catálogo completo** do endoflife.date (cerca de 490 tecnologias), com atalho para monitorar cada resultado.
- **Página da tecnologia** (rota `/produto/:slug`): resumo, linha do tempo SVG dos ciclos (suporte ativo, manutenção e marcador de "hoje") e tabela com lançamento, fim do suporte ativo, fim de vida, última versão, LTS, status e percentual do ciclo já decorrido; opção de mostrar apenas ciclos com suporte.
- **Comparação** (rota `/comparar`): até 4 tecnologias lado a lado com cartões de resumo e linhas do tempo; seleção salva no `localStorage` e sugestões a partir do catálogo.
- **Classificação de status** pelas regras do endoflife.date: fim de vida (data passada ou `eol: true`), só manutenção (após o fim do suporte ativo) e suporte ativo (inclui ciclos sem EOL anunciado).
- **Estados de interface**: carregamento, erro com *Tentar novamente*, estados vazios, falhas individuais por produto e tecnologia não encontrada (404).
- **Responsivo e acessível**: tema escuro, layout adaptável, tabelas com rolagem horizontal e botões com `aria-pressed`.

## APIs públicas consumidas (sem chave de API)

- `GET https://endoflife.date/api/all.json` — lista de tecnologias
- `GET https://endoflife.date/api/{produto}.json` — ciclos de versões de uma tecnologia

## Stack tecnológica

- **Angular 22.3.4** (componentes standalone, Signals, `computed`, `effect`, `input()`, `@if`/`@for`, `inject()`, rotas com lazy loading e `withComponentInputBinding()`)
- **Reactive Forms** na busca
- **TypeScript** em modo estrito e **SCSS**
- **HttpClient** (`provideHttpClient()`) com cache em memória e `forkJoin` para carregar vários produtos em paralelo
- **ESLint** (`angular-eslint`)
- **Vitest + jsdom** com HTTP mockado via `provideHttpClientTesting()`
- **GitHub Actions** com Node 22 (lint, testes e build)

## Estrutura de pastas

```
src/app/
├── components/cycle-timeline/   # Linha do tempo SVG dos ciclos
├── data/                        # Tecnologias em destaque e stack padrão
├── models/                      # Tipos do endoflife.date e status
├── pages/
│   ├── radar-page/              # Visão geral, stack, destaques e busca
│   ├── product-page/            # Ciclos de uma tecnologia
│   └── compare-page/            # Comparação lado a lado
├── services/                    # EolService e StackService (localStorage)
├── styles/                      # Estilos compartilhados
├── testing/                     # Fixtures usadas nos testes
└── utils/                       # Status, datas, prazos e busca
```

## Como executar

```bash
npm install
npm start        # http://localhost:4200
npm run lint     # ESLint
npm test         # Vitest (execução única)
npm run build    # build de produção em dist/
```

## Integração contínua

O workflow `.github/workflows/ci.yml` roda em pushes e pull requests para `main`: `npm ci`, `npm run lint`, `npm test` e `npm run build` com Node 22.
