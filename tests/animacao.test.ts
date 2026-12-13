import { describe, expect, it } from 'vitest';
import { contagem, limitar, progressoNaTela, progressoPalavra, quantidadeParticulas, repulsao, suavizar } from '../src/lib/animacao';

describe('animações', () => {
  it('limitar prende o valor no intervalo', () => {
    expect(limitar(-1)).toBe(0);
    expect(limitar(2)).toBe(1);
    expect(limitar(0.3)).toBe(0.3);
  });

  it('progressoNaTela vai de 0 (entrando por baixo) a 1 (saindo por cima)', () => {
    expect(progressoNaTela(800, 200, 800)).toBe(0);
    expect(progressoNaTela(-200, 200, 800)).toBe(1);
    expect(progressoNaTela(300, 200, 800)).toBeCloseTo(0.5, 10);
  });

  it('as palavras acendem em sequência', () => {
    expect(progressoPalavra(0, 0, 4)).toBe(0);
    expect(progressoPalavra(0.25, 0, 4)).toBe(1);
    expect(progressoPalavra(0.25, 1, 4)).toBe(0);
    expect(progressoPalavra(0.375, 1, 4)).toBeCloseTo(0.5, 10);
    expect(progressoPalavra(1, 3, 4)).toBe(1);
  });

  it('suavizar e contagem começam em 0 e terminam no alvo', () => {
    expect(suavizar(0)).toBe(0);
    expect(suavizar(1)).toBe(1);
    expect(suavizar(0.5)).toBeGreaterThan(0.5);
    expect(contagem(13.75, 1)).toBeCloseTo(13.75, 10);
  });

  it('quantidade de partículas cresce com a área e respeita o teto', () => {
    expect(quantidadeParticulas(375, 600)).toBe(25);
    expect(quantidadeParticulas(3000, 2000)).toBe(140);
    expect(quantidadeParticulas(0, 0)).toBe(0);
  });

  it('repulsão aponta para longe do cursor e some fora do raio', () => {
    const r = repulsao(110, 100, 100, 100, 50, 2);
    expect(r.x).toBeCloseTo(1.6, 10);
    expect(r.y).toBe(0);
    expect(repulsao(200, 100, 100, 100, 50)).toEqual({ x: 0, y: 0 });
    expect(repulsao(100, 100, 100, 100, 50)).toEqual({ x: 0, y: 0 });
  });
});
