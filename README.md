# HowToInvest

Site educativo que ensina a investir no Brasil: explica cada tipo de investimento, como funciona por aqui, se vale a
pena, se é de curto ou longo prazo, qual o risco, a liquidez, a garantia e o Imposto de Renda.

Construído com [Astro](https://astro.build) (site estático), TypeScript e Vitest. Sem banco de dados nem backend.

## Funcionalidades

| Página | O que faz |
|---|---|
| `/` | Início com roteiro de primeiros passos e destaques |
| `/investimentos` | Catálogo de 15 investimentos com filtros (categoria, risco, prazo, FGC, isenção de IR) |
| `/investimentos/<id>` | Ficha completa: como funciona, vale a pena?, vantagens, desvantagens, impostos |
| `/comparar` | Tabela comparativa; marque 2 ou mais para comparar só esses |
| `/simuladores` | Juros compostos (com gráfico e valor real) e comparador de renda fixa com IR/IOF |
| `/perfil` | Questionário de perfil de investidor com exemplo de carteira |
| `/guias` | Guias passo a passo (primeiros passos, reserva, impostos, RF × RV) |
| `/glossario` | Glossário pesquisável |
| `/sobre` | Metodologia, fontes oficiais e aviso legal |

## Como rodar

Requer Node.js 22.12 ou superior.

```bash
npm install
npm run dev       # servidor local em http://localhost:4321
npm test          # testes das regras de cálculo
npm run check     # verificação de tipos
npm run build     # gera o site estático em dist/
npm run preview   # serve o build localmente
```

## Estrutura

```
src/
  content/
    investimentos/   # um .md por investimento (frontmatter validado pelo schema)
    guias/           # guias em Markdown
  content.config.ts  # schema das coleções de conteúdo
  data/
    indicadores.ts   # Selic, CDI, IPCA, TR usados nos simuladores (ATUALIZE antes de publicar)
    glossario.ts
  lib/
    impostos.ts      # IR regressivo, IOF, previdência
    simulador.ts     # juros compostos, renda fixa, poupança, taxa real
    perfil.ts        # questionário de perfil e alocações de exemplo
    taxonomia.ts     # categorias, riscos, prazos, liquidez
    formatar.ts      # moeda, percentual, leitura de números pt-BR
  components/        # cabeçalho, rodapé, selos, cartões, simuladores
  layouts/Base.astro
  pages/             # rotas do site
tests/               # testes Vitest das regras em src/lib
docs/                # roadmap e guia de conteúdo
```

## Conteúdo

Veja [docs/CONTEUDO.md](docs/CONTEUDO.md) para adicionar ou revisar investimentos e guias, e
[docs/ROADMAP.md](docs/ROADMAP.md) para os próximos passos.

## Aviso

Conteúdo exclusivamente educativo. Não é recomendação de investimento.
