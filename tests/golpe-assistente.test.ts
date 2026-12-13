import { describe, expect, it } from 'vitest';
import { PERGUNTAS_GOLPE, avaliarGolpe } from '../src/lib/golpe';
import { buscar, ehPedidoDeRecomendacao, normalizar, secoesMarkdown, tokens } from '../src/lib/assistente';

describe('checklist de golpe', () => {
  const tudo = (r: 'sim' | 'nao' | 'nao-sei') => Object.fromEntries(PERGUNTAS_GOLPE.map((p) => [p.id, r]));

  it('tem 7 perguntas', () => {
    expect(PERGUNTAS_GOLPE).toHaveLength(7);
  });
  it('verde quando nenhuma resposta acende alerta', () => {
    expect(avaliarGolpe(tudo('nao'))).toMatchObject({ sinal: 'verde', completo: true });
  });
  it('vermelho com um "sim" em pergunta crítica', () => {
    expect(avaliarGolpe({ ...tudo('nao'), garantia: 'sim' }).sinal).toBe('vermelho');
  });
  it('amarelo com "sim" em pergunta não crítica ou "não sei"', () => {
    expect(avaliarGolpe({ ...tudo('nao'), pressa: 'sim' }).sinal).toBe('amarelo');
    expect(avaliarGolpe({ ...tudo('nao'), autorizacao: 'nao-sei' }).sinal).toBe('amarelo');
  });
});

describe('assistente', () => {
  it('normaliza acentos e caixa', () => {
    expect(normalizar('Ações e LCIs!')).toBe('acoes e lcis');
    expect(tokens('Quais são as ações?')).toEqual(['acao']);
  });

  it('reconhece pedidos de recomendação', () => {
    for (const p of ['Qual o melhor investimento?', 'Devo comprar PETR4?', 'Me recomenda uma corretora', 'Onde devo investir 10 mil?', 'melhor CDB do mercado']) {
      expect(ehPedidoDeRecomendacao(p), p).toBe(true);
    }
  });
  it('deixa passar perguntas educativas', () => {
    for (const p of ['Como funciona o FGC?', 'CDB vale a pena?', 'Quanto de IR pago no Tesouro Selic?', 'O que é come-cotas?']) {
      expect(ehPedidoDeRecomendacao(p), p).toBe(false);
    }
  });

  it('encontra o trecho mais relevante', () => {
    const indice = [
      { titulo: 'CDB', url: '/investimentos/cdb', texto: 'O CDB tem garantia do FGC até R$ 250 mil.' },
      { titulo: 'Ações', url: '/investimentos/acoes', texto: 'Ações oscilam e pagam dividendos.' },
      { titulo: 'Glossário: FGC', url: '/glossario', texto: 'Fundo Garantidor de Créditos.' },
    ];
    const r = buscar(indice, 'como funciona a garantia do FGC?');
    expect(r[0].url).toBe('/investimentos/cdb');
    expect(r.map((x) => x.url)).not.toContain('/investimentos/acoes');
    expect(buscar(indice, 'e o que?')).toEqual([]);
  });

  it('divide Markdown em seções', () => {
    const s = secoesMarkdown('Intro.\n\n## Como funciona\n\nTexto **forte** com [link](/x).\n\n## Riscos\n\nCuidado.');
    expect(s).toEqual([
      { texto: 'Intro.' },
      { secao: 'Como funciona', texto: 'Texto forte com link.' },
      { secao: 'Riscos', texto: 'Cuidado.' },
    ]);
  });
});
