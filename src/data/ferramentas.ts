/** Catálogo das ferramentas, usado na página /ferramentas, na trilha e na página inicial. */
export interface Ferramenta {
  href: string;
  nome: string;
  descricao: string;
  etapa: 'planejar' | 'entender' | 'escolher' | 'acompanhar';
}

export const FERRAMENTAS: Ferramenta[] = [
  { href: '/ferramentas/reserva-de-emergencia', nome: 'Reserva de emergência', descricao: 'Quanto guardar para imprevistos e em quanto tempo chegar lá.', etapa: 'planejar' },
  { href: '/ferramentas/objetivo', nome: 'Quanto guardar por mês', descricao: 'R$ X em Y anos: o aporte mensal para chegar ao seu objetivo.', etapa: 'planejar' },
  { href: '/ferramentas/dobrar-e-primeiro-milhao', nome: 'Dobrar e primeiro milhão', descricao: 'Em quanto tempo o dinheiro dobra e quando chega a R$ 1 milhão.', etapa: 'planejar' },
  { href: '/ferramentas/independencia-financeira', nome: 'Independência financeira', descricao: 'Regra dos 4%: quanto patrimônio é preciso para viver de renda.', etapa: 'planejar' },
  { href: '/ferramentas/pix-ou-parcelado', nome: 'À vista ou parcelado?', descricao: 'Desconto no Pix contra parcelar e deixar o dinheiro rendendo.', etapa: 'planejar' },
  { href: '/simuladores', nome: 'Simuladores', descricao: 'Juros compostos e comparador de renda fixa, com rendimento real.', etapa: 'entender' },
  { href: '/ferramentas/ir-regressivo', nome: 'IR regressivo e LCI × CDB', descricao: 'Tabela do imposto e quanto a LCI/LCA vale num CDB.', etapa: 'entender' },
  { href: '/ferramentas/quanto-valeria', nome: 'Quanto valeria hoje?', descricao: 'Corrija valores por IPCA, Selic, CDI ou poupança desde 1995.', etapa: 'entender' },
  { href: '/ferramentas/golpe', nome: 'Isso é golpe?', descricao: '7 perguntas para avaliar uma oferta antes de transferir dinheiro.', etapa: 'escolher' },
  { href: '/ferramentas/fgc', nome: 'Cobertura do FGC', descricao: 'Some aplicações por conglomerado e veja o que está garantido.', etapa: 'escolher' },
  { href: '/painel', nome: 'Painel: quanto rendeu e onde colocar R$ X', descricao: 'Rendimentos oficiais do mês, do ano e de 12 meses, e comparação educativa de opções.', etapa: 'escolher' },
  { href: '/ferramentas/pessoas-parecidas', nome: 'Pessoas parecidas com você', descricao: 'O que os dados públicos da B3 mostram por idade e gênero.', etapa: 'escolher' },
  { href: '/ferramentas/carteira-ficticia', nome: 'Carteira fictícia', descricao: 'Pratique com dados históricos reais, sem arriscar dinheiro.', etapa: 'acompanhar' },
];

export const ETAPAS = {
  planejar: { numero: '01', nome: 'Planejar', descricao: 'Organize as contas, monte a reserva e defina objetivos com prazo e valor.' },
  entender: { numero: '02', nome: 'Entender', descricao: 'Aprenda como rendimento, inflação, impostos e risco funcionam.' },
  escolher: { numero: '03', nome: 'Escolher', descricao: 'Compare os tipos de investimento e proteja-se de golpes e riscos desnecessários.' },
  acompanhar: { numero: '04', nome: 'Acompanhar', descricao: 'Pratique, revise de tempos em tempos e ajuste quando a vida mudar.' },
} as const;
