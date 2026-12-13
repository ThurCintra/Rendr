// Baixa dados oficiais e grava em src/data/gerado/*.json.
// Uso: node scripts/atualizar-dados.mjs
// Fontes:
//   - Banco Central (SGS): IPCA (433), Selic no mês (4390), CDI no mês (4391),
//     poupança: depósitos até 03/05/2012 (25) e a partir de 04/05/2012 (195)
//   - B3: Ibovespa, fechamento diário (estatísticas históricas do índice)
//   - Banco Central (IF.data): cadastro de instituições e conglomerados prudenciais
import { mkdir, writeFile } from 'node:fs/promises';

const INICIO = { ano: 1995, mes: 1 };
const hoje = new Date();
// Último mês completo: o mês anterior ao atual.
const fim = new Date(Date.UTC(hoje.getUTCFullYear(), hoje.getUTCMonth() - 1, 1));
const FIM = { ano: fim.getUTCFullYear(), mes: fim.getUTCMonth() + 1 };
const chaveMes = (ano, mes) => `${ano}-${String(mes).padStart(2, '0')}`;

const meses = [];
for (let a = INICIO.ano, m = INICIO.mes; a < FIM.ano || (a === FIM.ano && m <= FIM.mes); m === 12 ? (a++, (m = 1)) : m++) {
  meses.push(chaveMes(a, m));
}

async function json(url, tentativas = 4) {
  for (let i = 1; ; i++) {
    try {
      const r = await fetch(url, { headers: { 'User-Agent': 'howtoinvest-atualizador' } });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return await r.json();
    } catch (e) {
      if (i >= tentativas) throw new Error(`${url}: ${e.message}`);
      await new Promise((ok) => setTimeout(ok, 1000 * i));
    }
  }
}

const sgsUrl = (codigo, de, ate) =>
  `https://api.bcb.gov.br/dados/serie/bcdata.sgs.${codigo}/dados?formato=json&dataInicial=${de}&dataFinal=${ate}`;
const dataBr = (ano, mes, dia) => `${String(dia).padStart(2, '0')}/${String(mes).padStart(2, '0')}/${ano}`;

/** Série mensal do SGS: { 'AAAA-MM': taxa decimal no mês }. */
async function sgsMensal(codigo) {
  const dados = await json(sgsUrl(codigo, dataBr(INICIO.ano, INICIO.mes, 1), dataBr(FIM.ano, FIM.mes, 28)));
  const saida = {};
  for (const { data, valor } of dados) {
    const [, mes, ano] = data.split('/');
    saida[chaveMes(Number(ano), Number(mes))] = Number(valor) / 100;
  }
  return saida;
}

/** Poupança: rentabilidade dos depósitos com aniversário no dia 1º de cada mês (séries diárias, consultadas em janelas de 2 anos). */
async function sgsPoupanca(codigo) {
  const saida = {};
  for (let a = INICIO.ano; a <= FIM.ano; a += 2) {
    const ateAno = Math.min(a + 1, FIM.ano);
    const dados = await json(sgsUrl(codigo, dataBr(a, 1, 1), dataBr(ateAno, 12, 31)));
    for (const { data, valor } of dados) {
      const [dia, mes, ano] = data.split('/');
      const k = chaveMes(Number(ano), Number(mes));
      if (dia === '01' && meses.includes(k)) saida[k] = Number(valor) / 100;
    }
  }
  return saida;
}

/** Ibovespa: fechamento do último pregão de cada mês, a partir de dez/1994. */
async function ibovespa() {
  const fechamento = {};
  for (let ano = INICIO.ano - 1; ano <= FIM.ano; ano++) {
    const param = Buffer.from(JSON.stringify({ index: 'IBOV', language: 'pt-br', year: String(ano) })).toString('base64');
    const d = await json(`https://sistemaswebb3-listados.b3.com.br/indexStatisticsProxy/IndexCall/GetPortfolioDay/${param}`);
    for (let mes = 1; mes <= 12; mes++) {
      const valores = d.results
        .map((r) => r[`rateValue${mes}`])
        .filter((v) => v)
        .map((v) => Number(v.replace(/\./g, '').replace(',', '.')));
      if (valores.length) fechamento[chaveMes(ano, mes)] = valores.at(-1);
    }
  }
  const variacao = {};
  let anterior = fechamento[chaveMes(INICIO.ano - 1, 12)];
  for (const k of meses) {
    if (fechamento[k] && anterior) variacao[k] = fechamento[k] / anterior - 1;
    anterior = fechamento[k] ?? anterior;
  }
  return { variacao, fechamento };
}

