import { TestBed } from '@angular/core/testing';
import { DEFAULT_STACK } from '../data/products';
import { STACK_KEY, StackService } from './stack.service';

describe('StackService', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.resetTestingModule();
  });

  it('usa a stack padrão quando nada foi salvo', () => {
    const s = TestBed.inject(StackService);
    expect(s.stack()).toEqual(DEFAULT_STACK);
  });

  it('adiciona e remove tecnologias persistindo', () => {
    const s = TestBed.inject(StackService);
    expect(s.toggle('python')).toBe(true);
    expect(s.has('python')).toBe(true);
    expect(s.toggle('python')).toBe(false);
    expect(JSON.parse(localStorage.getItem(STACK_KEY) ?? '[]')).not.toContain('python');
  });

  it('respeita stack vazia salva pelo usuário', () => {
    localStorage.setItem(STACK_KEY, '[]');
    expect(TestBed.inject(StackService).count()).toBe(0);
  });

  it('remove item específico', () => {
    const s = TestBed.inject(StackService);
    s.remove('nodejs');
    expect(s.has('nodejs')).toBe(false);
  });

  it('volta ao padrão com JSON inválido', () => {
    localStorage.setItem(STACK_KEY, 'xx');
    expect(TestBed.inject(StackService).stack()).toEqual(DEFAULT_STACK);
  });
});
