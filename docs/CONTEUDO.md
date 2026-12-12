# Guia de conteúdo

## Adicionar um investimento

1. Crie `src/content/investimentos/<id>.md` (o nome do arquivo vira a URL `/investimentos/<id>`).
2. Preencha o frontmatter. O schema em `src/content.config.ts` valida tudo no build — campos faltando ou valores
   inválidos fazem o build falhar com a mensagem do erro.
3. Escreva o corpo em Markdown com, no mínimo: **Como funciona**, **Como investir** ou **Tipos**, e **Riscos/Cuidados**.

Campos principais:

| Campo | Valores | Observação |
|---|---|---|
| `categoria` | `renda-fixa`, `renda-variavel`, `fundos`, `previdencia`, `alternativos` | |
| `risco` | `baixo`, `medio`, `alto` | Critérios em `/sobre` |
| `prazos` | lista de `curto`, `medio`, `longo` | Horizontes em que faz sentido |
| `liquidez` | `diaria`, `d-mais`, `vencimento`, `baixa` | Detalhe em `liquidezDetalhe` |
| `fgc`, `isentoIR` | `true`/`false` | Usados nos filtros |
| `valeAPena` | texto curto | Veredito honesto, com o "depende de quê" |
| `relacionados` | ids de outros investimentos | Aparecem em "Compare também" |
| `ordem` | número | Ordem de exibição |
| `atualizadoEm` | `AAAA-MM-DD` | Atualize a cada revisão |

## Regras editoriais

- Português claro, frases curtas, sem jargão sem explicação (se usar, adicione ao glossário).
- Nunca recomendar produto, instituição ou ativo específico.
- Tudo que envolve lei ou imposto deve citar a regra e ser revisado periodicamente; quando houver mudança em discussão,
  diga isso explicitamente.
- Não publicar taxas "atuais" no texto: elas ficam só em `src/data/indicadores.ts`.

## Checklist de revisão periódica

- [ ] `src/data/indicadores.ts` com Selic, CDI, IPCA e TR atuais (e `ilustrativo: false`)
- [ ] Tributação de LCI/LCA, CRI/CRA, dividendos, JCP e criptoativos
- [ ] Limites do FGC
- [ ] Carência mínima de LCI/LCA (CMN)
- [ ] Custódia da B3 no Tesouro Direto
- [ ] `atualizadoEm` das páginas revisadas
