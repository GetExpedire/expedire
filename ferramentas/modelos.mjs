/* Modelos das páginas. Os textos vêm de textos/<idioma>.json; quem grava os arquivos é o gerar.mjs. */

export const SITE = 'https://expedire.com.br';

/** Ordem do seletor de idioma, do hreflang e do sitemap. `pasta` vazia é a raiz. */
export const IDIOMAS = [
  { codigo: 'pt-BR', pasta: '' },
  { codigo: 'en', pasta: 'en' },
  { codigo: 'es', pasta: 'es' },
  { codigo: 'fr', pasta: 'fr' },
  { codigo: 'hi', pasta: 'hi' },
  { codigo: 'zh-Hans', pasta: 'zh-hans' },
  { codigo: 'zh-Hant', pasta: 'zh-hant' },
];

const raiz = (i) => (i.pasta ? `/${i.pasta}/` : '/');

/** Endereços de privacidade e termos, os mesmos que o app abre. */
const NOMES_LEGAIS = {
  privacidade: { 'pt-BR': 'privacidade', es: 'privacidad', fr: 'confidentialite' },
  termos: { 'pt-BR': 'termos', es: 'terminos', fr: 'conditions' },
};
export const LEGAIS = Object.fromEntries(
  Object.entries(NOMES_LEGAIS).map(([tipo, nomes]) => [
    tipo,
    Object.fromEntries(IDIOMAS.map((i) => [i.codigo, `${raiz(i)}foto-timer/${nomes[i.codigo] ?? (tipo === 'termos' ? 'terms' : 'privacy')}/`])),
  ]),
);

/** Caminho da página de um tipo ('inicio', 'app', 'privacidade' ou 'termos') num idioma. */
export const caminho = (tipo, i) => LEGAIS[tipo]?.[i.codigo] ?? raiz(i) + (tipo === 'app' ? 'foto-timer/' : '');
export const imagemOg = (tipo, codigo) =>
  `${SITE}/assets/og/${tipo === 'app' ? 'foto-timer' : 'expedire'}${codigo === 'pt-BR' ? '' : `-${codigo.toLowerCase()}`}.jpg`;

const atributo = (s) => String(s).replace(/&nbsp;|<wbr>/g, (m) => (m === '<wbr>' ? '' : ' ')).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

/* Ícones */
const svg = (classe, corpo, extra = '') =>
  `<svg${classe ? ` class="${classe}"` : ''} viewBox="0 0 24 24" ${extra || 'fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"'} aria-hidden="true">${corpo}</svg>`;
const SINO = '<path d="M7 10.6a5 5 0 0 1 10 0v4.1l1.6 2.4H5.4L7 14.7z"/><path d="M10.4 20.4a1.7 1.7 0 0 0 3.2 0M12 5.5V4"/><path d="M4.4 4.4A8.6 8.6 0 0 0 2.6 9M19.6 4.4A8.6 8.6 0 0 1 21.4 9"/>';
const PAUSA = '<rect x="5.4" y="4.6" width="4.6" height="14.8" rx="0.6"/><rect x="14" y="4.6" width="4.6" height="14.8" rx="0.6"/>';
const ICONE_PAUSA = svg('i-pausa', PAUSA, 'fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"');
const ICONES_TEMPO = svg('i-sino', SINO) + ICONE_PAUSA;
const SETA = svg('', '<path d="M4.5 12h15M13 5.5l6.5 6.5-6.5 6.5"/>');
const CAMERA = '<path d="M9.2 4.6 7.9 6.7H5.2a2.4 2.4 0 0 0-2.4 2.4v8a2.4 2.4 0 0 0 2.4 2.4h13.6a2.4 2.4 0 0 0 2.4-2.4v-8a2.4 2.4 0 0 0-2.4-2.4h-2.7l-1.3-2.1z"/><circle cx="12" cy="13" r="3.3"/>';
const ICONE_CAMERA = svg('', CAMERA, 'fill="none" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round"');

/** O mesmo formato do app (e do site.js): minutos a partir de 10, horas a partir de 60, segundos abaixo de 10 min. */
export const escreve = (s, f) => {
  if (s < 600) return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  const total = Math.ceil(s / 60);
  if (total < 60) return f.min.replace('{n}', total);
  const h = Math.floor(total / 60);
  const m = total % 60;
  return m ? f.hm.replace('{h}', h).replace('{m}', String(m).padStart(2, '0')) : f.h.replace('{n}', h);
};

