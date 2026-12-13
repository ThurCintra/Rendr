/**
 * Dados públicos da B3 sobre investidores pessoas físicas.
 * Fonte: B3, "Pessoas Físicas — Uma análise da evolução dos investidores na B3", dados de junho de 2026
 * (2º trimestre de 2026), publicado em agosto de 2026. Números lidos nas páginas indicadas.
 * A B3 não publica a carteira (quais produtos e em que proporção) por perfil de pessoa:
 * por isso o site mostra quantos investem e quanto têm, não "o que compram".
 */
export const FONTE_B3 = {
  titulo: 'B3 — Pessoas Físicas: uma análise da evolução dos investidores na B3 (2º trimestre de 2026)',
  url: 'https://content.b3.com.br/wp-content/uploads/2026/08/Uma-analise-da-evolucao-dos-investidores-na-B3-_1_.pdf',
  referencia: 'junho de 2026',
};

/** Visão geral (página 3 e 4). Saldo mediano em R$. */
export const VISAO_GERAL_B3 = [
  { produto: 'Renda variável (ações, ETFs, FIIs, BDRs etc.)', investidores: 5_700_000, saldoMediano: 1_900, pagina: 3 },
  { produto: 'Tesouro Direto', investidores: 3_500_000, saldoMediano: 2_800, pagina: 4 },
] as const;

/** Faixas etárias usadas pela B3 no saldo médio em custódia (página 47). */
export const FAIXAS_ETARIAS_B3 = ['Até 24 anos', '25 a 30 anos', '31 a 39 anos', '40 a 59 anos', '60 anos ou mais'] as const;
export type FaixaEtariaB3 = (typeof FAIXAS_ETARIAS_B3)[number];

/** Saldo médio em custódia na renda variável, em R$, por gênero e faixa etária, em 2026 (página 47). */
export const SALDO_MEDIO_RV_B3: Record<'mulheres' | 'homens', Record<FaixaEtariaB3, number>> = {
  mulheres: { 'Até 24 anos': 20_000, '25 a 30 anos': 21_000, '31 a 39 anos': 45_000, '40 a 59 anos': 123_000, '60 anos ou mais': 383_000 },
  homens: { 'Até 24 anos': 19_000, '25 a 30 anos': 20_000, '31 a 39 anos': 61_000, '40 a 59 anos': 154_000, '60 anos ou mais': 675_000 },
};

/** Outros números da renda variável. */
export const DESTAQUES_RV_B3 = {
  /** Página 40: distribuição por faixa etária em jun/2026 (as faixas desta página são diferentes das da página 47). */
  idade: [
    { faixa: '19 a 24 anos', percentual: 0.12 },
    { faixa: '25 a 39 anos', percentual: 0.46 },
    { faixa: '40 a 59 anos', percentual: 0.32 },
    { faixa: '60 anos ou mais', percentual: 0.08 },
  ],
  paginaIdade: 40,
  /** Página 43. */
  homens: 0.73,
  mulheres: 0.27,
  paginaGenero: 43,
  /** Página 44: média de produtos por investidor, igual para homens e mulheres. */
  produtosPorInvestidor: 1.8,
  saldoMedioMulheres: 102_100,
  saldoMedioHomens: 119_600,
  paginaDiversificacao: 44,
  /** Página 41: primeiro investimento mediano em renda variável em julho de 2026. */
  primeiroInvestimentoMediano: { mulheres: 188, homens: 120 },
  paginaPrimeiroInvestimento: 41,
};
