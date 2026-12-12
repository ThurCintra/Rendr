import type { Perfil } from './taxonomia';

export interface Opcao {
  texto: string;
  pontos: number;
}
export interface Pergunta {
  id: string;
  texto: string;
  opcoes: Opcao[];
}

/**
 * Questionário simplificado, inspirado na análise de suitability (Resolução CVM 30/2021).
 * É didático: não substitui o questionário oficial da sua corretora ou banco.
 */
export const PERGUNTAS: Pergunta[] = [
  {
    id: 'objetivo',
    texto: 'Qual é o principal objetivo do dinheiro que você quer investir?',
    opcoes: [
      { texto: 'Ter uma reserva para emergências', pontos: 0 },
      { texto: 'Realizar um plano em poucos anos (carro, viagem, imóvel)', pontos: 1 },
      { texto: 'Fazer o patrimônio crescer no longo prazo', pontos: 2 },
      { texto: 'Buscar o maior retorno possível, mesmo com riscos', pontos: 3 },
    ],
  },
  {
    id: 'prazo',
    texto: 'Por quanto tempo você pode deixar esse dinheiro investido sem precisar dele?',
    opcoes: [
      { texto: 'Menos de 1 ano', pontos: 0 },
      { texto: 'De 1 a 3 anos', pontos: 1 },
      { texto: 'De 3 a 10 anos', pontos: 2 },
      { texto: 'Mais de 10 anos', pontos: 3 },
    ],
  },
  {
    id: 'queda',
    texto: 'Seus investimentos caíram 20% em um mês. O que você faz?',
    opcoes: [
      { texto: 'Vendo tudo para não perder mais', pontos: 0 },
      { texto: 'Vendo uma parte', pontos: 1 },
      { texto: 'Não faço nada e espero recuperar', pontos: 2 },
      { texto: 'Aproveito para comprar mais', pontos: 3 },
    ],
  },
  {
    id: 'conhecimento',
    texto: 'Como você descreveria seu conhecimento sobre investimentos?',
    opcoes: [
      { texto: 'Nenhum, estou começando agora', pontos: 0 },
      { texto: 'Conheço poupança, CDB e Tesouro Direto', pontos: 1 },
      { texto: 'Já investi em fundos, ações ou FIIs', pontos: 2 },
      { texto: 'Acompanho o mercado e entendo derivativos', pontos: 3 },
    ],
  },
  {
    id: 'reserva',
    texto: 'Você já tem uma reserva de emergência (de 3 a 12 meses de gastos)?',
    opcoes: [
      { texto: 'Não', pontos: 0 },
      { texto: 'Estou construindo', pontos: 1 },
      { texto: 'Sim, completa', pontos: 2 },
      { texto: 'Sim, e ainda sobra dinheiro todo mês para investir', pontos: 3 },
    ],
  },
  {
    id: 'renda',
    texto: 'Quanto da sua renda mensal sobra para investir?',
    opcoes: [
      { texto: 'Quase nada', pontos: 0 },
      { texto: 'Até 10%', pontos: 1 },
      { texto: 'De 10% a 30%', pontos: 2 },
      { texto: 'Mais de 30%', pontos: 3 },
    ],
  },
];

export const PONTUACAO_MAXIMA = PERGUNTAS.reduce((s, p) => s + Math.max(...p.opcoes.map((o) => o.pontos)), 0);

export function classificarPerfil(pontos: number): Perfil {
  const proporcao = pontos / PONTUACAO_MAXIMA;
  if (proporcao < 0.4) return 'conservador';
  if (proporcao < 0.7) return 'moderado';
  return 'arrojado';
}

/** Sugestão didática de alocação por perfil (percentuais somam 100). */
export const ALOCACAO_SUGERIDA: Record<Perfil, { classe: string; percentual: number }[]> = {
  conservador: [
    { classe: 'Renda fixa pós-fixada (Tesouro Selic, CDB com liquidez)', percentual: 70 },
    { classe: 'Renda fixa atrelada à inflação (Tesouro IPCA+)', percentual: 25 },
    { classe: 'Renda variável (ETFs, FIIs)', percentual: 5 },
  ],
  moderado: [
    { classe: 'Renda fixa pós-fixada', percentual: 40 },
    { classe: 'Renda fixa atrelada à inflação', percentual: 25 },
    { classe: 'Fundos imobiliários', percentual: 15 },
    { classe: 'Ações e ETFs', percentual: 20 },
  ],
  arrojado: [
    { classe: 'Renda fixa (reserva e estabilidade)', percentual: 25 },
    { classe: 'Fundos imobiliários', percentual: 15 },
    { classe: 'Ações brasileiras e ETFs', percentual: 35 },
    { classe: 'Investimentos no exterior (ETFs, BDRs)', percentual: 20 },
    { classe: 'Alternativos (cripto)', percentual: 5 },
  ],
};