/* A foto com o tempo escrito na base. */
export function foto(t, [chave, resta], { nomes = t.nomes, alt = t.alts[chave], item = false, lazy = false, primeira = false } = {}) {
  return `<div class="foto"${item ? ' role="listitem"' : ''} data-foto="${chave}" data-resta="${resta}" data-estado="correndo"><img src="/assets/fotos/${chave}.webp" alt="${atributo(alt)}" width="800" height="1000"${lazy ? ' loading="lazy"' : ''}${primeira ? ' fetchpriority="high"' : ''}><span class="etiqueta"><span class="nome">${nomes[chave]}</span><span class="hora">${ICONES_TEMPO}<span class="tempo">${escreve(resta, t.tempo)}</span></span></span></div>`;
}

/* Cabeçalho, rodapé e <head> */
export function topo(t, i, { logo, atual = false }) {
  const c = t.comum;
  return `<header class="topo miolo">
<a class="marca" href="${raiz(i)}" aria-label="${atributo(c.marca)}"><svg viewBox="0 0 4032 1202" width="114" height="34" fill="currentColor" aria-hidden="true"><path id="nome" d="${logo}"/></svg></a>
<nav aria-label="${atributo(c.principal)}">
<a href="${caminho('app', i)}"${atual ? ' aria-current="page"' : ''}>${t.app_nome}</a>
<a class="some-estreito" href="#contato">${c.contato}</a>
</nav>
<button class="tema so-js" type="button" data-modo aria-pressed="false" aria-label="${atributo(c.modoEscuro)}">${svg('i-lua', '<path d="M19.4 14.3A8 8 0 0 1 9.7 4.6a8 8 0 1 0 9.7 9.7z"/>')}${svg('i-sol', '<circle cx="12" cy="12" r="3.8"/><path d="M12 2.9v2M12 19.1v2M2.9 12h2M19.1 12h2M5.6 5.6 7 7M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4"/>')}</button>
</header>`;
}

/* Dados da empresa: de empresa.json; sem eles (rascunho) aparece o marcador do idioma. */
const escapaValor = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const dado = (t, empresa, chave) => (empresa[chave] ? escapaValor(empresa[chave]) : `<mark>${t.marcadores[chave]}</mark>`);

/** Na Argentina: arrependimento e baixa visíveis no primeiro acesso. Só aparece com a chave ligada em empresa.json. */
function argentina(t, empresa) {
  const a = t.argentina;
  if (!a || !empresa.botoesArgentina) return '';
  const email = `mailto:contato@expedire.com.br?subject=${encodeURIComponent(a.assunto)}&amp;body=${encodeURIComponent(a.corpo)}`;
  return `
<nav class="argentina miolo" aria-label="${atributo(a.rotulo)}">
<a href="${email}">${a.arrependimento}</a>
<a href="https://play.google.com/store/account/subscriptions">${a.baja}</a>
</nav>`;
}

export function rodape(t, i, { textos, tipo, empresa }) {
  const c = t.comum;
  const seletor = IDIOMAS.map(
    (o) => `<li><a href="${caminho(tipo === '404' ? 'inicio' : tipo, o)}" lang="${o.codigo}" hreflang="${o.codigo}"${o === i && tipo !== '404' ? ' aria-current="true"' : ''}>${textos[o.codigo].idioma}</a></li>`,
  ).join('\n');
  return `<footer class="rodape" id="contato">
<div class="miolo">
<h2>${c.fale}</h2>
<p class="rodape__email"><a href="mailto:contato@expedire.com.br">contato@expedire.com.br</a></p>
<p class="rodape__x"><a href="https://x.com/getexpedire" rel="noopener">${c.noX}</a></p>
<div class="rodape__base">
<a class="marca" href="${raiz(i)}" aria-label="${atributo(c.marca)}"><svg viewBox="0 0 4032 1202" width="114" height="34" fill="currentColor" aria-hidden="true"><use href="#nome"/></svg></a>
<nav aria-label="${atributo(c.rodape)}">
<ul>
<li><a href="${caminho('app', i)}">${t.app_nome}</a></li>
<li><a href="${caminho('privacidade', i)}">${c.privacidade}</a></li>
<li><a href="${caminho('termos', i)}">${c.termos}</a></li>
</ul>
</nav>
<nav class="rodape__idiomas" aria-label="${atributo(c.idiomaSite)}">
<ul>
${seletor}
</ul>
</nav>
<p>© 2026 Expedire</p>
${empresa.cnpj && empresa.endereco ? `<p class="rodape__empresa">${dado(t, empresa, 'razaoSocial')} · CNPJ ${dado(t, empresa, 'cnpj')} · ${dado(t, empresa, 'endereco')}</p>
` : ''}</div>
</div>
</footer>`;
}

