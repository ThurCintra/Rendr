import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { CATEGORIAS, LIQUIDEZ, NIVEIS, PRAZOS, RISCOS, chaves } from './lib/taxonomia';

/** Fontes oficiais que sustentam os dados da página (leis, normas, órgãos). */
const fontes = z
  .array(z.object({ titulo: z.string(), url: z.url() }))
  .default([]);

const nivel = z.enum(chaves(NIVEIS));

/** Miniquiz do fim do guia: 3 a 5 perguntas de múltipla escolha. */
const quiz = z
  .array(
    z
      .object({
        pergunta: z.string(),
        opcoes: z.array(z.string()).min(2).max(5),
        /** Índice (a partir de 0) da opção correta. */
        correta: z.number().int().min(0),
        explicacao: z.string(),
      })
      .refine((q) => q.correta < q.opcoes.length, { message: 'correta fora das opções' }),
  )
  .min(3)
  .max(5)
  .optional();

const investimentos = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/investimentos' }),
  schema: z.object({
    nome: z.string(),
    resumo: z.string(),
    categoria: z.enum(chaves(CATEGORIAS)),
    risco: z.enum(chaves(RISCOS)),
    nivel,
    /** Horizontes em que o investimento faz sentido. */
    prazos: z.array(z.enum(chaves(PRAZOS))).min(1),
    liquidez: z.enum(chaves(LIQUIDEZ)),
    liquidezDetalhe: z.string(),
    rentabilidade: z.string(),
    garantia: z.string(),
    fgc: z.boolean(),
    tributacao: z.string(),
    isentoIR: z.boolean(),
    investimentoMinimo: z.string(),
    valeAPena: z.string(),
    paraQuem: z.array(z.string()),
    vantagens: z.array(z.string()),
    desvantagens: z.array(z.string()),
    relacionados: z.array(reference('investimentos')).default([]),
    fontes,
    ordem: z.number().default(100),
    atualizadoEm: z.coerce.date(),
  }),
});

const guias = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/guias' }),
  schema: z.object({
    titulo: z.string(),
    resumo: z.string(),
    nivel,
    fontes,
    quiz,
    ordem: z.number().default(100),
    atualizadoEm: z.coerce.date(),
  }),
});

export const collections = { investimentos, guias };
