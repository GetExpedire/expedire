/* Desenha as imagens de compartilhamento (1200×630) de cada idioma em assets/og/.
   Sem dependências, mas precisa do Edge ou do Chrome: node ferramentas/og.mjs
   Outro navegador: NAVEGADOR="caminho" node ferramentas/og.mjs */
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync, readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { IDIOMAS, SITE, foto, imagemOg } from './modelos.mjs';

const repo = join(dirname(fileURLToPath(import.meta.url)), '..');
const textos = Object.fromEntries(IDIOMAS.map((i) => [i.codigo, JSON.parse(readFileSync(join(repo, `ferramentas/textos/${i.codigo}.json`), 'utf8'))]));
const logo = readFileSync(join(repo, 'assets/brand/expedire-nome.svg'), 'utf8').match(/ d="([^"]+)"/)[1];
const NAVEGADOR = process.env.NAVEGADOR ?? 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

const estilo = `
  html, body { display: block; width: 1200px; height: 630px; min-height: 0; margin: 0; overflow: hidden; background: #f6f6f4; color: #111; }
  .caixa { position: absolute; }
  .logo { left: 72px; top: 76px; }
  .dizer { left: 72px; width: 560px; display: flex; flex-direction: column; }
  h1 { margin: 0; font-size: 80px; font-weight: 700; line-height: 1.05; letter-spacing: -0.038em; text-wrap: balance; }
  :lang(hi) h1, :lang(zh) h1 { letter-spacing: 0; }
  :lang(hi) h1 { line-height: 1.3; }
  .bloco { left: 668px; top: 48px; width: 476px; height: 534px; border-radius: 56px; background: #ffc629; overflow: hidden; }
  .col { position: absolute; width: 200px; display: grid; gap: 14px; }
  .bloco .foto, .quatro .foto { --canto: 26px; --etq: 30px; --etq-nome: 17px; }
  .col .foto { height: 250px; aspect-ratio: auto; }
  .tudo { left: 32px; top: 32px; width: 1136px; height: 566px; border-radius: 56px; background: #ffc629; }
  .nome-app { left: 75px; top: 82px; display: flex; align-items: center; gap: 12px; font-size: 40px; font-weight: 700; letter-spacing: -0.02em; }
  .nome-app img { width: 62px; margin-left: -6px; mix-blend-mode: darken; }
  .quatro { left: 682px; top: 54px; display: grid; grid-template-columns: 216px 216px; gap: 14px; }
  .quatro .foto { height: 254px; aspect-ratio: auto; }
`;

function desenho(tipo, i) {
  const t = textos[i.codigo];
  const curto = (f, extra = {}) => foto(t, f, { nomes: t.curtos, ...extra });
  const corpo =
    tipo === 'app'
      ? `<div class="caixa tudo"></div>
<div class="caixa nome-app"><img src="/assets/foto-timer/icone-192.png" alt="">${t.app_nome}</div>
<div class="caixa dizer" style="top:180px;height:310px;justify-content:center"><h1 data-cabe>${t.inicio.frase}</h1></div>
<p class="caixa" style="left:75px;top:506px;margin:0;font-size:28px;font-weight:600;color:#4a3e0c">${t.inicio.embreve}</p>
<div class="caixa quatro">${curto(['maquina', -7]).replace('data-estado="correndo"', 'data-estado="acabou"').replace(/<span class="tempo">[^<]*</, '<span class="tempo">+0:07<')}${curto(['pizza', 270])}${curto(['esteira', 720])}${curto(['carro', 2040])}</div>`
      : `<svg class="caixa logo" viewBox="0 0 4032 1202" width="232" height="69" fill="#111"><path d="${logo}"/></svg>
<div class="caixa dizer" style="top:200px;height:376px;justify-content:flex-end"><h1 data-cabe>${t.inicio.ogTitulo}</h1><p style="margin:24px 0 0;font-size:27px;color:#5c5c5c">${t.inicio.sub}</p></div>
<div class="caixa bloco">
<div class="col" style="left:31px;top:-128px">${foto(t, ['cafe', 720])}${foto(t, ['inflavel', 1200])}${foto(t, ['maquina', 200])}</div>
<div class="col" style="left:245px;top:-34px">${foto(t, ['pizza', 495])}${foto(t, ['carro', 2040])}${foto(t, ['esteira', 900])}</div>
</div>`;
  return `<!doctype html><html lang="${i.codigo}"><head><meta charset="utf-8"><link rel="stylesheet" href="/assets/site.css"><style>${estilo}</style></head><body>${corpo}</body></html>`;
}