const TEMA = '<script>!function(e){var t;try{t=localStorage.getItem("tema")}catch(a){}"claro"!==t&&"escuro"!==t&&(t=matchMedia("(prefers-color-scheme: dark)").matches?"escuro":"claro"),e.dataset.tema=t,e.classList.add("js")}(document.documentElement)</script>';


function cabeca({ t, i, textos, tipo, titulo, descricao, ogAlt, pesos, jsonLd, preload = '', robots = false }) {
  const url = tipo === '404' ? null : SITE + caminho(tipo, i);
  const linhas = [
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    `<title>${titulo}</title>`,
    `<meta name="description" content="${atributo(descricao)}">`,
    robots && '<meta name="robots" content="noindex">',
    url && `<link rel="canonical" href="${url}">`,
    ...(url ? IDIOMAS.map((o) => `<link rel="alternate" hreflang="${o.codigo}" href="${SITE}${caminho(tipo, o)}">`) : []),
    url && `<link rel="alternate" hreflang="x-default" href="${SITE}${caminho(tipo, IDIOMAS[1])}">`,
    '<meta name="theme-color" content="#f6f6f4" media="(prefers-color-scheme: light)">',
    '<meta name="theme-color" content="#141414" media="(prefers-color-scheme: dark)">',
    '<meta property="og:type" content="website">',
    '<meta property="og:site_name" content="Expedire">',
    `<meta property="og:locale" content="${t.ogLocale}">`,
    ...(url ? IDIOMAS.filter((o) => o !== i).map((o) => `<meta property="og:locale:alternate" content="${textos[o.codigo].ogLocale}">`) : []),
    `<meta property="og:title" content="${atributo(titulo)}">`,
    `<meta property="og:description" content="${atributo(descricao)}">`,
    url && `<meta property="og:url" content="${url}">`,
    `<meta property="og:image" content="${imagemOg(tipo === 'inicio' || tipo === '404' ? 'inicio' : 'app', i.codigo)}">`,
    '<meta property="og:image:width" content="1200">',
    '<meta property="og:image:height" content="630">',
    `<meta property="og:image:alt" content="${atributo(ogAlt)}">`,
    '<meta name="twitter:card" content="summary_large_image">',
    '<meta name="twitter:site" content="@getexpedire">',
    '<link rel="icon" href="/favicon.ico" sizes="32x32">',
    '<link rel="icon" href="/assets/brand/icone-192.png" type="image/png" sizes="192x192">',
    '<link rel="apple-touch-icon" href="/assets/brand/icone-180.png">',
    ...pesos.map((p) => `<link rel="preload" href="/assets/fonts/manrope-${p}.woff2" as="font" type="font/woff2" crossorigin>`),
    preload,
    TEMA,
    '<link rel="stylesheet" href="/assets/site.css">',
    '<script src="/assets/site.js" defer></script>',
    jsonLd && `<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>`,
  ];
  return linhas.filter(Boolean).join('\n');
}

function pagina({ head, t, i, textos, logo, empresa, tipo, atual, main }) {
  return `<!doctype html>
<html lang="${i.codigo}">
<head>
${head}
</head>
<body>
<a class="pula" href="#conteudo">${t.comum.pular}</a>
${topo(t, i, { logo, atual })}${argentina(t, empresa)}
${main}
${rodape(t, i, { textos, tipo, empresa })}
</body>
</html>
`;
}

const botaoPausa = (c, rotulo, classe = 'comando so-js') =>
  `<button class="${classe}" type="button" data-pausa data-pausar="${atributo(rotulo)}" data-continuar="${atributo(c.continuar)}">${ICONE_PAUSA}${svg('i-segue', '<path d="M8 5.5v13L18.5 12z"/>', 'fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"').replace('aria-hidden="true"', 'aria-hidden="true" style="display:none"')}<span>${rotulo}</span></button>`;

