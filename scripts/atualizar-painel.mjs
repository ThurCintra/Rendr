// Baixa os dados do painel e grava em src/data/gerado/painel.json.
// Uso: node scripts/atualizar-painel.mjs  (rode depois de atualizar-dados.mjs)
// Fontes:
//   - B3: IFIX, fechamento diário (estatísticas históricas do índice)
//   - Banco Central (PTAX): dólar, cotação de venda do último boletim de cada mês
//   - Tesouro Nacional (Tesouro Transparente): preços (PU) e taxas do Tesouro Direto
import { mkdir, readFile, writeFile } from 'node:fs/promises';

const series = JSON.parse(await readFile('src/data/gerado/series-mensais.json', 'utf8'));
const ultimoMes = series.meses.at(-1); // último mês completo, o mesmo das séries do Banco Central
const [anoFim, mesFim] = ultimoMes.split('-').map(Number);
const chave = (a, m) => `${a}-${String(m).padStart(2, '0')}`;

// Fechamentos de nov do ano retrasado até o último mês (base para 12 meses e para o ano).
const meses = [];
for (let a = anoFim - 1, m = mesFim - 1 || 12; ; ) {
  if (m === 0) { a--; m = 12; }
  meses.push(chave(a, m));
  if (a === anoFim && m === mesFim) break;
  m === 12 ? (a++, (m = 1)) : m++;
}
// garante dezembro do ano anterior (base do acumulado no ano)
const baseAno = chave(anoFim - 1, 12);
if (!meses.includes(baseAno)) meses.unshift(baseAno);
meses.sort();

async function buscar(url, tipo = 'json', tentativas = 4) {
  for (let i = 1; ; i++) {
    try {
      const r = await fetch(url, { headers: { 'User-Agent': 'howtoinvest-atualizador' } });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return tipo === 'json' ? await r.json() : await r.text();
    } catch (e) {
      if (i >= tentativas) throw new Error(`${url}: ${e.message}`);
      await new Promise((ok) => setTimeout(ok, 1500 * i));
    }
  }
}

/** IFIX: fechamento do último pregão de cada mês. */
async function ifix() {
  const saida = {};
  for (const ano of new Set(meses.map((k) => Number(k.slice(0, 4))))) {
    const param = Buffer.from(JSON.stringify({ index: 'IFIX', language: 'pt-br', year: String(ano) })).toString('base64');
    const d = await buscar(`https://sistemaswebb3-listados.b3.com.br/indexStatisticsProxy/IndexCall/GetPortfolioDay/${param}`);
    for (let m = 1; m <= 12; m++) {
      const v = d.results.map((r) => r[`rateValue${m}`]).filter(Boolean).map((x) => Number(x.replace(/\./g, '').replace(',', '.')));
      if (v.length) saida[chave(ano, m)] = v.at(-1);
    }
  }
  return saida;
}

/** Dólar PTAX (venda): último boletim de cada mês. */
async function dolar() {
  const [a0, m0] = meses[0].split('-');
  const ini = `'${m0}-01-${a0}'`;
  const fim = `'${String(mesFim).padStart(2, '0')}-28-${anoFim}'`;
  const ultimoDia = new Date(Date.UTC(anoFim, mesFim, 0)).getUTCDate();
  const fimReal = fim.replace('-28-', `-${ultimoDia}-`);
  const url = `https://olinda.bcb.gov.br/olinda/servico/PTAX/versao/v1/odata/CotacaoDolarPeriodo(dataInicial=@dataInicial,dataFinalCotacao=@dataFinalCotacao)?@dataInicial=${ini}&@dataFinalCotacao=${fimReal}&$format=json&$orderby=dataHoraCotacao`;
  const { value } = await buscar(url);
  const saida = {};
  for (const c of value) saida[c.dataHoraCotacao.slice(0, 7)] = c.cotacaoVenda; // em ordem: fica o último do mês
  return saida;
}

