/**
 * Indicadores usados como valores iniciais dos simuladores.
 * Todos vêm do Sistema Gerenciador de Séries Temporais (SGS) do Banco Central, consultado pela API
 * https://api.bcb.gov.br/dados/serie/bcdata.sgs.{código}/dados?formato=json
 * Para atualizar: consulte as séries abaixo, troque `valor`, `referencia` e `atualizadoEm`.
 * (Próximo passo do roadmap: buscar automaticamente no build.)
 */

export interface Indicador {
  nome: string;
  /** Valor anual em decimal (0.1 = 10% a.a.). */
  valor: number;
  /** A que data ou período o valor se refere. */
  referencia: string;
  fonte: string;
  /** Código da série no SGS do Banco Central. */
  serieSGS: number;
  url: string;
}

const SGS = (codigo: number) => `https://api.bcb.gov.br/dados/serie/bcdata.sgs.${codigo}/dados/ultimos/1?formato=json`;

export const FONTES_INDICADORES = {
  selicMeta: {
    nome: 'Meta da taxa Selic (definida pelo Copom)',
    valor: 0.1375,
    referencia: 'vigente desde 17/09/2026',
    fonte: 'Banco Central do Brasil — SGS série 432',
    serieSGS: 432,
    url: 'https://www.bcb.gov.br/controleinflacao/taxaselic',
  },
  selic: {
    nome: 'Taxa Selic efetiva (anualizada, base 252)',
    valor: 0.1365,
    referencia: '11/12/2026',
    fonte: 'Banco Central do Brasil — SGS série 1178',
    serieSGS: 1178,
    url: SGS(1178),
  },
  cdi: {
    nome: 'Taxa DI / CDI (anualizada, base 252)',
    valor: 0.1365,
    referencia: '10/12/2026',
    fonte: 'Banco Central do Brasil — SGS série 4389',
    serieSGS: 4389,
    url: SGS(4389),
  },
  ipca: {
    nome: 'IPCA acumulado em 12 meses',
    valor: 0.0482,
    referencia: '12 meses até novembro de 2026 (IBGE)',
    fonte: 'IBGE, via Banco Central do Brasil — SGS série 13522',
    serieSGS: 13522,
    url: SGS(13522),
  },
  tr: {
    nome: 'TR acumulada em 12 meses',
    valor: 0.0195,
    referencia: 'janeiro a dezembro de 2026 (12 taxas mensais compostas)',
    fonte: 'Banco Central do Brasil — SGS série 7811',
    serieSGS: 7811,
    url: SGS(7811),
  },
} satisfies Record<string, Indicador>;

export const INDICADORES = {
  atualizadoEm: '2026-12-12',
  ilustrativo: false,
  selicMeta: FONTES_INDICADORES.selicMeta.valor,
  selic: FONTES_INDICADORES.selic.valor,
  cdi: FONTES_INDICADORES.cdi.valor,
  ipca: FONTES_INDICADORES.ipca.valor,
  tr: FONTES_INDICADORES.tr.valor,
};
