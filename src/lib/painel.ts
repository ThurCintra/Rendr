/**
 * Regras do painel: rendimentos passados por período e a comparação educativa "Onde colocar R$ X".
 * Testadas em tests/painel.test.ts.
 */
import { simularRendaFixa, taxaPoupancaAnual } from './simulador';
import type { Perfil, Risco } from './taxonomia';

/* ---------- Parte 1: quanto rendeu ---------- */

const chave = (a: number, m: number) => `${a}-${String(m).padStart(2, '0')}`;
function mesAnterior(k: string, n = 1) {
  let [a, m] = k.split('-').map(Number);
  m -= n;
  while (m <= 0) {
    m += 12;
    a--;
  }
  return chave(a, m);
}

/** Para cada período, o mês-base (fechamento anterior) e os meses incluídos. */
export function periodos(ultimoMes: string) {
  const [ano] = ultimoMes.split('-').map(Number);
  return {
    mes: { base: mesAnterior(ultimoMes), fim: ultimoMes },
    ano: { base: chave(ano - 1, 12), fim: ultimoMes },
    doze: { base: mesAnterior(ultimoMes, 12), fim: ultimoMes },
  };
}
export type Periodo = keyof ReturnType<typeof periodos>;

/** Variação entre dois fechamentos (índices, cotações, preços). null se faltar dado. */
export function retornoNiveis(niveis: Record<string, number | null>, base: string, fim: string): number | null {
  const a = niveis[base];
  const b = niveis[fim];
  if (a == null || b == null || a === 0) return null;
  return b / a - 1;
}

/** Acumula taxas mensais dos meses depois de `base` até `fim` (inclusive). */
export function retornoTaxas(meses: string[], taxas: (number | null)[], base: string, fim: string): number | null {
  const i = meses.indexOf(base);
  const j = meses.indexOf(fim);
  if (i < 0 || j < 0 || j <= i) return null;
  let f = 1;
  for (let k = i + 1; k <= j; k++) {
    const t = taxas[k];
    if (t == null) return null;
    f *= 1 + t;
  }
  return f - 1;
}

/* ---------- Parte 2: onde colocar R$ X ---------- */

export interface EntradaComparacao {
  valor: number;
  meses: number;
  precisaAntes: boolean;
  perfil: Perfil;
  /** % do CDI de referência para CDB de liquidez diária e LCI/LCA (variam por instituição). */
  cdbPercentual: number;
  lciPercentual: number;
}

export interface Mercado {
  selic: number;
  selicMeta: number;
  cdi: number;
  ipca: number;
  tr: number;
  /** Data das taxas do Tesouro (AAAA-MM-DD). */
  dataReferencia: string;
  tesouroSelic: { taxaCompra: number };
  tesouroPrefixado: { taxaCompra: number; vencimento: string };
  tesouroIpca: { taxaCompra: number; vencimento: string };
}

export interface Caracteristicas {
  risco: Risco;
  fgc: boolean;
}

export type IdOpcao = 'poupanca' | 'tesouro-selic' | 'cdb' | 'lci-lca' | 'tesouro-prefixado' | 'tesouro-ipca';

export interface OpcaoComparada {
  id: IdOpcao;
  nome: string;
  taxaBrutaAnual: number;
  valorLiquido: number;
  rendimentoLiquido: number;
  impostos: number;
  custodia: number;
  observacao: string;
}

/** Riscos aceitos por perfil, na escala do site. */
export const RISCOS_POR_PERFIL: Record<Perfil, Risco[]> = {
  conservador: ['baixo'],
  moderado: ['baixo', 'medio'],
  arrojado: ['baixo', 'medio', 'alto'],
};

/** Meses inteiros entre a data de referência e um vencimento "DD/MM/AAAA". */
export function mesesAteVencimento(dataReferencia: string, vencimento: string): number {
  const [d, m, a] = vencimento.split('/').map(Number);
  const [ra, rm, rd] = dataReferencia.split('-').map(Number);
  return (a - ra) * 12 + (m - rm) - (d < rd ? 1 : 0);
}

const TAXA_CUSTODIA_B3 = 0.002;
const ISENCAO_CUSTODIA_SELIC = 10_000;
const CARENCIA_LCI_LCA_MESES = 6;

/**
 * Lista as opções de renda fixa que cabem nos critérios, ordenadas pelo valor líquido estimado.
 * Estimativa: taxas atuais mantidas no prazo todo, IR pela tabela regressiva e custódia da B3 no Tesouro.
 */
