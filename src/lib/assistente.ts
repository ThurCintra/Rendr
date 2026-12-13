/**
 * Assistente que responde só com o conteúdo do site: busca os trechos mais relevantes (sem IA generativa)
 * e recusa pedidos de recomendação de investimento.
 */
export interface Trecho {
  titulo: string;
  secao?: string;
  url: string;
  texto: string;
}

const PALAVRAS_VAZIAS = new Set(
  (
    'a o e é de da do das dos em no na nos nas um uma uns umas que se por para pra com sem como mais menos ' +
    'ao aos à às ou eu me meu minha você vocês ele ela isso esse essa este esta qual quais quanto quanta ' +
    'quando onde porque pois ser ter tem tenho há foi são está estão já não sim mas muito pouco também ' +
    'funciona funcionam sobre seu sua seus suas lhe nós'
  ).split(' '),
);

export function normalizar(texto: string): string {
  return texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9+%\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const SEM_ACENTO_VAZIAS = new Set([...PALAVRAS_VAZIAS].map(normalizar));

/** Reduz plurais simples para casar "cdbs" com "cdb", "ações" com "acao". */
function radical(t: string): string {
  if (t.length > 4 && t.endsWith('oes')) return t.slice(0, -3) + 'ao';
  if (t.length > 3 && t.endsWith('s') && !t.endsWith('ss')) return t.slice(0, -1);
  return t;
}

export function tokens(texto: string): string[] {
  return normalizar(texto)
    .split(' ')
    .filter((t) => t.length > 1 && !SEM_ACENTO_VAZIAS.has(t))
    .map(radical);
}

const PADROES_RECOMENDACAO = [
  /\b(devo|deveria|vale|compensa)\s+(eu\s+)?(comprar|vender|investir|aplicar|colocar)\b.*\b[a-z]{4}\d{1,2}\b/,
  /\b(devo|deveria|posso)\s+(eu\s+)?(comprar|vender|investir|aplicar|colocar)\b/,
  /\b(qual|quais|que)\s+(e\s+)?(o|a|os|as)?\s*(melhor|melhores)\b/,
  /\bmelhor(es)?\s+(investimento|acao|acoes|fundo|fundos|banco|bancos|corretora|corretoras|cdb|fii|fiis|cripto|criptomoeda|etf|etfs)\b/,
  /\brecomend/,
  /\b(indica|indique|sugere|sugira)\b/,
  /\bonde\s+(eu\s+)?(devo|deveria|vou|posso)\s+(investir|aplicar|colocar)\b/,
  /\b[a-z]{4}(3|4|5|6|11|34)\b/,
];

/** true se a pergunta pede uma recomendação de produto, instituição ou ativo específico. */
export function ehPedidoDeRecomendacao(pergunta: string): boolean {
  const p = normalizar(pergunta);
  return PADROES_RECOMENDACAO.some((r) => r.test(p));
}

export interface Resultado extends Trecho {
  pontuacao: number;
}

/** Busca os trechos mais relevantes (TF-IDF simples, com peso extra para termos no título). */
export function buscar(indice: Trecho[], pergunta: string, limite = 3): Resultado[] {
  const termos = [...new Set(tokens(pergunta))];
  if (termos.length === 0) return [];
  const docs = indice.map((t) => ({ t, corpo: tokens(t.texto), cabecalho: new Set(tokens(`${t.titulo} ${t.secao ?? ''}`)) }));
  const n = docs.length;
  const idf = new Map(
    termos.map((termo) => {
      const df = docs.filter((d) => d.cabecalho.has(termo) || d.corpo.includes(termo)).length;
      return [termo, Math.log(1 + n / (1 + df))];
    }),
  );
  return docs
    .map(({ t, corpo, cabecalho }) => {
      let pontuacao = 0;
      for (const termo of termos) {
        const tf = corpo.filter((x) => x === termo).length;
        const peso = idf.get(termo)!;
        if (tf) pontuacao += peso * (1 + Math.log(tf));
        if (cabecalho.has(termo)) pontuacao += peso * 1.5;
      }
      return { ...t, pontuacao: pontuacao / Math.sqrt(1 + corpo.length / 120) };
    })
    .filter((r) => r.pontuacao > 0)
    .sort((a, b) => b.pontuacao - a.pontuacao)
    .slice(0, limite);
}

/** Divide um Markdown em seções "## Título" com texto simples. */
export function secoesMarkdown(markdown: string): { secao?: string; texto: string }[] {
  const limpo = markdown
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[*_`]/g, '')
    .replace(/[>|]/g, ' ')
    .replace(/:?-{3,}:?/g, ' ');
  const partes = limpo.split(/^##\s+/m);
  const saida: { secao?: string; texto: string }[] = [];
  partes.forEach((p, i) => {
    if (i === 0) {
      if (p.trim()) saida.push({ texto: p.replace(/\s+/g, ' ').trim() });
      return;
    }
    const [primeira, ...resto] = p.split('\n');
    const texto = resto.join(' ').replace(/\s+/g, ' ').trim();
    if (texto) saida.push({ secao: primeira.trim(), texto });
  });
  return saida;
}