const ORGANIZACAO = {
  '@type': 'Organization',
  '@id': `${SITE}/#org`,
  name: 'Expedire',
  url: `${SITE}/`,
  logo: `${SITE}/assets/brand/icone-512.png`,
  email: 'contato@expedire.com.br',
  sameAs: ['https://x.com/getexpedire'],
};

export function inicio({ t, i, textos, logo, empresa }) {
  const h = t.inicio;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      ORGANIZACAO,
      { '@type': 'WebSite', '@id': `${SITE}/#site`, name: 'Expedire', url: `${SITE}/`, inLanguage: IDIOMAS.map((o) => o.codigo), publisher: { '@id': `${SITE}/#org` } },
    ],
  };
  const coluna = (sentido, lista) => `<div class="coluna coluna--${sentido}"><div class="coluna__rolo">
<ul class="coluna__lista">
${lista.map((f, n) => `<li>${foto(t, f, { primeira: n === 0 })}</li>`).join('\n')}
</ul>
<ul class="coluna__lista" aria-hidden="true">
${lista.map((f) => `<li>${foto(t, f, { alt: '' })}</li>`).join('\n')}
</ul>
</div></div>`;
  const main = `<main id="conteudo" class="miolo">
<div class="abre">
<h1>${h.h1}</h1>
<p>${h.sub}</p>
</div>
<section class="vitrine amarelo" aria-labelledby="ft" data-tempos="${atributo(JSON.stringify(t.tempo))}">
<div class="colunas">
${coluna('sobe', [['cafe', 720], ['inflavel', 1200], ['maquina', 200], ['bicicleta', 3900]])}
${coluna('desce', [['pizza', 495], ['carro', 2040], ['panela', 270], ['esteira', 900]])}
</div>
<div class="vitrine__texto">
<div class="vitrine__nome"><img src="/assets/foto-timer/icone-192.png" width="76" height="76" alt=""><h2 id="ft">${t.app_nome}</h2></div>
<p class="vitrine__frase">${h.frase}</p>
<p class="embreve">${h.embreve}</p>
<div class="vitrine__acoes">
<a class="botao" href="${caminho('app', i)}">${h.ver}${SETA}</a>
${botaoPausa(t.comum, t.comum.pausar)}
<button class="comando so-js" type="button" data-mais hidden>${t.comum.mais5}</button>
</div>
</div>
</section>
</main>`;
  const head = cabeca({ t, i, textos, tipo: 'inicio', titulo: h.titulo, descricao: h.descricao, ogAlt: h.ogAlt, pesos: [700, 400], jsonLd });
  return pagina({ head, t, i, textos, logo, empresa, tipo: 'inicio', main });
}

const PAINEL = [['maquina', 20], ['panela', 270], ['esteira', 720], ['carro', 2040]];
const RESERVA = ['pizza', 'cafe', 'inflavel', 'bicicleta'];

