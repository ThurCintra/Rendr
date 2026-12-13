import { describe, expect, it } from 'vitest';
import {
  anosParaDobrar,
  aporteNecessario,
  coberturaFGC,
  fatorAcumulado,
  independenciaFinanceira,
  jurosEmbutidosMensal,
  mesesAteMeta,
  pixOuParcelado,
  reservaEmergencia,
  seriePoupanca,
  simularCarteira,
  tabelaEquivalenciaIsento,
} from '../src/lib/calculadoras';
import { jurosCompostos } from '../src/lib/simulador';

describe('equivalência LCI/LCA → CDB', () => {
  it('usa as quatro faixas da tabela regressiva', () => {
    const t = tabelaEquivalenciaIsento(0.9);
    expect(t.map((f) => f.aliquota)).toEqual([0.225, 0.2, 0.175, 0.15]);
    expect(t[0].cdbEquivalente).toBeCloseTo(0.9 / 0.775, 10);
    expect(t[3].cdbEquivalente).toBeCloseTo(0.9 / 0.85, 10);
  });
});

describe('reserva de emergência', () => {
  it('multiplica os gastos essenciais pelas faixas do guia', () => {
    const r = reservaEmergencia(3000, 'estavel', 5000);
    expect(r.alvoMinimo).toBe(9000);
    expect(r.alvoMaximo).toBe(18000);
    expect(r.faltaParaMinimo).toBe(4000);
    expect(r.mesesCobertos).toBeCloseTo(5000 / 3000, 10);
  });
  it('usa 6 a 12 meses para renda instável e não deixa "falta" negativa', () => {
    const r = reservaEmergencia(2000, 'instavel', 50000);
    expect([r.alvoMinimo, r.alvoMaximo]).toEqual([12000, 24000]);
    expect(r.faltaParaMaximo).toBe(0);
  });
});

describe('à vista ou parcelado', () => {
  it('sem juros no parcelamento, investir e parcelar sobra dinheiro', () => {
    const r = pixOuParcelado({ precoAVista: 1200, valorParcela: 100, parcelas: 12, primeiraParcelaHoje: false, taxaAnualInvestimento: 0.12 });
    expect(r.jurosEmbutidosMensal).toBe(0);
    expect(r.melhor).toBe('parcelado');
    expect(r.sobraLiquida).toBeGreaterThan(0);
    expect(r.ir).toBeCloseTo(r.rendimentoBruto * 0.2, 8); // 360 dias → 20%
  });
  it('desconto grande no Pix faz o à vista vencer', () => {
    const r = pixOuParcelado({ precoAVista: 1000, valorParcela: 100, parcelas: 12, primeiraParcelaHoje: false, taxaAnualInvestimento: 0.12 });
    expect(r.melhor).toBe('avista');
    expect(r.jurosEmbutidosMensal).toBeGreaterThan(0.02);
  });
  it('a TIR reproduz o preço à vista', () => {
    const i = jurosEmbutidosMensal(1000, 110, 10, true);
    let vp = 0;
    for (let k = 0; k < 10; k++) vp += 110 / Math.pow(1 + i, k);
    expect(vp).toBeCloseTo(1000, 4);
  });
});

describe('dobrar e meta', () => {
  it('a 10% a.a. o dinheiro dobra em cerca de 7,27 anos', () => {
    expect(anosParaDobrar(0.1)).toBeCloseTo(7.2725, 3);
    expect(anosParaDobrar(0)).toBe(Infinity);
  });
  it('mesesAteMeta é coerente com jurosCompostos', () => {
    const m = mesesAteMeta(1000, 500, 0.1, 100_000)!;
    const serie = jurosCompostos({ aporteInicial: 1000, aporteMensal: 500, taxaAnual: 0.1, meses: m });
    expect(serie.at(-1)!.saldo).toBeGreaterThanOrEqual(100_000);
    expect(serie.at(-2)!.saldo).toBeLessThan(100_000);
  });
  it('retorna null quando a meta é inalcançável em 100 anos', () => {
    expect(mesesAteMeta(0, 0, 0.1, 1000)).toBeNull();
  });
});

