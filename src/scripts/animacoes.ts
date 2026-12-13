/**
 * Animações do site, sem bibliotecas. Tudo é opcional: sem JS o conteúdo aparece no estado final,
 * e com "reduzir movimento" ativado nada se mexe.
 *
 * Atributos usados nas páginas:
 *   .revelar                 entra suavemente ao aparecer na tela
 *   .revelar-grupo           os filhos entram um depois do outro
 *   [data-deslizar="1|-1"]   linha de texto que desliza para um lado conforme a rolagem
 *   [data-desenhar]          <path> SVG que se desenha conforme a rolagem
 *   [data-acender]           frase cujas palavras acendem uma a uma com a rolagem
 *   [data-contar]            número que conta do zero até data-valor ao aparecer
 *   [data-particulas]        <canvas> com campo de partículas que reage ao cursor
 *   .cartao                  brilho que segue o cursor (só em dispositivos com mouse)
 */
import { contagem, limitar, progressoNaTela, progressoPalavra, quantidadeParticulas, repulsao } from '@/lib/animacao';

const menosMovimento = matchMedia('(prefers-reduced-motion: reduce)');
const temMouse = matchMedia('(hover: hover) and (pointer: fine)');

/* ---------- Entrada ao aparecer na tela ---------- */
function iniciarRevelar() {
  document.querySelectorAll<HTMLElement>('.revelar-grupo').forEach((g) => {
    [...g.children].forEach((filho, i) => (filho as HTMLElement).style.setProperty('--i', String(i)));
  });
  const alvos = document.querySelectorAll('.revelar, .revelar-grupo');
  if (!('IntersectionObserver' in window) || menosMovimento.matches) {
    alvos.forEach((a) => a.classList.add('visivel'));
    return;
  }
  const obs = new IntersectionObserver(
    (entradas) => {
      for (const e of entradas) {
        if (!e.isIntersecting) continue;
        e.target.classList.add('visivel');
        obs.unobserve(e.target);
      }
    },
    { rootMargin: '0px 0px -8% 0px' },
  );
  alvos.forEach((a) => obs.observe(a));
}

/* ---------- Contagem dos números ---------- */
function iniciarContagem() {
  const alvos = document.querySelectorAll<HTMLElement>('[data-contar]');
  const formatar = (el: HTMLElement, v: number) => {
    const casas = Number(el.dataset.casas ?? 0);
    el.textContent = v.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas }) + (el.dataset.sufixo ?? '');
  };
  const animar = (el: HTMLElement) => {
    const alvo = Number(el.dataset.valor);
    const duracao = 1400;
    const inicio = performance.now();
    const passo = (agora: number) => {
      const t = limitar((agora - inicio) / duracao);
      formatar(el, contagem(alvo, t));
      if (t < 1) requestAnimationFrame(passo);
    };
    requestAnimationFrame(passo);
  };
  if (menosMovimento.matches || !('IntersectionObserver' in window)) return; // o HTML já traz o valor final
  const obs = new IntersectionObserver((entradas) => {
    for (const e of entradas) {
      if (!e.isIntersecting) continue;
      animar(e.target as HTMLElement);
      obs.unobserve(e.target);
    }
  });
  alvos.forEach((el) => {
    formatar(el, 0);
    obs.observe(el);
  });
}

/* ---------- Efeitos ligados à rolagem ---------- */
interface Efeito {
  el: HTMLElement | SVGPathElement;
  aplicar: (progresso: number) => void;
}

function iniciarRolagem() {
  const efeitos: Efeito[] = [];

  document.querySelectorAll<HTMLElement>('[data-deslizar]').forEach((el) => {
    const sentido = Number(el.dataset.deslizar) || 1;
    efeitos.push({ el, aplicar: (p) => (el.style.transform = `translate3d(${(p - 0.5) * sentido * -30}%, 0, 0)`) });
  });

  document.querySelectorAll<SVGPathElement>('path[data-desenhar]').forEach((el) => {
    const comprimento = el.getTotalLength();
    el.style.strokeDasharray = String(comprimento);
    // desenha entre 15% e 60% do trajeto do elemento pela tela
    efeitos.push({ el, aplicar: (p) => (el.style.strokeDashoffset = String(comprimento * (1 - limitar((p - 0.15) / 0.45)))) });
  });

  document.querySelectorAll<HTMLElement>('[data-acender]').forEach((el) => {
    // Divide em palavras mantendo o texto legível para leitores de tela (o texto continua igual).
    const palavras: HTMLElement[] = [];
    const dividir = (no: Node) => {
      for (const filho of [...no.childNodes]) {
        if (filho.nodeType === Node.TEXT_NODE) {
          const frag = document.createDocumentFragment();
          for (const parte of (filho.textContent ?? '').split(/(\s+)/)) {
            if (!parte) continue;
            if (/^\s+$/.test(parte)) {
              frag.append(parte);
              continue;
            }
            const s = document.createElement('span');
            s.className = 'palavra';
            s.textContent = parte;
            palavras.push(s);
            frag.append(s);
          }
          filho.replaceWith(frag);
        } else if (filho.nodeType === Node.ELEMENT_NODE) dividir(filho);
      }
    };
    dividir(el);
    el.classList.add('acender-pronto');
    efeitos.push({
      el,
      aplicar: (p) => {
        // acende entre 10% e 55% do trajeto
        const prog = limitar((p - 0.1) / 0.45);
        palavras.forEach((w, i) => w.style.setProperty('--luz', progressoPalavra(prog, i, palavras.length).toFixed(3)));
      },
    });
  });

  if (!efeitos.length) return;

  const estadoFinal = () => {
    for (const e of efeitos) {
      if (e.el instanceof SVGPathElement) e.el.style.strokeDashoffset = '0';
      else if (e.el.hasAttribute('data-deslizar')) e.el.style.transform = '';
      else e.aplicar(1);
    }
  };
  if (menosMovimento.matches) {
    estadoFinal();
    return;
  }

  // Só calcula os elementos perto da tela.
  const ativos = new Set<Efeito>();
  const porElemento = new Map<Element, Efeito>();
  for (const e of efeitos) porElemento.set(e.el, e);
  const obs = new IntersectionObserver(
    (entradas) => {
      for (const ent of entradas) {
        const ef = porElemento.get(ent.target)!;
        if (ent.isIntersecting) ativos.add(ef);
        else ativos.delete(ef);
      }
      agendar();
    },
    { rootMargin: '20% 0px' },
  );
  efeitos.forEach((e) => obs.observe(e.el));

  let pendente = false;
  function atualizar() {
    pendente = false;
    const h = innerHeight;
    for (const e of ativos) {
      // o caminho SVG usa a caixa do <svg> inteiro, mais estável
      const alvo = e.el instanceof SVGPathElement ? (e.el.ownerSVGElement ?? e.el) : e.el;
      const r = alvo.getBoundingClientRect();
      e.aplicar(progressoNaTela(r.top, r.height, h));
    }
  }
  function agendar() {
    if (!pendente) {
      pendente = true;
      requestAnimationFrame(atualizar);
    }
  }
  addEventListener('scroll', agendar, { passive: true });
  addEventListener('resize', agendar, { passive: true });
  menosMovimento.addEventListener('change', () => menosMovimento.matches && estadoFinal());
  agendar();
}

