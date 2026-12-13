/**
 * Regras de cálculo das ferramentas do site. Funções puras, testadas em tests/calculadoras.test.ts.
 * Convenções: taxas em decimal (0.1 = 10%), meses com juros compostos e aportes no fim de cada mês.
 */
import { FAIXAS_IR_RENDA_FIXA, aliquotaIRRendaFixa, taxaBrutaEquivalente } from './impostos';
import { taxaAnualParaMensal } from './simulador';

/* ---------- 2. IR regressivo e equivalência LCI/LCA → CDB ---------- */

/** Para cada faixa da tabela regressiva: quanto um CDB precisa pagar (% do CDI) para empatar com a LCI/LCA. */
export function tabelaEquivalenciaIsento(percentualIsento: number) {
  return FAIXAS_IR_RENDA_FIXA.map((f) => ({
    prazo: f.prazo,
    aliquota: f.aliquota,
    cdbEquivalente: taxaBrutaEquivalente(percentualIsento, f.aliquota),
  }));
}

/* ---------- 4. Reserva de emergência ---------- */

/** Faixas do guia de reserva de emergência (src/content/guias/reserva-de-emergencia.md). */
export const SITUACOES_RESERVA = {
  estavel: { nome: 'CLT com emprego estável', minimo: 3, maximo: 6 },
  instavel: { nome: 'Autônomo, servidor sem estabilidade ou renda variável', minimo: 6, maximo: 12 },
} as const;
export type SituacaoReserva = keyof typeof SITUACOES_RESERVA;

export function reservaEmergencia(gastosEssenciaisMensais: number, situacao: SituacaoReserva, jaGuardado = 0) {
  const { minimo, maximo } = SITUACOES_RESERVA[situacao];
  const alvoMinimo = gastosEssenciaisMensais * minimo;
  const alvoMaximo = gastosEssenciaisMensais * maximo;
  return {
    mesesMinimo: minimo,
    mesesMaximo: maximo,
    alvoMinimo,
    alvoMaximo,
    faltaParaMinimo: Math.max(0, alvoMinimo - jaGuardado),
    faltaParaMaximo: Math.max(0, alvoMaximo - jaGuardado),
    mesesCobertos: gastosEssenciaisMensais > 0 ? jaGuardado / gastosEssenciaisMensais : 0,
  };
}

/* ---------- 5. À vista no Pix ou parcelado? ---------- */

export interface EntradaPixOuParcelado {
  precoAVista: number;
  valorParcela: number;
  parcelas: number;
  /** true se a 1ª parcela é paga no ato da compra. */
  primeiraParcelaHoje: boolean;
  /** Rentabilidade bruta anual de onde o dinheiro ficaria (ex.: 100% do CDI). */
  taxaAnualInvestimento: number;
  /** true para investimentos isentos (LCI/LCA, poupança). */
  isentoIR?: boolean;
}

/** Taxa de juros mensal embutida no parcelamento (TIR), por bisseção. 0 se não há juros. */
export function jurosEmbutidosMensal(precoAVista: number, valorParcela: number, parcelas: number, primeiraParcelaHoje: boolean) {
  const vp = (i: number) => {
    let soma = 0;
    for (let k = 0; k < parcelas; k++) {
      const t = primeiraParcelaHoje ? k : k + 1;
      soma += valorParcela / Math.pow(1 + i, t);
    }
    return soma;
  };
  if (vp(0) <= precoAVista) return 0;
  let baixo = 0;
  let alto = 1;
  for (let n = 0; n < 200; n++) {
    const meio = (baixo + alto) / 2;
    if (vp(meio) > precoAVista) baixo = meio;
    else alto = meio;
  }
  return (baixo + alto) / 2;
}

/**
 * Compara pagar à vista com parcelar deixando o dinheiro investido e sacando as parcelas.
 * Simplificação: o IR é aplicado sobre o rendimento pela alíquota do prazo total (o real depende de cada saque).
 */
