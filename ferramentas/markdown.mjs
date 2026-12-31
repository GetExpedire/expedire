/* Converte só o que os textos legais usam: "#", "##" (com {#ancora} opcional no fim), parágrafos, listas com "-", **negrito** e [links](url).
   Qualquer outra marcação faz o gerador parar, em vez de sair errada na página. */
import { SITE } from './modelos.mjs';

const escapa = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function linha(texto) {
  return escapa(texto)
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, rotulo, url) => `<a href="${url.startsWith(SITE + '/') ? url.slice(SITE.length) : url}">${rotulo}</a>`)
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/contato@expedire\.com\.br/g, '<a href="mailto:$&">$&</a>');
}

/** Devolve o título, a linha da data (primeiro parágrafo) e o corpo em HTML. */
export function converte(markdown, arquivo) {
  const blocos = markdown.replace(/\r\n/g, '\n').trim().split(/\n{2,}/);
  const titulo = blocos.shift()?.match(/^# [^:：]+?\s*[:：]\s*(.+)$/)?.[1];
  const data = blocos.shift();
  if (!titulo || !data) throw new Error(`${arquivo}: falta o título "# Nome do app: ..." ou a linha da data.`);
  const corpo = blocos.map((bloco) => {
    const linhas = bloco.split('\n');
    if (linhas.length === 1 && bloco.startsWith('## ')) {
      const [, titulo2, ancora] = bloco.match(/^## (.+?)(?: \{#([a-z0-9-]+)\})?$/);
      return `\n<h2${ancora ? ` id="${ancora}"` : ''}>${linha(titulo2)}</h2>`;
    }
    if (linhas.every((l) => l.startsWith('- '))) return `<ul>\n${linhas.map((l) => `<li>${linha(l.slice(2))}</li>`).join('\n')}\n</ul>`;
    if (linhas.length > 1 || /^(#|\s|\d+\.\s|>|\||\*\s|\`)/.test(bloco)) throw new Error(`${arquivo}: marcação que o conversor não conhece em "${bloco.slice(0, 60)}".`);
    return `<p>${linha(bloco)}</p>`;
  });
  return { titulo, data: escapa(data), corpo: corpo.join('\n').trim() };
}
