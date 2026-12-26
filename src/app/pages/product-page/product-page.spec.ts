import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { EOL_API } from '../../services/eol.service';
import { StackService } from '../../services/stack.service';
import { NODE_CYCLES } from '../../testing/eol-fixtures';
import { ProductPageComponent } from './product-page';

describe('ProductPageComponent', () => {
  let fixture: ComponentFixture<ProductPageComponent>;
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [ProductPageComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();
    httpMock = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(ProductPageComponent);
    fixture.componentRef.setInput('slug', 'nodejs');
  });

  afterEach(() => httpMock.verify());

  const el = () => fixture.nativeElement as HTMLElement;

  function load(): void {
    fixture.detectChanges();
    httpMock.expectOne(`${EOL_API}/nodejs.json`).flush(NODE_CYCLES);
    fixture.detectChanges();
  }

  it('deve mostrar carregamento e depois os ciclos', () => {
    fixture.detectChanges();
    expect(el().textContent).toContain('Carregando ciclos');
    httpMock.expectOne(`${EOL_API}/nodejs.json`).flush(NODE_CYCLES);
    fixture.detectChanges();
    expect(el().querySelector('h1')?.textContent).toContain('Node.js');
    expect(el().querySelectorAll('tbody tr').length).toBe(5);
    expect(el().textContent).toContain('26.15.1');
  });

  it('deve desenhar a linha do tempo com um grupo por ciclo', () => {
    load();
    expect(el().querySelectorAll('app-cycle-timeline svg g').length).toBe(5);
  });

  it('deve filtrar apenas ciclos com suporte', () => {
    load();
    const checkbox = el().querySelector<HTMLInputElement>('.toggle input')!;
    checkbox.click();
    fixture.detectChanges();
    expect(el().querySelectorAll('tbody tr').length).toBe(3);
  });

  it('deve alternar monitoramento na stack', () => {
    load();
    const stack = TestBed.inject(StackService);
    const before = stack.has('nodejs');
    el().querySelector<HTMLButtonElement>('.hero__actions .ghost')!.click();
    fixture.detectChanges();
    expect(stack.has('nodejs')).toBe(!before);
  });

  it('deve mostrar não encontrado em 404', () => {
    fixture.componentRef.setInput('slug', 'naoexiste');
    fixture.detectChanges();
    httpMock.expectOne(`${EOL_API}/naoexiste.json`).flush('x', { status: 404, statusText: 'Not Found' });
    fixture.detectChanges();
    expect(el().textContent).toContain('não encontrada');
  });

  it('deve mostrar erro e permitir tentar novamente', () => {
    fixture.detectChanges();
    httpMock.expectOne(`${EOL_API}/nodejs.json`).flush('x', { status: 500, statusText: 'Erro' });
    fixture.detectChanges();
    expect(el().querySelector('[role="alert"]')?.textContent).toContain('Não foi possível carregar');
    el().querySelector<HTMLButtonElement>('.state--error .primary')!.click();
    fixture.detectChanges();
    httpMock.expectOne(`${EOL_API}/nodejs.json`).flush(NODE_CYCLES);
    fixture.detectChanges();
    expect(el().querySelectorAll('tbody tr').length).toBe(5);
  });
});
