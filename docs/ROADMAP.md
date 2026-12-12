# Roadmap

## ✅ Fase 1 — Fundação (feito)

- Estrutura Astro + TypeScript + Vitest
- 15 investimentos com ficha padronizada (risco, prazo, liquidez, garantia, IR, vale a pena)
- Catálogo com filtros, página de comparação, glossário
- Simuladores: juros compostos e comparador de renda fixa (IR + IOF)
- Questionário de perfil de investidor
- 4 guias introdutórios

## Fase 2 — Dados reais

- [x] Indicadores reais (Selic, CDI, IPCA, TR) do SGS do Banco Central, com data e fonte na página de simuladores
- [x] Remover o aviso de "valores ilustrativos"
- [x] Fontes oficiais (leis, normas, órgãos) listadas em cada página de investimento e guia
- [ ] Buscar os indicadores automaticamente na API do SGS no build

## Fase 3 — Mais conteúdo

- [ ] Investimentos: LC, LIG, Tesouro Renda+ e Educa+ em páginas próprias, COE, fundos de previdência, ouro, dólar,
      investimento direto no exterior
- [ ] Guias: como escolher corretora, como declarar investimentos no IR, diversificação, como ler um prospecto,
      como identificar golpes
- [ ] Mais simuladores: aposentadoria (quanto preciso juntar), PGBL × VGBL, Tesouro IPCA+, ações com DARF

## Fase 4 — Qualidade e alcance

- [ ] Busca global no site
- [ ] Sitemap (`@astrojs/sitemap`) e dados estruturados (FAQ/Article)
- [ ] Imagens Open Graph por página
- [ ] Testes end-to-end (Playwright) dos simuladores e filtros
- [ ] Auditoria de acessibilidade (axe) e Lighthouse no CI
- [ ] Revisão do conteúdo por profissional certificado (CFP/CEA)

## Fase 5 — Publicação (pedir aprovação antes)

- [ ] Criar repositório no GitHub
- [ ] Definir domínio e atualizar `site` em `astro.config.mjs`
- [ ] Deploy (Vercel, Netlify ou GitHub Pages) e CI com testes + build
