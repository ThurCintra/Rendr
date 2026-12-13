/** Vocabulário comum do site: usado pelo schema de conteúdo, filtros e selos. */

export const CATEGORIAS = {
  'renda-fixa': { nome: 'Renda fixa', descricao: 'Você empresta dinheiro e as regras de remuneração são definidas na compra.' },
  'renda-variavel': { nome: 'Renda variável', descricao: 'O retorno não é conhecido de antemão: depende do mercado.' },
  fundos: { nome: 'Fundos', descricao: 'Um gestor profissional investe o dinheiro de vários cotistas.' },
  previdencia: { nome: 'Previdência', descricao: 'Produtos pensados para a aposentadoria, com regras fiscais próprias.' },
  alternativos: { nome: 'Alternativos', descricao: 'Ativos fora do mercado tradicional, geralmente de maior risco.' },
} as const;

export const RISCOS = {
  baixo: { nome: 'Risco baixo', curto: 'Baixo', nivel: 1 },
  medio: { nome: 'Risco médio', curto: 'Médio', nivel: 2 },
  alto: { nome: 'Risco alto', curto: 'Alto', nivel: 3 },
} as const;

export const PRAZOS = {
  curto: { nome: 'Curto prazo', descricao: 'até 2 anos' },
  medio: { nome: 'Médio prazo', descricao: '2 a 5 anos' },
  longo: { nome: 'Longo prazo', descricao: 'mais de 5 anos' },
} as const;

export const LIQUIDEZ = {
  diaria: { nome: 'Diária', descricao: 'pode resgatar a qualquer dia útil' },
  'd-mais': { nome: 'Alguns dias', descricao: 'o dinheiro cai na conta alguns dias após a venda' },
  vencimento: { nome: 'No vencimento', descricao: 'o resgate antecipado pode ser impossível ou com deságio' },
  baixa: { nome: 'Baixa', descricao: 'pode demorar meses ou depender de achar comprador' },
} as const;

export const PERFIS = {
  conservador: { nome: 'Conservador', descricao: 'Prioriza segurança e aceita ganhar menos para não ver o dinheiro oscilar.' },
  moderado: { nome: 'Moderado', descricao: 'Aceita alguma oscilação em parte da carteira em busca de retorno maior.' },
  arrojado: { nome: 'Arrojado', descricao: 'Tolera quedas fortes no curto prazo mirando ganhos no longo prazo.' },
} as const;

/** Nível de conhecimento esperado para entender o conteúdo (não é nível de risco). */
export const NIVEIS = {
  basico: { nome: 'Básico', descricao: 'Para quem está começando: sem pré-requisitos.', ordem: 1 },
  intermediario: { nome: 'Intermediário', descricao: 'Pede noções de renda fixa, impostos e risco.', ordem: 2 },
  avancado: { nome: 'Avançado', descricao: 'Exige entender oscilação de preços, impostos próprios e análise do ativo.', ordem: 3 },
} as const;

export type Categoria = keyof typeof CATEGORIAS;
export type Risco = keyof typeof RISCOS;
export type Prazo = keyof typeof PRAZOS;
export type Liquidez = keyof typeof LIQUIDEZ;
export type Perfil = keyof typeof PERFIS;
export type Nivel = keyof typeof NIVEIS;

export const chaves = <T extends object>(o: T) => Object.keys(o) as [keyof T & string, ...(keyof T & string)[]];
