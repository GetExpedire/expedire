# Expedire

Site da Expedire, estúdio brasileiro de aplicativos, em https://expedire.com.br. HTML, CSS e JavaScript puros, sem dependência externa. Os HTML são estáticos e versionados. A `main` vai ao ar pelo GitHub Pages.

## Páginas

Sete idiomas: português na raiz e `en/`, `es/`, `fr/`, `hi/`, `zh-hans/`, `zh-hant/`.

- `/` início e `/<idioma>/`
- `/foto-timer/` e `/<idioma>/foto-timer/`, a página do app, com o painel funcionando
- privacidade e termos nos sete: `/foto-timer/privacidade/` e `/foto-timer/termos/`; `/en/foto-timer/privacy/` e `terms/`; `/es/foto-timer/privacidad/` e `terminos/`; `/fr/foto-timer/confidentialite/` e `conditions/`; `/hi/`, `/zh-hans/` e `/zh-hant/foto-timer/privacy/` e `terms/`. O app abre esses endereços: não os mude, nem as âncoras `#boton-de-arrepentimiento` e `#boton-de-baja` dos termos em espanhol.
- `404.html`, em português com uma linha em inglês
- `/whatsapp/` guarda o site anterior, inteiro e independente. Ele, `/whatsapp.html` e `/oferta/` têm `noindex` e ficam fora do sitemap; o `robots.txt` não os bloqueia, para o Google poder ler o `noindex`.

## Mudar o site

**Não edite à mão** os HTML de início, página do app, 404, nem o `sitemap.xml`: eles saem do gerador.

```sh
node ferramentas/gerar.mjs   # escreve os HTML e o sitemap (exige empresa.json preenchido)
node ferramentas/gerar.mjs --rascunho   # aceita empresa.json vazio e mostra os marcadores; não publique
node ferramentas/og.mjs      # redesenha as imagens de compartilhamento (usa o Edge)
```

- `ferramentas/textos/<idioma>.json`: todos os textos, um arquivo por idioma, inclusive nomes das fotos, textos do painel e dicas.
- `ferramentas/modelos.mjs`: a marcação, inclusive cabeçalho, rodapé e `<head>`.
- `ferramentas/gerar.mjs`: a data do `<lastmod>` (constante `DATA`).
- `ferramentas/legais/<tipo>.<idioma>.md`: o texto de privacidade e de termos. Aceita só `#`, `##` (com `{#ancora}` opcional no fim, para um link direto), parágrafos, listas com `-`, `**negrito**` e `[links](url)`; o resto faz o gerador parar. Os marcadores entre colchetes são trocados pelos dados da empresa; um trecho entre `{{ }}` só aparece quando o dado dele está preenchido.
- `ferramentas/empresa.json`: `razaoSocial`, `cnpj`, `endereco`, `data` (AAAA-MM-DD, data dos textos legais) e `botoesArgentina`. Enquanto não há venda, `razaoSocial`, `cnpj` e `endereco` ficam vazios e somem do site; antes da primeira cobrança, preencha nome empresarial, documento e endereço (exigência do Decreto 7.962/2013). Ligue este último (`true`) quando houver cobrança: as páginas em espanhol passam a mostrar "Arrepentimiento" e "Baja" no topo.

## Arquivos

- `assets/site.css` e `assets/site.js`: tudo o que o site novo usa.
- `assets/fotos/`: fotos de exemplo, do Unsplash. Origem e autores em `assets/fotos/FONTES.md`.
- `assets/fonts/`: Manrope em woff2, com a licença. Cobre o latim (inclusive os acentos do francês); hindi e chinês usam a letra do sistema.
- `assets/brand/`: `expedire-simbolo.svg` (E preto no quadrado branco) e `expedire-nome.svg` são os originais da logo; os `icone-*.png` e o `favicon.ico` saem do símbolo.
- `assets/og/`: imagens de compartilhamento, 1200×630, no modo claro, um par por idioma.

## Claro e escuro

O site segue o aparelho e tem um botão no cabeçalho para trocar. Toda página nova precisa de três coisas, que os modelos já trazem:

- as duas linhas `<meta name="theme-color">`, uma por modo;
- o `<script>` curto do `<head>`, antes do `site.css`: lê a escolha guardada em `localStorage` (chave `tema`), põe `data-tema` no `<html>` antes da primeira pintura e marca que há JavaScript;
- o botão `<button class="tema so-js" data-modo>` depois do `<nav>` do cabeçalho, com o `aria-label` no idioma da página.

As cores de cada modo são variáveis no começo de `assets/site.css`. O bloco escuro aparece duas vezes (preferência do aparelho e `data-tema="escuro"`): mude os dois. `DESIGN.md` explica o resto.

O texto de privacidade e de termos sai do markdown e entra em `<div class="texto">`, que já estiliza `h2`, `p`, `ul`, `a` e `strong`.

## Ver no computador

Os caminhos começam em `/`, então abra por um servidor na raiz do repositório:

```sh
npx serve .
```

ou `python -m http.server 8000`.

## Contato

contato@expedire.com.br e https://x.com/getexpedire