export function pixOuParcelado(e: EntradaPixOuParcelado) {
  const totalParcelado = e.valorParcela * e.parcelas;
  const mesesTotais = e.primeiraParcelaHoje ? e.parcelas - 1 : e.parcelas;
  const aliquota = e.isentoIR ? 0 : aliquotaIRRendaFixa(Math.max(1, mesesTotais * 30));
  const i = taxaAnualParaMensal(e.taxaAnualInvestimento);
  let saldo = e.precoAVista;
  let rendimento = 0;
  let mesAnterior = 0;
  for (let k = 0; k < e.parcelas; k++) {
    const mes = e.primeiraParcelaHoje ? k : k + 1;
    // o saldo rende até a data de cada parcela; o rendimento só é tributado quando positivo
    const juros = saldo > 0 ? saldo * (Math.pow(1 + i, mes - mesAnterior) - 1) : 0;
    rendimento += juros;
    saldo += juros - e.valorParcela;
    mesAnterior = mes;
  }
  const ir = Math.max(0, rendimento) * aliquota;
  const sobraLiquida = saldo - ir;
  const jurosMensal = jurosEmbutidosMensal(e.precoAVista, e.valorParcela, e.parcelas, e.primeiraParcelaHoje);
  return {
    totalParcelado,
    diferencaNominal: totalParcelado - e.precoAVista,
    jurosEmbutidosMensal: jurosMensal,
    jurosEmbutidosAnual: Math.pow(1 + jurosMensal, 12) - 1,
    rendimentoBruto: rendimento,
    ir,
    /** Positivo: parcelar e investir deixou dinheiro sobrando. Negativo: à vista era melhor. */
    sobraLiquida,
    melhor: sobraLiquida > 0.005 ? ('parcelado' as const) : sobraLiquida < -0.005 ? ('avista' as const) : ('empate' as const),
  };
}

/* ---------- 6. Tempo para dobrar e primeiro milhão ---------- */

/** Anos para dobrar um valor a uma taxa anual composta. */
export function anosParaDobrar(taxaAnual: number): number {
  if (taxaAnual <= 0) return Infinity;
  return Math.log(2) / Math.log(1 + taxaAnual);
}

/** Meses até o saldo atingir a meta, com aportes no fim de cada mês. null se não atingir em 100 anos. */
export function mesesAteMeta(valorInicial: number, aporteMensal: number, taxaAnual: number, meta: number): number | null {
  if (valorInicial >= meta) return 0;
  const i = taxaAnualParaMensal(taxaAnual);
  let saldo = valorInicial;
  for (let mes = 1; mes <= 1200; mes++) {
    saldo = saldo * (1 + i) + aporteMensal;
    if (saldo >= meta) return mes;
  }
  return null;
}

/* ---------- 9. Simulador por objetivo ---------- */

/** Aporte mensal necessário para chegar à meta em `meses`, com aportes no fim de cada mês. */
export function aporteNecessario(meta: number, meses: number, taxaAnual: number, valorInicial = 0): number {
  if (meses <= 0) return Math.max(0, meta - valorInicial);
  const i = taxaAnualParaMensal(taxaAnual);
  const fator = Math.pow(1 + i, meses);
  const falta = meta - valorInicial * fator;
  if (falta <= 0) return 0;
  return i === 0 ? falta / meses : (falta * i) / (fator - 1);
}

/* ---------- 12. Independência financeira (regra dos 4%) ---------- */

export function independenciaFinanceira(e: {
  gastoMensal: number;
  /** Taxa de retirada anual. A "regra dos 4%" vem de estudos com dados dos EUA. */
  taxaRetirada: number;
  patrimonioAtual: number;
  aporteMensal: number;
  /** Rentabilidade real anual (acima da inflação). */
  taxaRealAnual: number;
}) {
  const patrimonioAlvo = (e.gastoMensal * 12) / e.taxaRetirada;
  const meses = mesesAteMeta(e.patrimonioAtual, e.aporteMensal, e.taxaRealAnual, patrimonioAlvo);
  return { patrimonioAlvo, meses, anos: meses === null ? null : meses / 12 };
}

