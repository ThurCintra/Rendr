import type { ChaveFonte } from '../data/fontes';
import type { Perfil } from './taxonomia';

/** Temas do questionário, na linha do que a Resolução CVM 30/2021 (art. 3º) manda considerar. */
export const GRUPOS = {
  prazo: 'Prazo',
  objetivo: 'Objetivo',
  tolerancia: 'Tolerância a risco',
  situacao: 'Situação financeira',
  conhecimento: 'Conhecimento',
} as const;
export type Grupo = keyof typeof GRUPOS;

export interface Opcao {
  texto: string;
  pontos: number;
}
export interface Pergunta {
  id: string;
  grupo: Grupo;
  texto: string;
  opcoes: Opcao[];
}

/**
 * Questionário simplificado, inspirado na análise de perfil (suitability) da Resolução CVM 30/2021.
 * É didático: não substitui o questionário oficial que o banco ou a corretora é obrigado a aplicar.
 */
export const PERGUNTAS: Pergunta[] = [
  {
    id: 'prazo',
    grupo: 'prazo',
    texto: 'Por quanto tempo você pode deixar esse dinheiro investido sem precisar dele?',
    opcoes: [
      { texto: 'Menos de 1 ano', pontos: 0 },
      { texto: 'De 1 a 3 anos', pontos: 1 },
      { texto: 'De 3 a 10 anos', pontos: 2 },
      { texto: 'Mais de 10 anos', pontos: 3 },
    ],
  },
  {
    id: 'objetivo',
    grupo: 'objetivo',
    texto: 'Qual é o principal objetivo desse dinheiro?',
    opcoes: [
      { texto: 'Ter uma reserva para emergências', pontos: 0 },
      { texto: 'Realizar um plano em poucos anos (carro, viagem, entrada de imóvel)', pontos: 1 },
      { texto: 'Fazer o patrimônio crescer no longo prazo (aposentadoria, independência)', pontos: 2 },
      { texto: 'Buscar o maior retorno possível, mesmo correndo mais riscos', pontos: 3 },
    ],
  },
  {
    id: 'queda',
    grupo: 'tolerancia',
    texto: 'Seus investimentos caíram 20% em um mês. O que você faz?',
    opcoes: [
      { texto: 'Vendo tudo para não perder mais', pontos: 0 },
      { texto: 'Vendo uma parte', pontos: 1 },
      { texto: 'Não faço nada e espero recuperar', pontos: 2 },
      { texto: 'Aproveito para investir mais', pontos: 3 },
    ],
  },
  {
    id: 'oscilacao',
    grupo: 'tolerancia',
    texto: 'Pensando em R$ 10 mil investidos por um ano, qual cenário você prefere?',
    opcoes: [
      { texto: 'Ganhar pouco, sem chance de terminar com menos de R$ 10 mil', pontos: 0 },
      { texto: 'Ganhar um pouco mais, aceitando terminar com até R$ 9.500 num ano ruim', pontos: 1 },
      { texto: 'Ganhar bem mais, aceitando terminar com até R$ 8.500 num ano ruim', pontos: 2 },
      { texto: 'Buscar o maior ganho, aceitando terminar com R$ 7 mil ou menos num ano ruim', pontos: 3 },
    ],
  },
  {
    id: 'reserva',
    grupo: 'situacao',
    texto: 'Você já tem uma reserva de emergência (de 3 a 12 meses dos gastos essenciais)?',
    opcoes: [
      { texto: 'Não', pontos: 0 },
      { texto: 'Estou construindo', pontos: 1 },
      { texto: 'Sim, completa', pontos: 2 },
      { texto: 'Sim, e ainda sobra dinheiro todo mês para investir', pontos: 3 },
    ],
  },
  {
    id: 'renda',
    grupo: 'situacao',
    texto: 'Quanto da sua renda mensal sobra para investir?',
    opcoes: [
      { texto: 'Quase nada', pontos: 0 },
      { texto: 'Até 10%', pontos: 1 },
      { texto: 'De 10% a 30%', pontos: 2 },
      { texto: 'Mais de 30%', pontos: 3 },
    ],
  },
  {
    id: 'conhecimento',
    grupo: 'conhecimento',
    texto: 'Como você descreveria seu conhecimento sobre investimentos?',
    opcoes: [
      { texto: 'Nenhum, estou começando agora', pontos: 0 },
      { texto: 'Conheço poupança, CDB e Tesouro Direto', pontos: 1 },
      { texto: 'Já investi em fundos, ações ou FIIs', pontos: 2 },
      { texto: 'Acompanho o mercado e entendo como os preços oscilam', pontos: 3 },
    ],
  },
];

export const PONTUACAO_MAXIMA = PERGUNTAS.reduce((s, p) => s + Math.max(...p.opcoes.map((o) => o.pontos)), 0);

const ORDEM: Perfil[] = ['conservador', 'moderado', 'arrojado'];

/** Classificação só pela soma de pontos, antes das travas. */
export function classificarPerfil(pontos: number): Perfil {
  const proporcao = pontos / PONTUACAO_MAXIMA;
  if (proporcao < 0.4) return 'conservador';
  if (proporcao < 0.7) return 'moderado';
  return 'arrojado';
}

