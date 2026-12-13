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
| `fontes` | lista de `{ titulo, url }` | Fontes oficiais (lei, norma, órgão) de cada dado da página |
| `nivel` | `basico`, `intermediario` ou `avancado` | Conhecimento necessário para entender o conteúdo (não é o risco). Também vale para guias |

Guias aceitam ainda `quiz`: de 3 a 5 itens `{ pergunta, opcoes, correta, explicacao }`, em que `correta` é o índice
(a partir de 0) da opção certa. As perguntas devem ser respondíveis só com o texto do guia.
| `atualizadoEm` | `AAAA-MM-DD` | Atualize a cada revisão |

## Regras editoriais

- Português claro, frases curtas, sem jargão sem explicação (se usar, adicione ao glossário).
- Nunca recomendar produto, instituição ou ativo específico.
- Tudo que envolve lei ou imposto deve citar a regra e ser revisado periodicamente; quando houver mudança em discussão,
  diga isso explicitamente.
- Não publicar taxas "atuais" no texto: elas ficam só em `src/data/indicadores.ts`, com série do SGS, data de referência e fonte.
- Todo dado factual (alíquota, limite, prazo) precisa de fonte oficial em `fontes`: Banco Central/CMN, Tesouro Nacional, Receita Federal, FGC, CVM, B3 ou o texto da lei no Planalto.

## Checklist de revisão periódica

- [ ] `src/data/indicadores.ts` com Selic (meta e efetiva), CDI, IPCA e TR atuais, `referencia` e `atualizadoEm`
- [ ] Tributação de LCI/LCA, CRI/CRA, dividendos (Lei 15.270/2025), JCP (LC 224/2025) e criptoativos
- [ ] Limites do FGC
- [ ] Prazo mínimo de LCI/LCA (CMN — hoje Res. 5.215/2025)
- [ ] Ciclo de liquidação da B3 (D+2; previsão de D+1 em 2028)
- [ ] Custódia da B3 no Tesouro Direto
- [ ] `atualizadoEm` das páginas revisadas
