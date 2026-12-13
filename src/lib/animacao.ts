/** Cálculos puros usados pelas animações (testados em tests/animacao.test.ts). */

export const limitar = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));

/**
 * Progresso de 0 a 1 de um elemento atravessando a janela: 0 quando o topo dele entra por baixo,
 * 1 quando o fundo dele sai por cima.
 */
export function progressoNaTela(topo: number, altura: number, alturaJanela: number): number {
  const total = alturaJanela + altura;
  if (total <= 0) return 1;
  return limitar((alturaJanela - topo) / total);
}

/** Quanto (0 a 1) a palavra `indice` de `total` já acendeu, dado o progresso da frase. */
export function progressoPalavra(progresso: number, indice: number, total: number): number {
  if (total <= 0) return 1;
  const inicio = indice / total;
  return limitar((progresso - inicio) * total);
}

/** Suavização "sai rápido, chega devagar". */
export const suavizar = (t: number) => 1 - Math.pow(1 - limitar(t), 3);

/** Valor intermediário de uma contagem animada. */
export const contagem = (alvo: number, t: number) => alvo * suavizar(t);

/** Quantidade de partículas proporcional à área, com teto (menos no celular). */
export function quantidadeParticulas(largura: number, altura: number, maximo = 140): number {
  return Math.max(0, Math.min(maximo, Math.round((largura * altura) / 9000)));
}

/**
 * Empurrão que o cursor dá numa partícula: aponta para longe do cursor e diminui com a distância,
 * zerando no raio de influência.
 */
export function repulsao(px: number, py: number, cx: number, cy: number, raio: number, forca = 1) {
  const dx = px - cx;
  const dy = py - cy;
  const dist = Math.hypot(dx, dy);
  if (dist >= raio || dist === 0) return { x: 0, y: 0 };
  const intensidade = (1 - dist / raio) * forca;
  return { x: (dx / dist) * intensidade, y: (dy / dist) * intensidade };
}
