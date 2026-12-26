import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { DEFAULT_STACK, FEATURED_PRODUCTS } from '../../data/products';
import { EOL_API } from '../../services/eol.service';
import { STACK_KEY, StackService } from '../../services/stack.service';
import { ALL_PRODUCTS, NODE_CYCLES, REACT_CYCLES } from '../../testing/eol-fixtures';
import { RadarPageComponent } from './radar-page';

describe('RadarPageComponent', () => {
  let fixture: ComponentFixture<RadarPageComponent>;
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [RadarPageComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();
    httpMock = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(RadarPageComponent);
  });

  afterEach(() => httpMock.verify());

  const el = () => fixture.nativeElement as HTMLElement;

  function flushFeatured(fail = false): void {
    for (const p of FEATURED_PRODUCTS) {
      const req = httpMock.expectOne(`${EOL_API}/${p.slug}.json`);
      if (fail) req.flush('x', { status: 500, statusText: 'Erro' });
      else req.flush(p.slug === 'react' ? REACT_CYCLES : NODE_CYCLES);
    }
  }

  function flushStack(): void {
    for (const slug of DEFAULT_STACK) {
      const pending = httpMock.match(`${EOL_API}/${slug}.json`);
      pending.forEach((r) => r.flush(NODE_CYCLES));
    }
  }

  function loadAll(): void {
    fixture.detectChanges();
    httpMock.expectOne(`${EOL_API}/all.json`).flush(ALL_PRODUCTS);
    flushFeatured();
    flushStack();
    fixture.detectChanges();
  }

  it('deve mostrar carregamento e depois os destaques', () => {
    fixture.detectChanges();
    expect(el().textContent).toContain('Carregando ciclos de vida');
    httpMock.expectOne(`${EOL_API}/all.json`).flush(ALL_PRODUCTS);
    flushFeatured();
    flushStack();
    fixture.detectChanges();
    expect(el().querySelectorAll('.card').length).toBe(FEATURED_PRODUCTS.length);
    expect(el().textContent).toContain('Node.js');
  });

  it('deve mostrar a stack monitorada padrão', () => {
    loadAll();
    expect(el().querySelectorAll('.stack-item').length).toBe(DEFAULT_STACK.length);
  });

  it('deve buscar tecnologias no catálogo', () => {
    loadAll();
    const input = el().querySelector<HTMLInputElement>('.search input')!;
    input.value = 'kube';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    const chips = Array.from(el().querySelectorAll('.chip')).map((c) => c.textContent?.trim());
    expect(chips).toEqual(['Kubernetes']);
  });

  it('deve mostrar estado vazio na busca sem resultados', () => {
    loadAll();
    const input = el().querySelector<HTMLInputElement>('.search input')!;
    input.value = 'zzzz';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(el().textContent).toContain('Nenhuma tecnologia encontrada');
  });

  it('deve filtrar destaques por status', () => {
    loadAll();
    const buttons = el().querySelectorAll<HTMLButtonElement>('.filters button');
    buttons[3].click();
    fixture.detectChanges();
    expect(el().querySelectorAll('.card').length).toBe(0);
    expect(el().textContent).toContain('Nenhuma tecnologia com esse status');
    buttons[1].click();
    fixture.detectChanges();
    expect(el().querySelectorAll('.card').length).toBe(FEATURED_PRODUCTS.length);
  });

  it('deve adicionar tecnologia à stack pela estrela do cartão', () => {
    loadAll();
    const stack = TestBed.inject(StackService);
    const cards = Array.from(el().querySelectorAll('.card'));
    const python = cards.find((c) => c.querySelector('h3')?.textContent?.includes('Python'))!;
    python.querySelector<HTMLButtonElement>('.chip-star')!.click();
    fixture.detectChanges();
    httpMock.expectNone(() => true);
    expect(stack.has('python')).toBe(true);
    expect(el().querySelectorAll('.stack-item').length).toBe(DEFAULT_STACK.length + 1);
  });

  it('deve remover tecnologia da stack', () => {
    loadAll();
    el().querySelector<HTMLButtonElement>('.stack-item .icon-btn')!.click();
    fixture.detectChanges();
    expect(el().querySelectorAll('.stack-item').length).toBe(DEFAULT_STACK.length - 1);
    expect(JSON.parse(localStorage.getItem(STACK_KEY) ?? '[]').length).toBe(DEFAULT_STACK.length - 1);
  });

  it('deve mostrar erro dos destaques e permitir tentar novamente', () => {
    fixture.detectChanges();
    httpMock.expectOne(`${EOL_API}/all.json`).flush(ALL_PRODUCTS);
    flushFeatured(true);
    flushStack();
    fixture.detectChanges();
    expect(el().querySelector('[role="alert"]')?.textContent).toContain('Não foi possível carregar');
    el().querySelector<HTMLButtonElement>('.state--error .primary')!.click();
    fixture.detectChanges();
    httpMock.expectOne(`${EOL_API}/all.json`).flush(ALL_PRODUCTS);
    flushFeatured();
    flushStack();
    fixture.detectChanges();
    expect(el().querySelectorAll('.card').length).toBe(FEATURED_PRODUCTS.length);
  });

  it('deve mostrar erro do catálogo na busca', () => {
    fixture.detectChanges();
    httpMock.expectOne(`${EOL_API}/all.json`).flush('x', { status: 500, statusText: 'Erro' });
    flushFeatured();
    flushStack();
    const input = el().querySelector<HTMLInputElement>('.search input')!;
    input.value = 'node';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(el().textContent).toContain('Não foi possível carregar o catálogo');
  });
});