/* ---------- Brilho que segue o cursor nos cartões ---------- */
function iniciarBrilho() {
  if (!temMouse.matches || menosMovimento.matches) return;
  document.addEventListener(
    'pointermove',
    (e) => {
      const cartao = (e.target as Element | null)?.closest?.<HTMLElement>('.cartao');
      if (!cartao) return;
      const r = cartao.getBoundingClientRect();
      cartao.style.setProperty('--mx', `${e.clientX - r.left}px`);
      cartao.style.setProperty('--my', `${e.clientY - r.top}px`);
    },
    { passive: true },
  );
}

/* ---------- Campo de partículas ---------- */
function iniciarParticulas() {
  const canvas = document.querySelector<HTMLCanvasElement>('canvas[data-particulas]');
  if (!canvas || menosMovimento.matches) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const area = canvas.parentElement!;
  const cor = canvas.dataset.cor ?? '#d6ff3a';
  const corFraca = canvas.dataset.corFraca ?? '#6b7256';

  interface P { x: number; y: number; bx: number; by: number; vx: number; vy: number; r: number; fase: number; forte: boolean }
  let particulas: P[] = [];
  let largura = 0;
  let altura = 0;
  const cursor = { x: -9999, y: -9999 };
  let visivel = true;
  let quadro = 0;

  function montar() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    largura = area.clientWidth;
    altura = area.clientHeight;
    canvas!.width = Math.round(largura * dpr);
    canvas!.height = Math.round(altura * dpr);
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = quantidadeParticulas(largura, altura, temMouse.matches ? 140 : 60);
    particulas = Array.from({ length: n }, () => {
      const x = Math.random() * largura;
      const y = Math.random() * altura;
      return { x, y, bx: x, by: y, vx: 0, vy: 0, r: 0.8 + Math.random() * 1.6, fase: Math.random() * Math.PI * 2, forte: Math.random() < 0.18 };
    });
  }

  function desenhar(t: number) {
    ctx!.clearRect(0, 0, largura, altura);
    for (const p of particulas) {
      // deriva lenta em volta da posição de origem
      const alvoX = p.bx + Math.sin(t / 2600 + p.fase) * 10;
      const alvoY = p.by + Math.cos(t / 3100 + p.fase) * 8;
      const emp = repulsao(p.x, p.y, cursor.x, cursor.y, 140, 3.2);
      p.vx = (p.vx + (alvoX - p.x) * 0.02 + emp.x) * 0.88;
      p.vy = (p.vy + (alvoY - p.y) * 0.02 + emp.y) * 0.88;
      p.x += p.vx;
      p.y += p.vy;
      ctx!.globalAlpha = p.forte ? 0.95 : 0.55;
      ctx!.fillStyle = p.forte ? cor : corFraca;
      ctx!.beginPath();
      ctx!.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx!.fill();
    }
  }

  function laco(t: number) {
    if (!visivel || document.hidden) {
      quadro = 0;
      return;
    }
    desenhar(t);
    quadro = requestAnimationFrame(laco);
  }
  const continuar = () => {
    if (!quadro && visivel && !document.hidden) quadro = requestAnimationFrame(laco);
  };

  montar();
  canvas.classList.add('ativo');
  new IntersectionObserver(([e]) => {
    visivel = e.isIntersecting;
    continuar();
  }).observe(canvas);
  document.addEventListener('visibilitychange', continuar);
  let espera = 0;
  new ResizeObserver(() => {
    clearTimeout(espera);
    espera = window.setTimeout(montar, 150);
  }).observe(area);
  area.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    cursor.x = e.clientX - r.left;
    cursor.y = e.clientY - r.top;
  }, { passive: true });
  area.addEventListener('pointerleave', () => {
    cursor.x = cursor.y = -9999;
  });
  menosMovimento.addEventListener('change', () => {
    if (menosMovimento.matches) {
      visivel = false;
      ctx.clearRect(0, 0, largura, altura);
    }
  });
  continuar();
}

iniciarRevelar();
iniciarContagem();
iniciarRolagem();
iniciarBrilho();
iniciarParticulas();