/* ---------- 10. Cobertura do FGC por conglomerado ---------- */

export const LIMITE_FGC = 250_000;
export const TETO_FGC_4_ANOS = 1_000_000;

export interface Aplicacao {
  instituicao: string;
  /** Código do conglomerado prudencial (ou da própria instituição, se isolada). */
  conglomerado: string;
  valor: number;
}

export function coberturaFGC(aplicacoes: Aplicacao[]) {
  const grupos = new Map<string, { conglomerado: string; instituicoes: string[]; total: number }>();
  for (const a of aplicacoes) {
    const g = grupos.get(a.conglomerado) ?? { conglomerado: a.conglomerado, instituicoes: [], total: 0 };
    if (!g.instituicoes.includes(a.instituicao)) g.instituicoes.push(a.instituicao);
    g.total += a.valor;
    grupos.set(a.conglomerado, g);
  }
  const porConglomerado = [...grupos.values()].map((g) => ({
    ...g,
    coberto: Math.min(g.total, LIMITE_FGC),
    descoberto: Math.max(0, g.total - LIMITE_FGC),
  }));
  const totalCoberto = porConglomerado.reduce((s, g) => s + g.coberto, 0);
  return {
    porConglomerado,
    total: porConglomerado.reduce((s, g) => s + g.total, 0),
    totalCoberto,
    totalDescoberto: porConglomerado.reduce((s, g) => s + g.descoberto, 0),
    /** O teto de R$ 1 milhão limita os pagamentos a uma pessoa em 4 anos, se mais de uma instituição quebrar. */
    acimaDoTeto4Anos: totalCoberto > TETO_FGC_4_ANOS,
  };
}

/* ---------- 11 e 16. Séries históricas ---------- */

/** Fator acumulado de uma série de taxas mensais entre os índices [inicio, fim] (inclusive). null se faltar dado. */
export function fatorAcumulado(taxas: (number | null)[], inicio: number, fim: number): number | null {
  let f = 1;
  for (let k = inicio; k <= fim; k++) {
    const t = taxas[k];
    if (t === null || t === undefined) return null;
    f *= 1 + t;
  }
  return f;
}

/** Série da poupança aplicável a um depósito feito no mês `inicio`: regra antiga antes de mai/2012. */
export function seriePoupanca(meses: string[], antiga: (number | null)[], nova: (number | null)[], inicio: number) {
  const corte = meses.indexOf('2012-05');
  return inicio < corte ? antiga : nova.map((v, k) => v ?? antiga[k]);
}

export interface PesoCarteira {
  ativo: string;
  peso: number;
}

/** Evolução mês a mês de uma carteira comprada no início e mantida (sem rebalancear, sem custos nem impostos). */
export function simularCarteira(
  series: Record<string, (number | null)[]>,
  pesos: PesoCarteira[],
  valor: number,
  inicio: number,
  fim: number,
) {
  const somaPesos = pesos.reduce((s, p) => s + p.peso, 0);
  if (somaPesos <= 0) throw new Error('A carteira precisa ter pelo menos um ativo com peso positivo.');
  const saldos = pesos.map((p) => ({ ativo: p.ativo, saldo: (valor * p.peso) / somaPesos }));
  const evolucao = [{ mes: inicio - 1, total: valor }];
  for (let k = inicio; k <= fim; k++) {
    for (const s of saldos) {
      const t = series[s.ativo]?.[k];
      if (t === null || t === undefined) throw new Error(`Sem dado de ${s.ativo} no mês ${k}.`);
      s.saldo *= 1 + t;
    }
    evolucao.push({ mes: k, total: saldos.reduce((a, s) => a + s.saldo, 0) });
  }
  const totais = evolucao.map((e) => e.total);
  let pico = totais[0];
  let maiorQueda = 0;
  for (const v of totais) {
    pico = Math.max(pico, v);
    maiorQueda = Math.min(maiorQueda, v / pico - 1);
  }
  return { evolucao, porAtivo: saldos, final: totais.at(-1)!, maiorQueda };
}
