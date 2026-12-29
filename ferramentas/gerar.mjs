/* Escreve os HTML e o sitemap.xml a partir de modelos.mjs, textos/, legais/ e empresa.json. Sem dependências:
     node ferramentas/gerar.mjs              exige os dados da empresa preenchidos
     node ferramentas/gerar.mjs --rascunho   aceita dados vazios e mostra os marcadores; não publique */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE, IDIOMAS, LEGAIS, caminho, inicio, app, naoAchada, legal } from './modelos.mjs';
import { converte } from './markdown.mjs';

/** Data que vai no <lastmod>; troque quando o conteúdo mudar. */
const DATA = '2026-12-29';

const repo = join(dirname(fileURLToPath(import.meta.url)), '..');
const ler = (arquivo) => readFileSync(join(repo, arquivo), 'utf8');
/* Fim de linha CRLF, como o resto do repositório no Windows; o git guarda em LF. */
const gravar = (arquivo, texto) => {
  mkdirSync(dirname(join(repo, arquivo)), { recursive: true });
  writeFileSync(join(repo, arquivo), texto.replace(/\r?\n/g, '\r\n'));
};

const textos = Object.fromEntries(IDIOMAS.map((i) => [i.codigo, JSON.parse(ler(`ferramentas/textos/${i.codigo}.json`))]));
const logo = ler('assets/brand/expedire-nome.svg').match(/ d="([^"]+)"/)[1];
const empresa = JSON.parse(ler('ferramentas/empresa.json'));
const comum = (i) => ({ t: textos[i.codigo], i, textos, logo, empresa });

const rascunho = process.argv.includes('--rascunho');
// Nome, CNPJ e endereço podem faltar enquanto não há venda: os trechos entre {{ }} dos textos legais somem.
const vazios = ['data'].filter((chave) => !String(empresa[chave] ?? '').trim());
if (vazios.length && !rascunho) {
  console.error(`Nada foi gerado: falta preencher ${vazios.join(', ')} em ferramentas/empresa.json.\nPara ver o site com os marcadores (sem publicar): node ferramentas/gerar.mjs --rascunho`);
  process.exit(1);
}
if (empresa.data && !(/^\d{4}-\d{2}-\d{2}$/.test(empresa.data) && !Number.isNaN(Date.parse(empresa.data)))) {
  console.error('Nada foi gerado: a data em ferramentas/empresa.json precisa estar como AAAA-MM-DD.');
  process.exit(1);
}

for (const i of IDIOMAS) {
  gravar(`.${caminho('inicio', i)}index.html`, inicio(comum(i)));
  gravar(`.${caminho('app', i)}index.html`, app(comum(i)));
}
gravar('404.html', naoAchada(comum(IDIOMAS[0])));

/** Um trecho {{ }} só fica quando o dado do marcador dentro dele está preenchido; um pode conter outros. */
const opcionais = (md, marcadores) => {
  const resolve = (_, trecho) => {
    const chave = Object.keys(marcadores).find((k) => trecho.includes(marcadores[k]));
    if (!chave) throw new Error(`trecho opcional sem marcador: ${trecho}`);
    return empresa[chave] ? trecho : '';
  };
  while (/\{\{[^{}]*\}\}/.test(md)) md = md.replace(/\{\{([^{}]*)\}\}/g, resolve);
  return md;
};

for (const [tipo, caminhos] of Object.entries(LEGAIS)) {
  for (const i of IDIOMAS) {
    const fonte = `ferramentas/legais/${tipo}.${i.codigo}.md`;
    gravar(`.${caminhos[i.codigo]}index.html`, legal(comum(i), tipo, converte(opcionais(ler(fonte), textos[i.codigo].marcadores), fonte)));
  }
}

/* Sitemap: cada endereço lista todos os idiomas dele. */
const grupo = (porIdioma, padrao) => {
  const links = [...porIdioma, ['x-default', padrao]].map(([l, u]) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${SITE}${u}"/>`).join('\n');
  return porIdioma.map(([, u]) => `  <url>\n    <loc>${SITE}${u}</loc>\n    <lastmod>${DATA}</lastmod>\n${links}\n  </url>`);
};
const urls = [
  ...['inicio', 'app'].flatMap((tipo) => grupo(IDIOMAS.map((i) => [i.codigo, caminho(tipo, i)]), caminho(tipo, IDIOMAS[1]))),
  ...Object.keys(LEGAIS).flatMap((tipo) => grupo(IDIOMAS.map((i) => [i.codigo, caminho(tipo, i)]), caminho(tipo, IDIOMAS[1]))),
];
gravar('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`);
console.log(`${urls.length + 1} páginas e sitemap gerados${vazios.length ? ` (RASCUNHO: falta ${vazios.join(', ')}; não publique)` : ''}.`);
