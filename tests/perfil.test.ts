import { describe, expect, it } from 'vitest';
import { ALOCACAO_SUGERIDA, PERGUNTAS, PONTUACAO_MAXIMA, classificarPerfil } from '../src/lib/perfil';
import { lerNumero } from '../src/lib/formatar';

describe('perfil de investidor', () => {
  it('pontuação mínima é conservador e máxima é arrojado', () => {
    expect(classificarPerfil(0)).toBe('conservador');
    expect(classificarPerfil(PONTUACAO_MAXIMA)).toBe('arrojado');
  });

  it('pontuação intermediária é moderado', () => {
    expect(classificarPerfil(Math.round(PONTUACAO_MAXIMA * 0.5))).toBe('moderado');
  });

  it('toda pergunta tem ids únicos e opções', () => {
    const ids = new Set(PERGUNTAS.map((p) => p.id));
    expect(ids.size).toBe(PERGUNTAS.length);
    PERGUNTAS.forEach((p) => expect(p.opcoes.length).toBeGreaterThan(1));
  });

  it.each(Object.entries(ALOCACAO_SUGERIDA))('alocação %s soma 100%%', (_, alocacao) => {
    expect(alocacao.reduce((s, a) => s + a.percentual, 0)).toBe(100);
  });
});

describe('lerNumero', () => {
  it.each([
    ['1.234,56', 1234.56], ['1234.56', 1234.56], ['R$ 10.000', 10000], ['12,5%', 12.5], ['500', 500], ['1.000', 1000], ['1.234.567', 1234567], ['0.5', 0.5],
  ])('%s → %f', (texto, esperado) => expect(lerNumero(texto)).toBeCloseTo(esperado));
  it('texto vazio é NaN', () => expect(lerNumero('')).toBeNaN());
});