/* Um servidor só para a duração do desenho. */
const TIPOS = { '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2' };
const servidor = createServer((pedido, resposta) => {
  const url = new URL(pedido.url, 'http://x');
  if (url.pathname === '/og') {
    resposta.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
    return resposta.end(desenho(url.searchParams.get('tipo'), IDIOMAS.find((i) => i.codigo === url.searchParams.get('idioma'))));
  }
  const arquivo = join(repo, url.pathname);
  if (!url.pathname.startsWith('/assets/') || url.pathname.includes('..') || !existsSync(arquivo)) return resposta.writeHead(404).end();
  resposta.writeHead(200, { 'content-type': TIPOS[extname(arquivo)] ?? 'application/octet-stream' });
  resposta.end(readFileSync(arquivo));
});
await new Promise((r) => servidor.listen(0, '127.0.0.1', r));

const perfil = mkdtempSync(join(tmpdir(), 'og-'));
const navegador = spawn(NAVEGADOR, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${perfil}`, '--hide-scrollbars', '--no-first-run', 'about:blank'], { stdio: 'ignore' });
const porta = join(perfil, 'DevToolsActivePort');
while (!existsSync(porta)) await espera(100);
await espera(200);
const alvos = await (await fetch(`http://127.0.0.1:${readFileSync(porta, 'utf8').split('\n')[0]}/json`)).json();
const ws = new WebSocket(alvos.find((a) => a.type === 'page').webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let id = 0;
const pendentes = new Map();
ws.onmessage = (e) => {
  const m = JSON.parse(e.data);
  if (m.id) pendentes.get(m.id)(m.result);
};
const cmd = (method, params = {}) => new Promise((r) => { pendentes.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
const avalia = async (expression) => (await cmd('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result.value;

await cmd('Page.enable');
await cmd('Emulation.setDeviceMetricsOverride', { width: 1200, height: 630, deviceScaleFactor: 1, mobile: false });
await cmd('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'light' }, { name: 'prefers-reduced-motion', value: 'reduce' }] });
let total = 0;
for (const i of IDIOMAS) {
  for (const tipo of ['inicio', 'app']) {
    const url = `http://127.0.0.1:${servidor.address().port}/og?tipo=${tipo}&idioma=${i.codigo}`;
    await cmd('Page.navigate', { url });
    do await espera(80);
    while (!(await avalia(`location.href === ${JSON.stringify(url)} && document.readyState === 'complete'`)));
    /* A letra do título diminui até caber nas três linhas, sem palavra cortada. */
    await avalia(`Promise.all([document.fonts.ready, ...[...document.images].map((im) => im.decode())]).then(() => {
      const h = document.querySelector('[data-cabe]');
      let px = 80;
      const sobra = () => h.scrollWidth > h.clientWidth || h.offsetHeight > 3.2 * parseFloat(getComputedStyle(h).lineHeight) || h.parentElement.scrollHeight > h.parentElement.clientHeight;
      while (px > 40 && sobra()) h.style.fontSize = --px + 'px';
    })`);
    await espera(150);
    const { data } = await cmd('Page.captureScreenshot', { format: 'jpeg', quality: 80 });
    const nome = imagemOg(tipo, i.codigo).replace(`${SITE}/`, '');
    const bytes = Buffer.from(data, 'base64');
    writeFileSync(join(repo, nome), bytes);
    total += bytes.length;
    console.log(nome, Math.round(bytes.length / 1024), 'KB');
  }
}
console.log('total', Math.round(total / 1024), 'KB');

await cmd('Browser.close');
await new Promise((r) => (navegador.exitCode === null ? navegador.once('exit', r) : r()));
await espera(500);
try {
  rmSync(perfil, { recursive: true, force: true });
} catch {
  /* O Windows às vezes segura o perfil por mais um instante. */
}
servidor.close();
