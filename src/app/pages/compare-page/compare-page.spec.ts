import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { EOL_API } from '../../services/eol.service';
import { ALL_PRODUCTS, NODE_CYCLES, REACT_CYCLES } from '../../testing/eol-fixtures';
import { COMPARE_KEY, ComparePageComponent } from './compare-page';

describe('ComparePageComponent', () => {
  let fixture: ComponentFixture<ComparePageComponent>;
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [ComparePageComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();
    httpMock = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(ComparePageComponent);
  });

  afterEach(() => httpMock.verify());

  const el = () => fixture.nativeElement as HTMLElement;

  function flushSelected(slugs: string[], fail = false): void {
    for (const slug of slugs) {
      const req = httpMock.expectOne(`${EOL_API}/${slug}.json`);
      if (fail) req.flush('x', { status: 500, statusText: 'Erro' });
      else req.flush(slug === 'react' ? REACT_CYCLES : NODE_CYCLES);
    }
  }

  function loadDefault(): void {
    fixture.detectChanges();
    httpMock.expectOne(`${EOL_API}/all.json`).flush(ALL_PRODUCTS);
    flushSelected(['nodejs', 'angular', 'react']);
    fixture.detectChanges();
  }

  it('deve comparar as três tecnologias padrão', () => {
    fixture.detectChanges();
    expect(el().textContent).toContain('Carregando comparação');
    httpMock.expectOne(`${EOL_API}/all.json`).flush(ALL_PRODUCTS);
    flushSelected(['nodejs', 'angular', 'react']);
    fixture.detectChanges();
    expect(el().querySelectorAll('.cmp').length).toBe(3);
    expect(el().querySelectorAll('app-cycle-timeline').length).toBe(3);
  });

  it('deve adicionar tecnologia pela lista rápida e salvar seleção', () => {
    loadDefault();
    const btn = Array.from(el().querySelectorAll<HTMLButtonElement>('.quick__btn')).find((b) =>
      b.textContent?.includes('Python'),
    )!;
    btn.click();
    fixture.detectChanges();
    httpMock.expectOne(`${EOL_API}/python.json`).flush(NODE_CYCLES);
    fixture.detectChanges();
    expect(el().querySelectorAll('.cmp').length).toBe(4);
    expect(JSON.parse(localStorage.getItem(COMPARE_KEY) ?? '[]')).toContain('python');
  });

  it('deve limitar a comparação a quatro tecnologias', () => {
    loadDefault();
    Array.from(el().querySelectorAll<HTMLButtonElement>('.quick__btn'))
      .find((b) => b.textContent?.includes('Python'))!
      .click();
    fixture.detectChanges();
    httpMock.expectOne(`${EOL_API}/python.json`).flush(NODE_CYCLES);
    fixture.detectChanges();
    Array.from(el().querySelectorAll<HTMLButtonElement>('.quick__btn'))
      .find((b) => b.textContent?.includes('Vue'))!
      .click();
    fixture.detectChanges();
    httpMock.expectNone(`${EOL_API}/vue.json`);
    expect(el().textContent).toContain('até 4 tecnologias');
  });

  it('deve remover tecnologia da comparação', () => {
    loadDefault();
    el().querySelector<HTMLButtonElement>('.pill button')!.click();
    fixture.detectChanges();
    // Os ciclos já estão em cache, então nenhuma nova requisição é feita.
    httpMock.expectNone(() => true);
    fixture.detectChanges();
    expect(el().querySelectorAll('.cmp').length).toBe(2);
    expect(el().querySelectorAll('.pill').length).toBe(2);
  });

  it('deve sugerir tecnologias ao digitar', () => {
    loadDefault();
    const input = el().querySelector<HTMLInputElement>('.field input')!;
    input.value = 'kube';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(el().querySelector('.suggestions')?.textContent).toContain('Kubernetes');
  });

  it('deve mostrar estado vazio ao remover todas', () => {
    loadDefault();
    for (let i = 0; i < 3; i++) {
      el().querySelector<HTMLButtonElement>('.pill button')!.click();
      fixture.detectChanges();
    }
    expect(el().textContent).toContain('Adicione tecnologias para comparar');
  });

  it('deve mostrar erro e permitir tentar novamente', () => {
    fixture.detectChanges();
    httpMock.expectOne(`${EOL_API}/all.json`).flush(ALL_PRODUCTS);
    flushSelected(['nodejs', 'angular', 'react'], true);
    fixture.detectChanges();
    expect(el().querySelector('[role="alert"]')?.textContent).toContain('Não foi possível carregar');
    el().querySelector<HTMLButtonElement>('.state--error .primary')!.click();
    fixture.detectChanges();
    flushSelected(['nodejs', 'angular', 'react']);
    fixture.detectChanges();
    expect(el().querySelectorAll('.cmp').length).toBe(3);
  });
});
