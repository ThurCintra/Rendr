const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const pct = new Intl.NumberFormat('pt-BR', { style: 'percent', minimumFractionDigits: 2, maximumFractionDigits: 2 });
const data = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long', timeZone: 'UTC' });

export const formatarMoeda = (v: number) => moeda.format(v);
export const formatarPercentual = (v: number) => pct.format(v);
export const formatarData = (d: Date) => data.format(d);

/** Lê números digitados no padrão brasileiro ("1.234,56") ou internacional ("1234.56"). */
export function lerNumero(texto: string): number {
  const t = texto.trim().replace(/\s|R\$|%/g, '');
  if (!t) return NaN;
  let normalizado = t;
  if (t.includes(',')) normalizado = t.replace(/\./g, '').replace(',', '.');
  // "10.000" e "1.234.567" são separadores de milhar no padrão brasileiro.
  else if (/^-?\d{1,3}(\.\d{3})+$/.test(t)) normalizado = t.replace(/\./g, '');
  return Number(normalizado);
}

/** "3 anos e 2 meses", "1 mês", "já atingido"; null = mais de 100 anos. */
export function formatarDuracao(meses: number | null): string {
  if (meses === null) return 'mais de 100 anos';
  if (meses <= 0) return 'já atingido';
  const anos = Math.floor(meses / 12);
  const resto = meses % 12;
  const a = anos ? `${anos} ${anos === 1 ? 'ano' : 'anos'}` : '';
  const m = resto ? `${resto} ${resto === 1 ? 'mês' : 'meses'}` : '';
  return [a, m].filter(Boolean).join(' e ');
}