describe('aporte necessário', () => {
  it('ao aplicar o aporte calculado, chega exatamente à meta', () => {
    const pmt = aporteNecessario(100_000, 60, 0.1, 5000);
    const fim = jurosCompostos({ aporteInicial: 5000, aporteMensal: pmt, taxaAnual: 0.1, meses: 60 }).at(-1)!;
    expect(fim.saldo).toBeCloseTo(100_000, 4);
  });
  it('com taxa zero divide a falta pelos meses', () => {
    expect(aporteNecessario(12_000, 12, 0)).toBeCloseTo(1000, 10);
  });
  it('é zero se o valor inicial já basta', () => {
    expect(aporteNecessario(1000, 12, 0.1, 5000)).toBe(0);
  });
});

describe('independência financeira', () => {
  it('regra dos 4%: patrimônio = gasto anual ÷ 0,04', () => {
    const r = independenciaFinanceira({ gastoMensal: 5000, taxaRetirada: 0.04, patrimonioAtual: 0, aporteMensal: 3000, taxaRealAnual: 0.04 });
    expect(r.patrimonioAlvo).toBe(1_500_000);
    expect(r.meses).toBeGreaterThan(0);
  });
});

describe('cobertura do FGC', () => {
  it('soma aplicações do mesmo conglomerado e limita a R$ 250 mil', () => {
    const r = coberturaFGC([
      { instituicao: 'Banco A', conglomerado: 'C1', valor: 200_000 },
      { instituicao: 'Financeira A', conglomerado: 'C1', valor: 100_000 },
      { instituicao: 'Banco B', conglomerado: 'C2', valor: 50_000 },
    ]);
    const c1 = r.porConglomerado.find((g) => g.conglomerado === 'C1')!;
    expect(c1.total).toBe(300_000);
    expect(c1.coberto).toBe(250_000);
    expect(c1.descoberto).toBe(50_000);
    expect(c1.instituicoes).toEqual(['Banco A', 'Financeira A']);
    expect(r.totalCoberto).toBe(300_000);
    expect(r.totalDescoberto).toBe(50_000);
    expect(r.acimaDoTeto4Anos).toBe(false);
  });
  it('avisa quando o coberto passa do teto de R$ 1 milhão em 4 anos', () => {
    const r = coberturaFGC(['C1', 'C2', 'C3', 'C4', 'C5'].map((c) => ({ instituicao: c, conglomerado: c, valor: 250_000 })));
    expect(r.acimaDoTeto4Anos).toBe(true);
  });
});

describe('séries históricas', () => {
  it('fatorAcumulado compõe as taxas e devolve null se faltar dado', () => {
    expect(fatorAcumulado([0.1, 0.1, 0.1], 0, 1)).toBeCloseTo(1.21, 10);
    expect(fatorAcumulado([0.1, null], 0, 1)).toBeNull();
  });
  it('poupança usa a regra antiga para depósitos antes de mai/2012', () => {
    const meses = ['2012-04', '2012-05', '2012-06'];
    const antiga = [0.01, 0.01, 0.01];
    const nova = [null, null, 0.005];
    expect(seriePoupanca(meses, antiga, nova, 0)).toBe(antiga);
    expect(seriePoupanca(meses, antiga, nova, 2)).toEqual([0.01, 0.01, 0.005]);
  });
  it('simularCarteira divide pelos pesos e mede a maior queda', () => {
    const series = { a: [0.1, -0.5, 0.1], b: [0, 0, 0] };
    const r = simularCarteira(series, [{ ativo: 'a', peso: 1 }, { ativo: 'b', peso: 1 }], 1000, 0, 2);
    // a: 500 → 550 → 275 → 302,5 ; b: 500
    expect(r.final).toBeCloseTo(802.5, 8);
    expect(r.maiorQueda).toBeCloseTo(775 / 1050 - 1, 8);
    expect(r.evolucao).toHaveLength(4);
  });
});

import { formatarDuracao } from '../src/lib/formatar';
describe('formatarDuracao', () => {
  it('escreve anos e meses em português', () => {
    expect(formatarDuracao(1)).toBe('1 mês');
    expect(formatarDuracao(12)).toBe('1 ano');
    expect(formatarDuracao(38)).toBe('3 anos e 2 meses');
    expect(formatarDuracao(0)).toBe('já atingido');
    expect(formatarDuracao(null)).toBe('mais de 100 anos');
  });
});
