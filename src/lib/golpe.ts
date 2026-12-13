/**
 * Checklist "Isso é golpe?". Perguntas baseadas nos alertas da CVM e do Banco Central sobre ofertas irregulares
 * e pirâmides financeiras (fontes em src/pages/ferramentas/golpe.astro).
 */
export type Resposta = 'sim' | 'nao' | 'nao-sei';
export type Sinal = 'verde' | 'amarelo' | 'vermelho';

export interface PerguntaGolpe {
  id: string;
  texto: string;
  /** Explicação curta mostrada quando a resposta acende o alerta. */
  porque: string;
  /** Um "sim" em pergunta crítica já indica golpe provável. */
  critica: boolean;
}

export const PERGUNTAS_GOLPE: PerguntaGolpe[] = [
  {
    id: 'autorizacao',
    texto: 'A empresa ou a pessoa que oferece o investimento NÃO aparece como autorizada na CVM ou no Banco Central?',
    porque: 'Só instituições autorizadas podem oferecer investimentos ao público. Consulte o cadastro antes de qualquer coisa.',
    critica: true,
  },
  {
    id: 'garantia',
    texto: 'Prometem rendimento alto e garantido (por exemplo, "2% ao mês garantido" ou "sem risco")?',
    porque: 'Retorno alto sempre vem com risco. Promessa de ganho alto e garantido é o sinal mais comum de fraude.',
    critica: true,
  },
  {
    id: 'piramide',
    texto: 'O ganho depende de você trazer novas pessoas (indicações, níveis, bônus por recrutamento)?',
    porque: 'Quando o dinheiro dos novos paga os antigos, é pirâmide financeira — crime contra a economia popular.',
    critica: true,
  },
  {
    id: 'pagamento',
    texto: 'Pedem para pagar em conta de pessoa física, em criptomoeda, ou cobram "taxa" para liberar o seu saque?',
    porque: 'Instituições autorizadas recebem em conta da própria instituição e não cobram taxa para devolver o seu dinheiro.',
    critica: true,
  },
  {
    id: 'pressa',
    texto: 'Há pressão para decidir rápido ("só hoje", "últimas vagas", "oportunidade única")?',
    porque: 'Pressa impede que você pesquise. Investimento legítimo continua existindo amanhã.',
    critica: false,
  },
  {
    id: 'contato',
    texto: 'O contato veio de um desconhecido por rede social ou mensagem, ou de alguém se passando por famoso ou instituição?',
    porque: 'Golpistas usam perfis falsos e nomes conhecidos. Confirme pelos canais oficiais da instituição.',
    critica: false,
  },
  {
    id: 'transparencia',
    texto: 'Não explicam com clareza onde o dinheiro é aplicado, nem entregam documentos (lâmina, prospecto, contrato)?',
    porque: 'Produtos regulados têm documentos padronizados. Sem saber onde está o dinheiro, você não tem como avaliar o risco.',
    critica: false,
  },
];

export function avaliarGolpe(respostas: Record<string, Resposta | undefined>) {
  const criticasSim = PERGUNTAS_GOLPE.filter((p) => p.critica && respostas[p.id] === 'sim');
  const alertas = PERGUNTAS_GOLPE.filter(
    (p) => (!p.critica && respostas[p.id] === 'sim') || respostas[p.id] === 'nao-sei',
  );
  const respondidas = PERGUNTAS_GOLPE.filter((p) => respostas[p.id] !== undefined).length;
  let sinal: Sinal = 'verde';
  if (criticasSim.length > 0) sinal = 'vermelho';
  else if (alertas.length > 0) sinal = 'amarelo';
  return { sinal, criticasSim, alertas, respondidas, completo: respondidas === PERGUNTAS_GOLPE.length };
}