export function compararOpcoes(e: EntradaComparacao, m: Mercado, carac: Record<IdOpcao, Caracteristicas>) {
  const dias = Math.max(1, Math.round(e.meses * 30.4375));
  const anos = dias / 365;
  const aceitos = RISCOS_POR_PERFIL[e.perfil];
  const opcoes: OpcaoComparada[] = [];
  const excluidas: { id: IdOpcao; motivo: string }[] = [];

  const adicionar = (id: IdOpcao, nome: string, taxa: number, isento: boolean, custodiaAnual: number, observacao: string) => {
    if (!aceitos.includes(carac[id].risco)) {
      excluidas.push({ id, motivo: 'risco acima do perfil escolhido' });
      return;
    }
    const r = simularRendaFixa({ valor: e.valor, diasCorridos: dias, taxaAnual: taxa, isentoIR: isento });
    const custodia = custodiaAnual * anos;
    const valorLiquido = r.valorLiquido - custodia;
    opcoes.push({ id, nome, taxaBrutaAnual: taxa, valorLiquido, rendimentoLiquido: valorLiquido - e.valor, impostos: r.ir + r.iof, custodia, observacao });
  };

  adicionar('poupanca', 'Poupança', taxaPoupancaAnual(m.selicMeta, m.tr), true, 0, 'Rende só na data de aniversário: resgatar antes perde o rendimento do mês.');

  const custodiaSelic = Math.max(0, e.valor - ISENCAO_CUSTODIA_SELIC) * TAXA_CUSTODIA_B3;
  adicionar('tesouro-selic', 'Tesouro Selic', (1 + m.selic) * (1 + m.tesouroSelic.taxaCompra) - 1, false, custodiaSelic, 'Preço quase não oscila; custódia da B3 só acima de R$ 10 mil.');

  adicionar('cdb', `CDB de liquidez diária (${e.cdbPercentual}% do CDI)`, m.cdi * (e.cdbPercentual / 100), false, 0, 'O percentual do CDI muda de instituição para instituição; ajuste para comparar.');

  if (e.precisaAntes) excluidas.push({ id: 'lci-lca', motivo: 'tem carência: o dinheiro fica preso no início' });
  else if (e.meses < CARENCIA_LCI_LCA_MESES) excluidas.push({ id: 'lci-lca', motivo: 'prazo menor que a carência mínima de 6 meses' });
  else adicionar('lci-lca', `LCI/LCA (${e.lciPercentual}% do CDI)`, m.cdi * (e.lciPercentual / 100), true, 0, 'Carência mínima de 6 meses (mais nas corrigidas pela inflação); confira a do título.');

  const titulo = (id: 'tesouro-prefixado' | 'tesouro-ipca', nome: string, taxa: number, venc: string, obs: string) => {
    const faltam = mesesAteVencimento(m.dataReferencia, venc);
    if (e.precisaAntes) excluidas.push({ id, motivo: 'o preço oscila: vender antes do vencimento pode dar perda' });
    else if (e.meses < faltam) excluidas.push({ id, motivo: `o título de referência vence em ${venc}, depois do seu prazo` });
    else adicionar(id, nome, taxa, false, e.valor * TAXA_CUSTODIA_B3, obs);
  };
  titulo('tesouro-prefixado', `Tesouro Prefixado ${m.tesouroPrefixado.vencimento.slice(-4)}`, m.tesouroPrefixado.taxaCompra, m.tesouroPrefixado.vencimento, 'Taxa garantida só levando até o vencimento; supõe reinvestir à mesma taxa se o seu prazo for maior.');
  titulo('tesouro-ipca', `Tesouro IPCA+ ${m.tesouroIpca.vencimento.slice(-4)}`, (1 + m.tesouroIpca.taxaCompra) * (1 + m.ipca) - 1, m.tesouroIpca.vencimento, 'Supõe inflação igual à dos últimos 12 meses; a parte real é garantida no vencimento.');

  opcoes.sort((a, b) => b.valorLiquido - a.valorLiquido);
  return { opcoes, excluidas, dias };
}

/** Renda variável entra só como menção (sem estimativa), para prazos longos e perfis que aceitam risco alto ou médio. */
export function mostrarRendaVariavel(e: Pick<EntradaComparacao, 'meses' | 'precisaAntes' | 'perfil'>) {
  return !e.precisaAntes && e.meses >= 60 && e.perfil !== 'conservador';
}