export function app({ t, i, textos, logo, empresa }) {
  const a = t.app;
  const p = t.painel;
  const url = SITE + caminho('app', i);
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'MobileApplication',
        name: t.app_nome,
        url,
        description: a.descricao,
        image: `${SITE}/assets/foto-timer/icone-192.png`,
        operatingSystem: 'Android',
        applicationCategory: 'UtilitiesApplication',
        inLanguage: IDIOMAS.map((o) => o.codigo),
        publisher: ORGANIZACAO,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Expedire', item: SITE + caminho('inicio', i) },
          { '@type': 'ListItem', position: 2, name: t.app_nome, item: url },
        ],
      },
    ],
  };
  /* O painel troca entre os sete idiomas sem recarregar: os textos dele vão junto na página. */
  const dados = Object.fromEntries(
    IDIOMAS.map((o) => {
      const x = textos[o.codigo];
      return [o.codigo, { t: x.painel, nomes: x.curtos, alts: x.alts, tempo: x.tempo }];
    }),
  );
  const opcoes = IDIOMAS.map((o) => `<option value="${o.codigo}" lang="${o.codigo}"${o === i ? ' selected' : ''}>${textos[o.codigo].idioma}</option>`).join('');
  const curtos = { nomes: t.curtos };
  const radio = (valor, rotulo, marcado) => `<label class="escolha"><input type="radio" name="tema" value="${valor}"${marcado ? ' checked' : ''}><span>${rotulo}</span></label>`;
  const main = `<main id="conteudo">
<div class="miolo">
<section class="palco amarelo" data-painel data-reserva="${RESERVA.join(' ')}" data-dicas="${atributo(JSON.stringify(a.dicas))}">
<div class="palco__texto">
<h1 class="palco__nome"><img src="/assets/foto-timer/icone-192.png" width="44" height="44" alt="">${t.app_nome} <span class="palco__complemento">${a.complemento}</span></h1>
<p class="palco__frase">${a.frase}</p>
<p class="palco__apoio">${a.apoio}</p>
<p class="palco__aviso">${a.avisoAlarme}</p>
<p class="embreve">${t.inicio.embreve}</p>
</div>
<p class="dica so-js" data-dica></p>
<div class="palco__demo">
<div class="aparelho" lang="${i.codigo}" role="group" aria-label="${atributo(a.painel)}">
<div class="tela painel">
<div class="painel__topo"><strong>${t.app_nome}</strong><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true"><circle cx="12" cy="12" r="8.3" stroke-width="3" stroke-dasharray="3.4 3.119" stroke-dashoffset="1.7"/><circle cx="12" cy="12" r="5.3" stroke-width="3.4"/></svg></div>
<div class="grade" role="list" data-n="4" data-forma="alta">
${PAINEL.map((f, n) => foto(t, f, { ...curtos, item: true, primeira: n < 2 })).join('\n')}
</div>
<div class="vazio" hidden><div class="vazio__forma" aria-hidden="true">${svg('', CAMERA, 'fill="none" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round"')}<span class="etiqueta"><span>00:00</span></span></div><p data-t="vazio">${p.vazio}</p></div>
<button class="nova" type="button" data-foco>${ICONE_CAMERA}<span data-t="nova">${p.nova}</span></button>
</div>
<div class="tela camera" hidden>
<div class="camera__visor">
<img src="/assets/fotos/pizza.webp" alt="${atributo(t.alts.pizza)}" width="800" height="1000" loading="lazy">
<div class="camera__clarao"></div>
<button class="camera__fechar" type="button" data-rotulo="fechar" aria-label="${atributo(p.fechar)}">${svg('', '<path d="M6 6l12 12M18 6 6 18"/>', 'fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"')}</button>
</div>
<div class="camera__tempos" role="group" data-rotulo="minutos" aria-label="${atributo(p.minutos)}">
${[5, 10, 15, 20, 30].map((m) => `<button type="button" data-min="${m}" aria-pressed="${m === 20}">${m === 20 ? escreve(1200, t.tempo) : m}</button>`).join('\n')}
</div>
<div class="camera__base"><button class="disparador" type="button" data-foco data-rotulo="tirar" aria-label="${atributo(p.tirar)}"></button></div>
</div>
<div class="tela alerta" hidden>
<p class="alerta__titulo">${svg('sino', SINO)}<span data-t="acabou">${p.acabou}</span></p>
<div class="foto" data-estado="acabou"><img src="/assets/fotos/maquina.webp" alt="${atributo(t.alts.maquina)}" width="800" height="1000" loading="lazy"><span class="etiqueta"><span class="nome">${t.curtos.maquina}</span><span class="hora">${ICONES_TEMPO}<span class="tempo">+0:00</span></span></span></div>
<button class="bt bt--1" type="button" data-acao="encerrar" data-foco data-t="encerrar">${p.encerrar}</button>
<div class="alerta__par"><button class="bt" type="button" data-acao="mais" data-t="maisCurto">${p.maisCurto}</button><button class="bt" type="button" data-acao="silenciar" data-t="silenciar">${p.silenciar}</button></div>
</div>
</div>
<p class="oculto" aria-live="polite" data-aviso></p>
</div>
<div class="comandos so-js">
<fieldset><legend>${a.tema}</legend><div class="escolhas">${radio('claro', a.claro, true)}${radio('escuro', a.escuro)}</div></fieldset>
<label class="seletor"><span>${a.idioma}</span><select name="idioma">${opcoes}</select></label>
<div class="comandos__acoes">
${botaoPausa(t.comum, a.pausarTempos, 'comando')}
<button class="comando" type="button" data-recomecar>${svg('', '<path d="M5 12a7 7 0 1 0 2.2-5.1"/><path d="M4.6 4.2v3.4H8"/>')}<span>${a.recomecar}</span></button>
</div>
</div>
<script type="application/json" data-painel-textos>${JSON.stringify(dados).replace(/</g, '\\u003c')}</script>
</section>
</div>
<section class="bloco miolo" aria-labelledby="usos">
<h2 id="usos">${a.usos}</h2>
<div class="usos-rolo" data-tempos="${atributo(JSON.stringify(t.tempo))}">
<ul class="usos">
${[['pizza', 495], ['cafe', 720], ['inflavel', 1200], ['bicicleta', 3900]].map((f) => `<li>${foto(t, f, { lazy: true })}</li>`).join('\n')}
</ul>
</div>
</section>
<section class="bloco miolo ficha" aria-labelledby="saber">
<h2 id="saber">${a.perguntas}</h2>
<dl>
${a.faq.map(([q, r]) => `<div><dt>${q}</dt><dd>${r}</dd></div>`).join('\n')}
</dl>
</section>
</main>`;
  const head = cabeca({
    t, i, textos, tipo: 'app', titulo: a.titulo, descricao: a.descricao, ogAlt: a.ogAlt, pesos: [700, 400, 600], jsonLd,
    preload: '<link rel="preload" href="/assets/fotos/maquina.webp" as="image" media="(min-width: 900px)">',
  });
  return pagina({ head, t, i, textos, logo, empresa, tipo: 'app', atual: true, main });
}