/** Instituições associáveis ao FGC no cadastro do IF.data, com o conglomerado prudencial. */
async function conglomerados() {
  const segmentosFGC = [
    'Banco Múltiplo', 'Banco Comercial', 'Banco de Investimento', 'Banco de Desenvolvimento',
    'Caixa Econômica Federal', 'Banco do Brasil - Banco Múltiplo', 'Sociedade de Crédito, Financiamento e Investimento',
    'Sociedade de Crédito Imobiliário', 'Companhia Hipotecária', 'Associação de Poupança e Empréstimo',
    'Caixa Econômica Estadual', 'Banco Comercial Estrangeiro - Filial no país', 'Banco de Câmbio',
  ];
  let anoMes = FIM.ano * 100 + FIM.mes;
  for (let i = 0; i < 12; i++) {
    const url = `https://olinda.bcb.gov.br/olinda/servico/IFDATA/versao/v1/odata/IfDataCadastro(AnoMes=@AnoMes)?@AnoMes=${anoMes}&$format=json`;
    const { value } = await json(url);
    if (value?.length) {
      const porCnpj = new Map(value.map((x) => [x.CodInst, x.NomeInstituicao]));
      const lista = value
        .filter((x) => x.Situacao === 'A' && segmentosFGC.includes(x.SegmentoTb))
        .map((x) => ({
          nome: x.NomeInstituicao.trim(),
          cnpj: x.CodInst,
          segmento: x.SegmentoTb,
          conglomerado: x.CodConglomeradoPrudencial ?? `I${x.CodInst}`,
          lider: x.CnpjInstituicaoLider ? (porCnpj.get(x.CnpjInstituicaoLider) ?? null) : null,
        }))
        .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
      return { referencia: String(anoMes), lista };
    }
    anoMes = anoMes % 100 === 1 ? anoMes - 89 : anoMes - 1;
  }
  throw new Error('IF.data sem dados nos últimos 12 meses');
}

// Sequencial, para não sobrecarregar as APIs.
const ipca = await sgsMensal(433);
const selic = await sgsMensal(4390);
const cdi = await sgsMensal(4391);
const poupancaAntiga = await sgsPoupanca(25);
const poupancaNova = await sgsPoupanca(195);
const ibov = await ibovespa();
const cong = await conglomerados();

const consultadoEm = new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' });
const arredondar = (v) => (v == null ? null : Math.round(v * 1e8) / 1e8);
const serie = (s) => meses.map((k) => arredondar(s[k]));
await mkdir('src/data/gerado', { recursive: true });

await writeFile(
  'src/data/gerado/series-mensais.json',
  JSON.stringify(
    {
      consultadoEm,
      meses,
      fontes: {
        ipca: 'Banco Central do Brasil, SGS 433 (IPCA, variação mensal, IBGE)',
        selic: 'Banco Central do Brasil, SGS 4390 (Selic acumulada no mês)',
        cdi: 'Banco Central do Brasil, SGS 4391 (CDI acumulado no mês)',
        poupancaAntiga: 'Banco Central do Brasil, SGS 25 (poupança, depósitos até 03/05/2012, aniversário no dia 1º)',
        poupancaNova: 'Banco Central do Brasil, SGS 195 (poupança, depósitos a partir de 04/05/2012, aniversário no dia 1º)',
        ibovespa: 'B3, estatísticas históricas do Ibovespa (fechamento do último pregão de cada mês)',
      },
      series: {
        ipca: serie(ipca),
        selic: serie(selic),
        cdi: serie(cdi),
        poupancaAntiga: serie(poupancaAntiga),
        poupancaNova: serie(poupancaNova),
        ibovespa: serie(ibov.variacao),
      },
    },
    null,
    0,
  ) + '\n',
);

await writeFile(
  'src/data/gerado/conglomerados.json',
  JSON.stringify(
    {
      consultadoEm,
      referencia: cong.referencia,
      fonte: 'Banco Central do Brasil, IF.data — cadastro de instituições (conglomerado prudencial)',
      instituicoes: cong.lista,
    },
    null,
    0,
  ) + '\n',
);

const faltando = Object.entries({ ipca, selic, cdi, ibov: ibov.variacao })
  .map(([n, s]) => [n, meses.filter((k) => s[k] == null).length])
  .filter(([, q]) => q);
console.log(`Meses: ${meses[0]} a ${meses.at(-1)} (${meses.length})`);
console.log(`Instituições FGC: ${cong.lista.length} (IF.data ${cong.referencia})`);
if (faltando.length) console.log('Meses sem dado:', faltando);
