# HowToInvest — notas para o Claude

- Site estático Astro 7 + TypeScript; todo o texto do site e do código é em português do Brasil.
- Conteúdo em `src/content/` (schema em `src/content.config.ts`); regras de cálculo em `src/lib/` com testes em `tests/`.
- Ao mudar qualquer regra de imposto/cálculo, atualize os testes. Antes de concluir: `npm test`, `npm run check`, `npm run build`.
- Indicadores (Selic, CDI, IPCA, TR) só em `src/data/indicadores.ts`; não escreva taxas atuais no texto.
- Conteúdo é educativo: nunca recomendar produtos, instituições ou ativos específicos. Siga `docs/CONTEUDO.md`.
- Não criar repositório remoto, fazer push nem publicar/deploy sem aprovação explícita do usuário.
