import { describe, expect, it } from 'vitest';
import {
  GRUPOS,
  PERGUNTAS,
  PONTUACAO_MAXIMA,
  RESERVA,
  SUGESTOES,
  TRAVAS,
  avaliarPerfil,
  classificarPerfil,
  lerPerfilSalvo,
  type Respostas,
} from '../src/lib/perfil';
import { FONTES } from '../src/data/fontes';
import { lerNumero } from '../src/lib/formatar';

/** Ids das páginas de investimento que existem no site. */
const PAGINAS = new Set(Object.keys(import.meta.glob('../src/content/investimentos/*.md')).map((c) => c.split('/').pop()!.replace('.md', '')));

const todas = (pontos: number): Respostas => Object.fromEntries(PERGUNTAS.map((p) => [p.id, pontos]));
const com = (base: number, mudancas: Respostas): Respostas => ({ ...todas(base), ...mudancas });

describe('perfil de investidor: pontuação', () => {
  it('pontuação mínima é conservador e máxima é arrojado', () => {
    expect(classificarPerfil(0)).toBe('conservador');
    expect(classificarPerfil(PONTUACAO_MAXIMA)).toBe('arrojado');
  });

  it('pontuação intermediária é moderado', () => {
    expect(classificarPerfil(Math.round(PONTUACAO_MAXIMA * 0.5))).toBe('moderado');
  });

  it('toda pergunta tem id único, grupo válido e opções', () => {
    const ids = new Set(PERGUNTAS.map((p) => p.id));
    expect(ids.size).toBe(PERGUNTAS.length);
    PERGUNTAS.forEach((p) => {
      expect(p.grupo in GRUPOS).toBe(true);
      expect(p.opcoes.length).toBeGreaterThan(1);
    });
  });

  it('cobre prazo, objetivo e tolerância a risco', () => {
    const grupos = new Set(PERGUNTAS.map((p) => p.grupo));
    for (const g of ['prazo', 'objetivo', 'tolerancia'] as const) expect(grupos.has(g)).toBe(true);
  });

  it('travas apontam para perguntas e opções que existem', () => {
    for (const t of TRAVAS) {
      const p = PERGUNTAS.find((q) => q.id === t.pergunta);
      expect(p, t.pergunta).toBeDefined();
      expect(p!.opcoes.some((o) => o.pontos === t.pontos)).toBe(true);
    }
  });
});

describe('perfil de investidor: travas de adequação', () => {
  it('todas as respostas máximas: arrojado sem limites', () => {
    expect(avaliarPerfil(todas(3))).toEqual({ perfil: 'arrojado', perfilPelosPontos: 'arrojado', pontos: PONTUACAO_MAXIMA, limites: [] });
  });

  it('prazo menor que 1 ano limita a conservador', () => {
    const r = avaliarPerfil(com(3, { prazo: 0 }));
    expect(r.perfilPelosPontos).toBe('arrojado');
    expect(r.perfil).toBe('conservador');
    expect(r.limites).toHaveLength(1);
  });

  it('sem reserva de emergência limita a conservador', () => {
    expect(avaliarPerfil(com(3, { reserva: 0 })).perfil).toBe('conservador');
  });

  it('vender tudo na queda limita a conservador', () => {
    expect(avaliarPerfil(com(3, { queda: 0 })).perfil).toBe('conservador');
  });

  it('prazo de 1 a 3 anos limita a moderado', () => {
    expect(avaliarPerfil(com(3, { prazo: 1 })).perfil).toBe('moderado');
  });

  it('sem conhecimento limita a moderado', () => {
    expect(avaliarPerfil(com(3, { conhecimento: 0 })).perfil).toBe('moderado');
  });

  it('trava que não baixa o perfil não aparece nos limites', () => {
    const r = avaliarPerfil(com(1, { prazo: 1 }));
    expect(r.perfilPelosPontos).toBe('conservador');
    expect(r.limites).toEqual([]);
  });

  it('várias travas: vale a mais restritiva e todas que baixaram aparecem', () => {
    const r = avaliarPerfil(com(3, { prazo: 1, reserva: 0 }));
    expect(r.perfil).toBe('conservador');
    expect(r.limites).toHaveLength(2);
  });

  it('resposta faltando gera erro', () => {
    const { prazo: _, ...incompletas } = todas(2);
    expect(() => avaliarPerfil(incompletas)).toThrow(/prazo/);
  });
});

