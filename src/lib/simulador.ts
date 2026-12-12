import { aliquotaIOF, aliquotaIRRendaFixa } from './impostos';

/** Converte uma taxa anual (0.12 = 12% a.a.) em taxa mensal equivalente. */
export function taxaAnualParaMensal(taxaAnual: number): number {
  return Math.pow(1 + taxaAnual, 1 / 12) - 1;
}

/** Converte uma taxa mensal em taxa anual equivalente. */
export function taxaMensalParaAnual(taxaMensal: number): number {
  return Math.pow(1 + taxaMensal, 12) - 1;
}

export interface EntradaJurosCompostos {
  aporteInicial: number;
  aporteMensal: number;
  /** Taxa anual em decimal (0.1 = 10% a.a.). */
  taxaAnual: number;
  meses: number;
}

export interface PontoSerie {
  mes: number;
  investido: number;
  saldo: number;
  juros: number;
}

/** Evolução mês a mês de um investimento com aportes mensais no fim de cada mês. */
export function jurosCompostos(e: EntradaJurosCompostos): PontoSerie[] {
  const i = taxaAnualParaMensal(e.taxaAnual);
  const serie: PontoSerie[] = [{ mes: 0, investido: e.aporteInicial, saldo: e.aporteInicial, juros: 0 }];
  let saldo = e.aporteInicial;
  let investido = e.aporteInicial;
  for (let mes = 1; mes <= e.meses; mes++) {
    saldo = saldo * (1 + i) + e.aporteMensal;
    investido += e.aporteMensal;
    serie.push({ mes, investido, saldo, juros: saldo - investido });
  }
  return serie;
}

export interface EntradaRendaFixa {
  valor: number;
  /** Taxa anual bruta em decimal. */
  taxaAnual: number;
  diasCorridos: number;
  /** true para LCI, LCA, CRI, CRA, debêntures incentivadas e poupança. */
  isentoIR?: boolean;
}

export interface ResultadoRendaFixa {
  valorBruto: number;
  rendimentoBruto: number;
  iof: number;
  ir: number;
  aliquotaIR: number;
  valorLiquido: number;
  rendimentoLiquido: number;
  /** Rentabilidade líquida anualizada. */
  taxaLiquidaAnual: number;
}

/**
 * Simula um título de renda fixa. Aproximação didática: usa dias corridos / 365.
 * (O mercado usa dias úteis / 252 para títulos pós-fixados.)
 */
export function simularRendaFixa(e: EntradaRendaFixa): ResultadoRendaFixa {
  const fator = Math.pow(1 + e.taxaAnual, e.diasCorridos / 365);
  const valorBruto = e.valor * fator;
  const rendimentoBruto = valorBruto - e.valor;
  const iof = e.isentoIR ? 0 : rendimentoBruto * aliquotaIOF(e.diasCorridos);
  const aliquotaIR = e.isentoIR ? 0 : aliquotaIRRendaFixa(e.diasCorridos);
  const ir = (rendimentoBruto - iof) * aliquotaIR;
  const rendimentoLiquido = rendimentoBruto - iof - ir;
  const valorLiquido = e.valor + rendimentoLiquido;
  const taxaLiquidaAnual =
    e.diasCorridos > 0 ? Math.pow(valorLiquido / e.valor, 365 / e.diasCorridos) - 1 : 0;
  return { valorBruto, rendimentoBruto, iof, ir, aliquotaIR, valorLiquido, rendimentoLiquido, taxaLiquidaAnual };
}

/**
 * Rendimento anual aproximado da poupança (regra para depósitos a partir de 04/05/2012):
 * Selic > 8,5% a.a. → 0,5% a.m. + TR; caso contrário → 70% da Selic + TR.
 */
export function taxaPoupancaAnual(selicAnual: number, trAnual = 0): number {
  const base = selicAnual > 0.085 ? taxaMensalParaAnual(0.005) : selicAnual * 0.7;
  return (1 + base) * (1 + trAnual) - 1;
}

/** Desconta a inflação de uma taxa nominal (equação de Fisher). */
export function taxaReal(taxaNominal: number, inflacao: number): number {
  return (1 + taxaNominal) / (1 + inflacao) - 1;
}
