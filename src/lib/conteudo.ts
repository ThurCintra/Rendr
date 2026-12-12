import { getCollection } from 'astro:content';

export async function investimentosOrdenados() {
  const lista = await getCollection('investimentos');
  return lista.sort((a, b) => a.data.ordem - b.data.ordem || a.data.nome.localeCompare(b.data.nome, 'pt-BR'));
}

export async function guiasOrdenados() {
  const lista = await getCollection('guias');
  return lista.sort((a, b) => a.data.ordem - b.data.ordem);
}
