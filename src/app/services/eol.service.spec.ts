import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ALL_PRODUCTS, NODE_CYCLES, REACT_CYCLES } from '../testing/eol-fixtures';
import { EOL_API, EolService } from './eol.service';

describe('EolService', () => {
  let service: EolService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(EolService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('lista todos os produtos e usa cache', () => {
    let result: string[] = [];
    service.listProducts().subscribe((l) => (result = l));
    httpMock.expectOne(`${EOL_API}/all.json`).flush(ALL_PRODUCTS);
    service.listProducts().subscribe();
    httpMock.expectNone(`${EOL_API}/all.json`);
    expect(result).toEqual(ALL_PRODUCTS);
  });

  it('busca ciclos de um produto e mapeia', () => {
    let count = 0;
    let first = '';
    service.getCycles('nodejs').subscribe((c) => {
      count = c.length;
      first = c[0].cycle;
    });
    httpMock.expectOne(`${EOL_API}/nodejs.json`).flush(NODE_CYCLES);
    expect(count).toBe(5);
    expect(first).toBe('26');
  });

  it('reaproveita cache de produto', () => {
    service.getCycles('react').subscribe();
    httpMock.expectOne(`${EOL_API}/react.json`).flush(REACT_CYCLES);
    let count = 0;
    service.getCycles('react').subscribe((c) => (count = c.length));
    httpMock.expectNone(`${EOL_API}/react.json`);
    expect(count).toBe(3);
  });

  it('getSummaries carrega em paralelo e marca falhas individuais', () => {
    let errors: boolean[] = [];
    service.getSummaries(['nodejs', 'react', 'inexistente']).subscribe((l) => (errors = l.map((s) => s.error)));
    httpMock.expectOne(`${EOL_API}/nodejs.json`).flush(NODE_CYCLES);
    httpMock.expectOne(`${EOL_API}/react.json`).flush(REACT_CYCLES);
    httpMock.expectOne(`${EOL_API}/inexistente.json`).flush('nope', { status: 404, statusText: 'Not Found' });
    expect(errors).toEqual([false, false, true]);
  });

  it('getSummaries com lista vazia não faz requisições', () => {
    let len = -1;
    service.getSummaries([]).subscribe((l) => (len = l.length));
    httpMock.expectNone(() => true);
    expect(len).toBe(0);
  });
});
