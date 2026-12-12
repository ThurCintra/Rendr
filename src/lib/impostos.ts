/**
 * Regras de tributação usadas nos simuladores.
 * Fontes: Receita Federal (IN RFB 1.585/2015) e Decreto 6.306/2007 (IOF).
 * Revise sempre que a legislação mudar — e atualize os testes em tests/impostos.test.ts.
 */

/** Tabela regressiva de IR para renda fixa, Tesouro Direto e fundos de renda fixa (longo prazo). */
export function aliquotaIRRendaFixa(diasCorridos: number): number {
  if (diasCorridos <= 180) return 0.225;
  if (diasCorridos <= 360) return 0.2;
  if (diasCorridos <= 720) return 0.175;
  return 0.15;
}

/** IOF regressivo sobre o rendimento de resgates feitos antes de 30 dias (percentual do rendimento). */
const TABELA_IOF = [
  96, 93, 90, 86, 83, 80, 76, 73, 70, 66, 63, 60, 56, 53, 50, 46, 43, 40, 36, 33, 30, 26, 23, 20, 16,
  13, 10, 6, 3, 0,
];

export function aliquotaIOF(diasCorridos: number): number {
  if (diasCorridos < 1) return 1;
  if (diasCorridos >= 30) return 0;
  return TABELA_IOF[diasCorridos - 1] / 100;
}

/** Tabela regressiva da previdência privada (Lei 11.053/2004), por anos de acumulação de cada aporte. */
export function aliquotaPrevidenciaRegressiva(anos: number): number {
  if (anos <= 2) return 0.35;
  if (anos <= 4) return 0.3;
  if (anos <= 6) return 0.25;
  if (anos <= 8) return 0.2;
  if (anos <= 10) return 0.15;
  return 0.1;
}

/**
 * Taxa bruta que um investimento tributado precisa render para empatar com um isento
 * (ex.: comparar CDB com LCI/LCA).
 */
export function taxaBrutaEquivalente(taxaIsenta: number, aliquotaIR: number): number {
  return taxaIsenta / (1 - aliquotaIR);
}

/** Faixas de IR exibidas nas páginas. */
export const FAIXAS_IR_RENDA_FIXA = [
  { prazo: 'Até 180 dias', aliquota: 0.225 },
  { prazo: 'De 181 a 360 dias', aliquota: 0.2 },
  { prazo: 'De 361 a 720 dias', aliquota: 0.175 },
  { prazo: 'Acima de 720 dias', aliquota: 0.15 },
] as const;
