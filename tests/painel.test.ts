import { describe, expect, it } from 'vitest';
import { compararOpcoes, mesesAteVencimento, mostrarRendaVariavel, periodos, retornoNiveis, retornoTaxas, type Caracteristicas, type IdOpcao, type Mercado } from '../src/lib/painel';

describe('períodos do painel', () => {
  it('mês, ano e 12 meses a partir do último mês completo', () => {
    expect(periodos('2026-11')).toEqual({
      mes: { base: '2026-10', fim: '2026-11' },
      ano: { base: '2025-12', fim: '2026-11' },
      doze: { base: '2025-11', fim: '2026-11' },
    });
    expect(periodos('2026-01').mes.base).toBe('2025-12');
  });

  it('retornoNiveis compara fechamentos', () => {
    expect(retornoNiveis({ a: 100, b: 110 }, 'a', 'b')).toBeCloseTo(0.1, 10);
    expect(retornoNiveis({ a: null, b: 110 }, 'a', 'b')).toBeNull();
  });

  it('retornoTaxas acumula só os meses depois da base', () => {
    const meses = ['2026-09', '2026-10', '2026-11'];
    expect(retornoTaxas(meses, [0.5, 0.01, 0.01], '2026-09', '2026-11')).toBeCloseTo(0.0201, 10);
    expect(retornoTaxas(meses, [0.5, 0.01, null], '2026-09', '2026-11')).toBeNull();
    expect(retornoTaxas(meses, [0.5, 0.01, 0.01], '2026-11', '2026-09')).toBeNull();
  });
});

describe('onde colocar R$ X', () => {
  const mercado: Mercado = {
    selic: 0.12, selicMeta: 0.12, cdi: 0.12, ipca: 0.05, tr: 0.01,
    dataReferencia: '2026-12-11',
    tesouroSelic: { taxaCompra: 0.0005 },
    tesouroPrefixado: { taxaCompra: 0.13, vencimento: '01/01/2029' },
    tesouroIpca: { taxaCompra: 0.07, vencimento: '15/05/2035' },
  };
  const baixo: Caracteristicas = { risco: 'baixo', fgc: true };
  const carac = Object.fromEntries((['poupanca', 'tesouro-selic', 'cdb', 'lci-lca', 'tesouro-prefixado', 'tesouro-ipca'] as IdOpcao[]).map((id) => [id, baixo])) as Record<IdOpcao, Caracteristicas>;
  const base = { valor: 10_000, perfil: 'moderado' as const, cdbPercentual: 100, lciPercentual: 90 };

  it('conta os meses até o vencimento', () => {
    expect(mesesAteVencimento('2026-12-11', '01/01/2029')).toBe(24);
    expect(mesesAteVencimento('2026-12-11', '15/05/2035')).toBe(101);
  });

  it('com necessidade de resgate antes, só sobram opções de liquidez diária', () => {
    const r = compararOpcoes({ ...base, meses: 24, precisaAntes: true }, mercado, carac);
    expect(r.opcoes.map((o) => o.id).sort()).toEqual(['cdb', 'poupanca', 'tesouro-selic']);
    expect(r.excluidas.map((x) => x.id).sort()).toEqual(['lci-lca', 'tesouro-ipca', 'tesouro-prefixado']);
  });

  it('prazo curto tira LCI/LCA; prazo longo inclui os títulos que vencem antes', () => {
    expect(compararOpcoes({ ...base, meses: 3, precisaAntes: false }, mercado, carac).opcoes.map((o) => o.id)).not.toContain('lci-lca');
    const longo = compararOpcoes({ ...base, meses: 120, precisaAntes: false }, mercado, carac).opcoes.map((o) => o.id);
    expect(longo).toContain('tesouro-prefixado');
    expect(longo).toContain('tesouro-ipca');
  });

  it('ordena pelo valor líquido e desconta IR e custódia', () => {
    const r = compararOpcoes({ ...base, valor: 50_000, meses: 24, precisaAntes: false }, mercado, carac);
    const valores = r.opcoes.map((o) => o.valorLiquido);
    expect([...valores].sort((a, b) => b - a)).toEqual(valores);
    const selic = r.opcoes.find((o) => o.id === 'tesouro-selic')!;
    expect(selic.custodia).toBeCloseTo(40_000 * 0.002 * (Math.round(24 * 30.4375) / 365), 6);
    const cdb = r.opcoes.find((o) => o.id === 'cdb')!;
    expect(cdb.impostos).toBeGreaterThan(0);
    expect(r.opcoes.find((o) => o.id === 'poupanca')!.impostos).toBe(0);
  });

  it('respeita o risco aceito pelo perfil', () => {
    const comRisco = { ...carac, cdb: { risco: 'medio' as const, fgc: true } };
    const r = compararOpcoes({ ...base, perfil: 'conservador', meses: 12, precisaAntes: false }, mercado, comRisco);
    expect(r.opcoes.map((o) => o.id)).not.toContain('cdb');
  });

  it('renda variável só aparece como menção em prazo longo e perfil não conservador', () => {
    expect(mostrarRendaVariavel({ meses: 60, precisaAntes: false, perfil: 'moderado' })).toBe(true);
    expect(mostrarRendaVariavel({ meses: 60, precisaAntes: false, perfil: 'conservador' })).toBe(false);
    expect(mostrarRendaVariavel({ meses: 24, precisaAntes: false, perfil: 'arrojado' })).toBe(false);
  });
});
