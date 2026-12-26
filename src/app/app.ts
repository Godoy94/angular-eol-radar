import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { StackService } from './services/stack.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <header class="site-header">
      <div class="site-header__inner">
        <a routerLink="/" class="brand">
          <span class="brand__logo" aria-hidden="true">📡</span>
          <span>
            <strong>EOL Radar</strong>
            <small>Ciclo de vida de tecnologias · endoflife.date</small>
          </span>
        </a>
        <nav class="site-nav" aria-label="Navegação principal">
          <a routerLink="/" routerLinkActive="is-active" [routerLinkActiveOptions]="{ exact: true }"
            >Radar</a
          >
          <a routerLink="/comparar" routerLinkActive="is-active">Comparar</a>
          <a routerLink="/" fragment="stack" class="stack-link"
            >★ Stack <span class="badge">{{ stack.count() }}</span></a
          >
        </nav>
      </div>
    </header>
    <router-outlet />
    <footer class="site-footer">
      <p>
        Dados públicos do
        <a href="https://endoflife.date/" target="_blank" rel="noopener">endoflife.date</a> (licença
        MIT). Projeto de portfólio sem vínculo oficial.
      </p>
    </footer>
  `,
  styles: `
    .site-header {
      border-bottom: 1px solid var(--border);
      background: rgba(11, 16, 32, 0.8);
      backdrop-filter: blur(8px);
      position: sticky;
      top: 0;
      z-index: 10;
    }
    .site-header__inner {
      max-width: 1200px;
      margin: 0 auto;
      padding: 14px 20px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      flex-wrap: wrap;
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 12px;
      color: var(--text);
      text-decoration: none;
    }
    .brand strong {
      display: block;
      font-size: 1.3rem;
      line-height: 1.1;
    }
    .brand small {
      color: var(--muted);
      font-size: 0.8rem;
    }
    .brand__logo {
      font-size: 1.9rem;
    }
    .site-nav {
      display: flex;
      gap: 8px;
    }
    .site-nav a {
      color: var(--muted);
      font-weight: 600;
      text-decoration: none;
      border: 1px solid var(--border);
      padding: 6px 14px;
      border-radius: 999px;
      font-size: 0.9rem;
    }
    .site-nav a.is-active {
      background: var(--accent-soft);
      color: var(--accent);
      border-color: var(--accent-dark);
    }
    .badge {
      display: inline-block;
      min-width: 1.4em;
      padding: 0 5px;
      border-radius: 999px;
      background: var(--accent);
      color: #04121a;
      font-size: 0.78rem;
      text-align: center;
    }
    .site-footer {
      text-align: center;
      color: var(--muted);
      font-size: 0.85rem;
      padding: 20px;
      border-top: 1px solid var(--border);
      margin-top: 30px;
    }
  `,
})
export class App {
  readonly stack = inject(StackService);
}