/* A página 404 é uma só: em português, com uma linha em inglês. */
export function naoAchada({ t, i, textos, logo, empresa }) {
  const main = `<main id="conteudo" class="miolo perdida">
<h1>Não tem nada neste endereço.</h1>
<p>A página saiu do ar ou o link veio errado.</p>
<p lang="en">Nothing at this address. <a href="/en/" hreflang="en">Go to the home page</a>.</p>
<div class="perdida__saidas">
<a class="botao" href="/">Ir para o início</a>
<a class="fio" href="/foto-timer/">Ver o Foto Timer${SETA}</a>
</div>
</main>`;
  const head = cabeca({ t, i, textos, tipo: '404', titulo: 'Página não encontrada | Expedire', descricao: 'Não tem nada neste endereço.', ogAlt: 'Expedire', pesos: [700, 400], robots: true });
  return pagina({ head, t, i, textos, logo, empresa, tipo: '404', main });
}

/** Privacidade e termos, do markdown já convertido. */
export function legal({ t, i, textos, logo, empresa }, tipo, { titulo, data, corpo }) {
  const preenche = (html) => Object.keys(t.marcadores).reduce((h, chave) => h.replaceAll(t.marcadores[chave], () => dado(t, empresa, chave)), html);
  const dia = tipo === 'privacidade' ? empresa.dataPrivacidade || empresa.data : empresa.data;
  const quando = dia
    ? data.replace(t.marcadores.data, () => `<time datetime="${dia}">${new Intl.DateTimeFormat(i.codigo, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(dia))}</time>`)
    : preenche(data);
  const texto = preenche(corpo);
  const sobrou = (quando + texto).replace(/<mark>[^<]*<\/mark>/g, '').match(/\[[^\]]*\]/);
  if (sobrou) throw new Error(`${tipo}.${i.codigo}.md: marcador desconhecido ${sobrou[0]}`);
  const main = `<main id="conteudo" class="miolo leitura">
<a class="fio volta" href="${caminho('app', i)}">${svg('', '<path d="M19.5 12h-15M11 5.5 4.5 12l6.5 6.5"/>')}${t.app_nome}</a>
<h1>${titulo}</h1>
<p class="leitura__data">${quando}</p>
<nav class="idiomas" aria-label="${atributo(t.app.idioma)}">
${IDIOMAS.map((o) => `<a href="${caminho(tipo, o)}" lang="${o.codigo}"${o === i ? ' aria-current="page"' : ` hreflang="${o.codigo}"`}>${textos[o.codigo].idioma}</a>`).join('\n')}
</nav>
<div class="texto">
${texto}
</div>
</main>`;
  const head = cabeca({ t, i, textos, tipo, titulo: `${titulo} | ${t.app_nome}`, descricao: t.legal[tipo], ogAlt: t.app.ogAlt, pesos: [700, 400] });
  return pagina({ head, t, i, textos, logo, empresa, tipo, main });
}
