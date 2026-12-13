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

## Perfil e sugestão por tipo (`/perfil`)

- Perguntas, travas de adequação e sugestões ficam em `src/lib/perfil.ts`, com testes em `tests/perfil.test.ts`.
- Sugira só **tipos** de investimento (com link para a página do tipo). Nunca ações, fundos, títulos, emissores ou
  instituições específicas: isso é consultoria ou análise e exige registro na CVM (Resoluções CVM 19 e 20/2021).
- Toda sugestão cita fontes de `src/data/fontes.ts` (CVM, ANBIMA, Tesouro Direto, Banco Central). As faixas são
  ilustração do Rendr; o texto deve dizer isso.
- O aviso `AvisoRecomendacao.astro` aparece antes do teste e junto do resultado. Não remova.

## Privacidade (LGPD)

- Nada que a pessoa digita sai do navegador. Não adicione cadastro, cookies, analytics, fontes ou scripts de outros
  domínios sem atualizar antes `/privacidade` (`src/pages/privacidade.astro`) e a data em `src/data/site.ts`.
- Dados no `localStorage` usam o prefixo `rendr:` (o botão de apagar da política depende disso) e guardam o mínimo.
- Preencha `contatoPrivacidade` em `src/data/site.ts` antes de publicar.

## Checklist de revisão periódica

- [ ] `src/data/indicadores.ts` com Selic (meta e efetiva), CDI, IPCA e TR atuais, `referencia` e `atualizadoEm`
- [ ] Tributação de LCI/LCA, CRI/CRA, dividendos (Lei 15.270/2025), JCP (LC 224/2025) e criptoativos
- [ ] Limites do FGC
- [ ] Prazo mínimo de LCI/LCA (CMN — hoje Res. 5.215/2025)
- [ ] Ciclo de liquidação da B3 (D+2; previsão de D+1 em 2028)
- [ ] Custódia da B3 no Tesouro Direto
- [ ] Resolução CVM 30 (suitability) e páginas da ANBIMA citadas no perfil
- [ ] `atualizadoEm` das páginas revisadas
