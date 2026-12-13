# HowToInvest

Site educativo que ensina a investir no Brasil: explica cada tipo de investimento, como funciona por aqui, se vale a
pena, se é de curto ou longo prazo, qual o risco, a liquidez, a garantia e o Imposto de Renda.

Construído com [Astro](https://astro.build) (site estático), TypeScript e Vitest. Sem banco de dados nem backend.
Os indicadores e as séries históricas são dados oficiais (Banco Central, B3, FGC), com a fonte citada em cada página.

## Funcionalidades

| Página | O que faz |
|---|---|
| `/` | Início com indicadores oficiais, trilha, ferramentas e destaques |
| `/comecar` | Trilha “Por onde começar” em 4 etapas: planejar, entender, escolher, acompanhar |
| `/investimentos` | Catálogo de 15 investimentos com filtros (categoria, risco, prazo, nível, FGC, isenção de IR) |
| `/investimentos/<id>` | Ficha completa com selos de risco e de nível, impostos e fontes |
| `/comparar` | Tabela comparativa; marque 2 ou mais para comparar só esses |
| `/simuladores` | Juros compostos e comparador de renda fixa, ambos com rendimento real (descontado o IPCA) |
| `/ferramentas` | Catálogo das ferramentas abaixo |
| `/ferramentas/golpe` | Checklist “Isso é golpe?” (7 perguntas, sinal verde/amarelo/vermelho, links para CVM e BC) |
| `/ferramentas/ir-regressivo` | Tabela do IR regressivo e equivalência LCI/LCA → CDB |
| `/ferramentas/reserva-de-emergencia` | Calculadora de reserva de emergência |
| `/ferramentas/pix-ou-parcelado` | À vista no Pix ou parcelado? |
| `/ferramentas/dobrar-e-primeiro-milhao` | Tempo para dobrar e para o primeiro milhão |
| `/ferramentas/objetivo` | Quanto guardar por mês para chegar a um objetivo |
| `/ferramentas/fgc` | Cobertura do FGC somando instituições do mesmo conglomerado (IF.data do BC) |
| `/ferramentas/quanto-valeria` | Valor corrigido por IPCA, Selic, CDI ou poupança entre duas datas (SGS, desde 1995) |
| `/ferramentas/independencia-financeira` | Independência financeira pela regra dos 4%, com os limites da regra |
| `/ferramentas/pessoas-parecidas` | O que os dados públicos da B3 mostram por idade e gênero (e o que não mostram) |
| `/ferramentas/carteira-ficticia` | Carteira de mentira com CDI, poupança e Ibovespa históricos |
| `/assistente` | Assistente que responde só com trechos do site e recusa pedidos de recomendação |
| `/perfil` | Questionário de perfil de investidor com exemplo de carteira |
| `/guias` | Guias com selo de nível e miniquiz no fim |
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
npm run dados     # baixa de novo as séries do BC/B3, o cadastro do IF.data e os dados do painel (IFIX, PTAX, Tesouro)
```

## Estrutura

```
src/
  content/
    investimentos/   # um .md por investimento (frontmatter validado pelo schema)
    guias/           # guias em Markdown
  content.config.ts  # schema das coleções de conteúdo
  data/
    indicadores.ts   # Selic, CDI, IPCA e TR oficiais, com data de referência e série do SGS
    gerado/          # séries mensais e conglomerados baixados por scripts/atualizar-dados.mjs
    investidores-b3.ts  # números do estudo da B3 sobre pessoas físicas (com página)
    ferramentas.ts   # catálogo das ferramentas e etapas da trilha
    fontes.ts        # links oficiais reutilizados
    glossario.ts
  lib/
    impostos.ts      # IR regressivo, IOF, previdência
    calculadoras.ts  # reserva, Pix × parcelado, metas, FGC, séries históricas, carteira
    golpe.ts         # perguntas e avaliação do checklist de golpe
    assistente.ts    # busca no conteúdo e detecção de pedidos de recomendação
    simulador.ts     # juros compostos, renda fixa, poupança, taxa real
    perfil.ts        # questionário de perfil e alocações de exemplo
    taxonomia.ts     # categorias, riscos, prazos, liquidez
    formatar.ts      # moeda, percentual, leitura de números pt-BR
  components/        # cabeçalho, rodapé, selos, cartões, simuladores
  layouts/           # Base e Ferramenta
  styles/global.css  # sistema visual (cores, tipografia, componentes)
  pages/             # rotas do site
scripts/             # atualizar-dados.mjs e atualizar-painel.mjs
tests/               # testes Vitest das regras em src/lib
docs/                # roadmap e guia de conteúdo
```

## Atualizar os dados

- Indicadores do dia (Selic, CDI, IPCA, TR): edite `src/data/indicadores.ts` com os valores do SGS do Banco Central.
- Séries históricas e conglomerados: `npm run dados` e confira o resumo impresso no terminal.

## Conteúdo

Veja [docs/CONTEUDO.md](docs/CONTEUDO.md) para adicionar ou revisar investimentos e guias, e
[docs/ROADMAP.md](docs/ROADMAP.md) para os próximos passos.

## Aviso

Conteúdo exclusivamente educativo. Não é recomendação de investimento.