/** Respostas: id da pergunta → pontos da opção escolhida. */
export type Respostas = Record<string, number>;

export interface Trava {
  pergunta: string;
  /** Pontos da resposta que ativam a trava. */
  pontos: number;
  /** Perfil máximo permitido quando a trava se aplica. */
  maximo: Perfil;
  motivo: string;
}

/**
 * Travas de adequação: algumas respostas sozinhas limitam o perfil, por mais pontos que a pessoa some.
 * Seguem a lógica da Resolução CVM 30 (horizonte, finalidade, situação financeira e conhecimento).
 */
export const TRAVAS: Trava[] = [
  { pergunta: 'prazo', pontos: 0, maximo: 'conservador', motivo: 'Você vai precisar do dinheiro em menos de 1 ano: não há tempo para esperar uma queda passar.' },
  { pergunta: 'objetivo', pontos: 0, maximo: 'conservador', motivo: 'Dinheiro de reserva de emergência precisa de segurança e resgate rápido, não de retorno alto.' },
  { pergunta: 'reserva', pontos: 0, maximo: 'conservador', motivo: 'Você ainda não tem reserva de emergência: ela vem antes de qualquer investimento que oscila.' },
  { pergunta: 'queda', pontos: 0, maximo: 'conservador', motivo: 'Você venderia tudo numa queda, o que transformaria uma oscilação passageira em perda real.' },
  { pergunta: 'oscilacao', pontos: 0, maximo: 'conservador', motivo: 'Você prefere não correr nenhum risco de terminar o ano com menos do que investiu.' },
  { pergunta: 'prazo', pontos: 1, maximo: 'moderado', motivo: 'Com prazo de 1 a 3 anos, a renda variável tem pouco tempo para se recuperar de uma queda.' },
  { pergunta: 'conhecimento', pontos: 0, maximo: 'moderado', motivo: 'Quem está começando deve conhecer bem os produtos antes de aceitar riscos altos.' },
];

export interface ResultadoPerfil {
  perfil: Perfil;
  /** Perfil que a soma de pontos indicaria sem as travas. */
  perfilPelosPontos: Perfil;
  pontos: number;
  /** Motivos das travas que de fato baixaram o perfil. */
  limites: string[];
}

export function avaliarPerfil(respostas: Respostas): ResultadoPerfil {
  const faltando = PERGUNTAS.filter((p) => !Number.isFinite(respostas[p.id]));
  if (faltando.length) throw new Error(`Faltam respostas: ${faltando.map((p) => p.id).join(', ')}`);

  const pontos = PERGUNTAS.reduce((s, p) => s + respostas[p.id], 0);
  const perfilPelosPontos = classificarPerfil(pontos);
  const ativas = TRAVAS.filter((t) => respostas[t.pergunta] === t.pontos);
  const teto = Math.min(ORDEM.length - 1, ...ativas.map((t) => ORDEM.indexOf(t.maximo)));
  const indice = Math.min(ORDEM.indexOf(perfilPelosPontos), teto);
  const perfil = ORDEM[indice];
  const limites = indice < ORDEM.indexOf(perfilPelosPontos) ? ativas.filter((t) => ORDEM.indexOf(t.maximo) < ORDEM.indexOf(perfilPelosPontos)).map((t) => t.motivo) : [];
  return { perfil, perfilPelosPontos, pontos, limites };
}

/** Primeiro passo, igual para todos os perfis: a reserva de emergência. */
export const RESERVA = {
  titulo: 'Antes de tudo: reserva de emergência',
  texto:
    'De 3 a 12 meses dos gastos essenciais, em algo seguro e com resgate rápido: Tesouro Selic ou CDB com liquidez diária coberto pelo FGC. Só o que passar da reserva entra na divisão abaixo.',
  investimentos: ['tesouro-selic', 'cdb'],
  fontes: ['bcbCaderno', 'tesouroSelic', 'portalTitulosBancarios', 'fgcGarantia'] as ChaveFonte[],
};

export interface Bloco {
  tipo: string;
  /** Faixa ilustrativa em % do dinheiro que passa da reserva. */
  faixa: [number, number];
  detalhe: string;
  /** Ids das páginas de investimento que explicam o tipo. */
  investimentos: string[];
}

export interface Sugestao {
  resumo: string;
  blocos: Bloco[];
  cuidados: string[];
  fontes: ChaveFonte[];
}

/**
 * Sugestão por TIPO de investimento, nunca por produto, emissor ou ativo específico.
 * As fontes sustentam os princípios (reserva primeiro, prazo × risco, diversificação);
 * as faixas são uma ilustração didática do Rendr, não um número oficial.
 */
