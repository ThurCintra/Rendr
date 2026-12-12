import { describe, expect, it } from 'vitest';
import {
  aliquotaIOF,
  aliquotaIRRendaFixa,
  aliquotaPrevidenciaRegressiva,
  taxaBrutaEquivalente,
} from '../src/lib/impostos';

describe('IR regressivo da renda fixa', () => {
  it.each([
    [1, 0.225], [180, 0.225], [181, 0.2], [360, 0.2], [361, 0.175], [720, 0.175], [721, 0.15], [3650, 0.15],
  ])('%i dias → %f', (dias, esperado) => {
    expect(aliquotaIRRendaFixa(dias)).toBe(esperado);
  });
});

describe('IOF regressivo', () => {
  it('cobra 96% no primeiro dia', () => expect(aliquotaIOF(1)).toBeCloseTo(0.96));
  it('cobra 50% no 15º dia', () => expect(aliquotaIOF(15)).toBeCloseTo(0.5));
  it('cobra 3% no 29º dia', () => expect(aliquotaIOF(29)).toBeCloseTo(0.03));
  it('zera a partir de 30 dias', () => {
    expect(aliquotaIOF(30)).toBe(0);
    expect(aliquotaIOF(400)).toBe(0);
  });
});

describe('previdência — tabela regressiva', () => {
  it.each([
    [1, 0.35], [2, 0.35], [3, 0.3], [5, 0.25], [7, 0.2], [9, 0.15], [10, 0.15], [11, 0.1],
  ])('%i anos → %f', (anos, esperado) => expect(aliquotaPrevidenciaRegressiva(anos)).toBe(esperado));
});

describe('taxa bruta equivalente', () => {
  it('90% do CDI isento equivale a ~109% do CDI com IR de 17,5%', () => {
    expect(taxaBrutaEquivalente(0.9, 0.175)).toBeCloseTo(1.0909, 4);
  });
});
