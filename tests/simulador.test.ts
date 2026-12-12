import { describe, expect, it } from 'vitest';
import {
  jurosCompostos,
  simularRendaFixa,
  taxaAnualParaMensal,
  taxaMensalParaAnual,
  taxaPoupancaAnual,
  taxaReal,
} from '../src/lib/simulador';

describe('conversão de taxas', () => {
  it('12 meses da taxa mensal equivalem à taxa anual', () => {
    expect(taxaMensalParaAnual(taxaAnualParaMensal(0.12))).toBeCloseTo(0.12, 10);
  });
});

describe('juros compostos', () => {
  it('sem aportes, cresce pela taxa anual em 12 meses', () => {
    const serie = jurosCompostos({ aporteInicial: 1000, aporteMensal: 0, taxaAnual: 0.1, meses: 12 });
    expect(serie).toHaveLength(13);
    expect(serie.at(-1)!.saldo).toBeCloseTo(1100, 6);
    expect(serie.at(-1)!.juros).toBeCloseTo(100, 6);
  });

  it('com taxa zero, o saldo é a soma dos aportes', () => {
    const fim = jurosCompostos({ aporteInicial: 100, aporteMensal: 50, taxaAnual: 0, meses: 10 }).at(-1)!;
    expect(fim.saldo).toBe(600);
    expect(fim.investido).toBe(600);
  });
});

describe('simulação de renda fixa', () => {
  it('desconta 17,5% de IR em 365 dias (faixa de 361 a 720)', () => {
    const r = simularRendaFixa({ valor: 10000, taxaAnual: 0.1, diasCorridos: 365 });
    expect(r.rendimentoBruto).toBeCloseTo(1000, 6);
    expect(r.ir).toBeCloseTo(175, 6);
    expect(r.iof).toBe(0);
    expect(r.valorLiquido).toBeCloseTo(10825, 6);
    expect(r.taxaLiquidaAnual).toBeCloseTo(0.0825, 6);
  });

  it('não cobra IR de investimentos isentos', () => {
    const r = simularRendaFixa({ valor: 10000, taxaAnual: 0.1, diasCorridos: 365, isentoIR: true });
    expect(r.ir).toBe(0);
    expect(r.valorLiquido).toBeCloseTo(11000, 6);
  });

  it('aplica IOF antes do IR em resgates com menos de 30 dias', () => {
    const r = simularRendaFixa({ valor: 10000, taxaAnual: 0.1, diasCorridos: 15 });
    expect(r.iof).toBeCloseTo(r.rendimentoBruto * 0.5, 8);
    expect(r.ir).toBeCloseTo((r.rendimentoBruto - r.iof) * 0.225, 8);
  });
});

describe('poupança', () => {
  it('com Selic acima de 8,5% rende 0,5% ao mês + TR', () => {
    expect(taxaPoupancaAnual(0.12, 0)).toBeCloseTo(Math.pow(1.005, 12) - 1, 10);
  });
  it('com Selic até 8,5% rende 70% da Selic + TR', () => {
    expect(taxaPoupancaAnual(0.08, 0)).toBeCloseTo(0.056, 10);
    expect(taxaPoupancaAnual(0.08, 0.01)).toBeCloseTo(1.056 * 1.01 - 1, 10);
  });
});

describe('taxa real', () => {
  it('desconta a inflação pela equação de Fisher', () => {
    expect(taxaReal(0.1, 0.05)).toBeCloseTo(1.1 / 1.05 - 1, 10);
  });
});