export const SUGESTOES: Record<Perfil, Sugestao> = {
  conservador: {
    resumo: 'A maior parte em renda fixa de baixo risco; renda variável, se houver, em pequena parte e diversificada.',
    blocos: [
      { tipo: 'Renda fixa pós-fixada com liquidez', faixa: [60, 80], detalhe: 'Acompanha a Selic ou o CDI e pode ser resgatada rápido.', investimentos: ['tesouro-selic', 'cdb'] },
      { tipo: 'Renda fixa com prazo definido', faixa: [20, 35], detalhe: 'Para objetivos com data: títulos atrelados à inflação ou prefixados, LCI e LCA. Escolha vencimentos próximos da data do objetivo.', investimentos: ['tesouro-ipca', 'tesouro-prefixado', 'lci-lca'] },
      { tipo: 'Renda variável diversificada (opcional)', faixa: [0, 10], detalhe: 'Só para prazos longos, de preferência por fundos de índice (ETFs), que diluem o risco.', investimentos: ['etfs'] },
    ],
    cuidados: [
      'Títulos prefixados e atrelados à inflação oscilam se vendidos antes do vencimento.',
      'Confira se o produto tem FGC e respeite o limite de cobertura por instituição.',
    ],
    fontes: ['anbimaPerfil', 'anbimaHorizonte', 'cvm30', 'tesouroSelic', 'fgcGarantia'],
  },
  moderado: {
    resumo: 'Base em renda fixa, com uma parte relevante em renda variável para o longo prazo.',
    blocos: [
      { tipo: 'Renda fixa pós-fixada com liquidez', faixa: [30, 45], detalhe: 'Dá estabilidade e dinheiro disponível para aproveitar oportunidades.', investimentos: ['tesouro-selic', 'cdb'] },
      { tipo: 'Renda fixa atrelada à inflação ou prefixada', faixa: [20, 35], detalhe: 'Protege o poder de compra em objetivos de médio e longo prazo.', investimentos: ['tesouro-ipca', 'tesouro-prefixado', 'lci-lca'] },
      { tipo: 'Crédito privado', faixa: [0, 10], detalhe: 'Paga mais que o Tesouro, mas não tem FGC: o risco é a empresa ou o emissor não pagar.', investimentos: ['debentures', 'cri-cra'] },
      { tipo: 'Renda variável', faixa: [15, 30], detalhe: 'Fundos de índice (ETFs), fundos imobiliários e ações, sempre diversificando.', investimentos: ['etfs', 'fiis', 'acoes'] },
    ],
    cuidados: [
      'A parte em renda variável deve ser dinheiro que você não vai precisar por pelo menos 5 anos.',
      'Crédito privado concentrado em um só emissor aumenta muito o risco.',
    ],
    fontes: ['anbimaPerfil', 'anbimaCarteira', 'cvm30', 'cvmProtecao'],
  },
  arrojado: {
    resumo: 'Renda variável como parte principal do longo prazo, com renda fixa para estabilidade.',
    blocos: [
      { tipo: 'Renda fixa (estabilidade e liquidez)', faixa: [20, 35], detalhe: 'Amortece as quedas e permite investir mais quando o mercado cai, sem vender na baixa.', investimentos: ['tesouro-selic', 'cdb', 'tesouro-ipca'] },
      { tipo: 'Renda fixa atrelada à inflação de longo prazo', faixa: [10, 20], detalhe: 'Garante ganho acima da inflação se levada até o vencimento.', investimentos: ['tesouro-ipca'] },
      { tipo: 'Renda variável no Brasil', faixa: [30, 50], detalhe: 'Ações, fundos de índice (ETFs) e fundos imobiliários, diversificados entre setores.', investimentos: ['acoes', 'etfs', 'fiis'] },
      { tipo: 'Investimentos no exterior', faixa: [10, 20], detalhe: 'ETFs e BDRs diversificam o risco do país e da moeda.', investimentos: ['etfs', 'bdrs'] },
    ],
    cuidados: [
      'Arrojado não é apostar: diversificação continua sendo a principal proteção.',
      'Quedas de 30% ou mais na renda variável já aconteceram e podem levar anos para se recuperar.',
    ],
    fontes: ['anbimaPerfil', 'anbimaCarteira', 'cvm30', 'cvmProtecao', 'receitaRendaVariavel'],
  },
};

/** Chave do único dado que o teste pode guardar, e só se a pessoa marcar "lembrar". */
export const CHAVE_ARMAZENAMENTO = 'rendr:perfil';

/** Só o necessário (LGPD, art. 6º, III): as respostas e a data. O perfil é recalculado. */
export interface PerfilSalvo {
  respostas: Respostas;
  /** Data do teste, AAAA-MM-DD. */
  data: string;
}

/** Lê o que foi salvo no navegador; devolve null se não houver nada válido para as perguntas atuais. */
export function lerPerfilSalvo(texto: string | null): (PerfilSalvo & { resultado: ResultadoPerfil }) | null {
  if (!texto) return null;
  try {
    const dado = JSON.parse(texto) as Partial<PerfilSalvo>;
    if (typeof dado?.data !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dado.data)) return null;
    if (!dado.respostas || typeof dado.respostas !== 'object') return null;
    const respostas: Respostas = {};
    for (const p of PERGUNTAS) {
      const v = dado.respostas[p.id];
      if (!p.opcoes.some((o) => o.pontos === v)) return null;
      respostas[p.id] = v;
    }
    return { respostas, data: dado.data, resultado: avaliarPerfil(respostas) };
  } catch {
    return null;
  }
}