describe('sugestão por tipo de investimento', () => {
  const idsExistem = (ids: string[]) => ids.forEach((id) => expect(PAGINAS.has(id), id).toBe(true));

  it.each(Object.entries(SUGESTOES))('faixas de %s são coerentes e comportam 100%%', (_, s) => {
    for (const b of s.blocos) {
      expect(b.faixa[0]).toBeGreaterThanOrEqual(0);
      expect(b.faixa[0]).toBeLessThanOrEqual(b.faixa[1]);
    }
    expect(s.blocos.reduce((t, b) => t + b.faixa[0], 0)).toBeLessThanOrEqual(100);
    expect(s.blocos.reduce((t, b) => t + b.faixa[1], 0)).toBeGreaterThanOrEqual(100);
  });

  it.each(Object.entries(SUGESTOES))('%s cita fontes que existem e só links para páginas do site', (_, s) => {
    expect(s.fontes.length).toBeGreaterThan(0);
    s.fontes.forEach((f) => expect(FONTES[f], f).toBeDefined());
    s.blocos.forEach((b) => idsExistem(b.investimentos));
  });

  it('reserva de emergência aponta para Tesouro Selic e CDB e cita fontes', () => {
    idsExistem(RESERVA.investimentos);
    RESERVA.fontes.forEach((f) => expect(FONTES[f], f).toBeDefined());
  });

  it('conservador tem a maior parte mínima em renda fixa com liquidez', () => {
    expect(SUGESTOES.conservador.blocos[0].faixa[0]).toBeGreaterThanOrEqual(50);
  });
});

describe('dados guardados no navegador', () => {
  it('lê respostas válidas e recalcula o perfil', () => {
    const salvo = lerPerfilSalvo(JSON.stringify({ respostas: todas(3), data: '2026-12-13' }));
    expect(salvo?.resultado.perfil).toBe('arrojado');
    expect(salvo?.data).toBe('2026-12-13');
  });

  it('descarta campos extras: guarda só as respostas conhecidas', () => {
    const salvo = lerPerfilSalvo(JSON.stringify({ respostas: { ...todas(2), nome: 'x' }, data: '2026-12-13', email: 'x' }));
    expect(Object.keys(salvo!.respostas).sort()).toEqual(PERGUNTAS.map((p) => p.id).sort());
    expect(salvo).not.toHaveProperty('email');
  });

  it.each([
    ['nada', null],
    ['JSON inválido', '{'],
    ['sem data', JSON.stringify({ respostas: todas(1) })],
    ['resposta fora das opções', JSON.stringify({ respostas: { ...todas(1), prazo: 9 }, data: '2026-12-13' })],
    ['pergunta faltando', JSON.stringify({ respostas: { prazo: 1 }, data: '2026-12-13' })],
  ])('ignora %s', (_, texto) => expect(lerPerfilSalvo(texto)).toBeNull());
});

describe('lerNumero', () => {
  it.each([
    ['1.234,56', 1234.56], ['1234.56', 1234.56], ['R$ 10.000', 10000], ['12,5%', 12.5], ['500', 500], ['1.000', 1000], ['1.234.567', 1234567], ['0.5', 0.5],
  ])('%s → %f', (texto, esperado) => expect(lerNumero(texto)).toBeCloseTo(esperado));
  it('texto vazio é NaN', () => expect(lerNumero('')).toBeNaN());
});