/** Tesouro Direto: PU de venda (resgate) no último dia de cada mês e taxas mais recentes. */
const TITULOS = {
  tesouroSelic: { tipo: 'Tesouro Selic', vencimento: '01/03/2029' },
  tesouroPrefixado: { tipo: 'Tesouro Prefixado', vencimento: '01/01/2029' },
  tesouroIpca: { tipo: 'Tesouro IPCA+', vencimento: '15/05/2035' },
};
async function tesouro() {
  const csv = await buscar(
    'https://www.tesourotransparente.gov.br/ckan/dataset/df56aa42-484a-4a59-8184-7676580c81e3/resource/796d2059-14e9-44e3-80c9-2d9e30b405c1/download/precotaxatesourodireto.csv',
    'texto',
  );
  const num = (s) => Number(s.replace(/\./g, '').replace(',', '.'));
  const saida = {};
  for (const [id, t] of Object.entries(TITULOS)) saida[id] = { ...t, fechamentos: {}, datas: {}, taxaCompra: null, dataTaxa: null };
  for (const linha of csv.split(/\r?\n/).slice(1)) {
    const c = linha.split(';');
    if (c.length < 8) continue;
    const [tipo, venc, base] = c;
    for (const s of Object.values(saida)) {
      if (s.tipo !== tipo || s.vencimento !== venc) continue;
      const iso = `${base.slice(6)}-${base.slice(3, 5)}-${base.slice(0, 2)}`;
      const k = iso.slice(0, 7);
      if (meses.includes(k) && (!s.datas[k] || iso > s.datas[k])) {
        s.datas[k] = iso;
        s.fechamentos[k] = num(c[6]); // PU Venda Manhã: quanto o Tesouro paga na venda antecipada
      }
      if (!s.dataTaxa || iso > s.dataTaxa) {
        s.dataTaxa = iso;
        s.taxaCompra = num(c[3]) / 100; // taxa para quem compra hoje (a.a.)
      }
    }
  }
  return saida;
}

const [ifixDados, dolarDados, tesouroDados] = [await ifix(), await dolar(), await tesouro()];
const consultadoEm = new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' });
const fechamentos = (o) => Object.fromEntries(meses.map((k) => [k, o[k] ?? null]));

const painel = {
  consultadoEm,
  ultimoMes,
  meses,
  niveis: {
    ifix: fechamentos(ifixDados),
    dolar: fechamentos(dolarDados),
    tesouroSelic: fechamentos(tesouroDados.tesouroSelic.fechamentos),
    tesouroPrefixado: fechamentos(tesouroDados.tesouroPrefixado.fechamentos),
    tesouroIpca: fechamentos(tesouroDados.tesouroIpca.fechamentos),
  },
  titulos: Object.fromEntries(
    Object.entries(tesouroDados).map(([id, t]) => [id, { tipo: t.tipo, vencimento: t.vencimento, taxaCompra: t.taxaCompra, dataTaxa: t.dataTaxa }]),
  ),
  fontes: {
    ifix: 'B3, estatísticas históricas do IFIX (fechamento do último pregão do mês)',
    dolar: 'Banco Central do Brasil, PTAX (cotação de venda do último boletim do mês)',
    tesouro: 'Tesouro Nacional, Tesouro Transparente — preços e taxas dos títulos do Tesouro Direto (PU de venda, manhã)',
  },
};

await mkdir('src/data/gerado', { recursive: true });
await writeFile('src/data/gerado/painel.json', JSON.stringify(painel, null, 1) + '\n');
const faltando = Object.entries(painel.niveis).flatMap(([n, v]) => Object.entries(v).filter(([, x]) => x === null).map(([k]) => `${n} ${k}`));
console.log(`Painel: ${meses[0]} a ${ultimoMes}`);
console.log('Taxas do Tesouro:', Object.values(painel.titulos).map((t) => `${t.tipo} ${t.vencimento}: ${(t.taxaCompra * 100).toFixed(2)}% (${t.dataTaxa})`).join('; '));
if (faltando.length) console.log('Sem dado:', faltando.join(', '));
