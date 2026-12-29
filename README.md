# Expedire

Site da Expedire, estúdio brasileiro de aplicativos, em https://expedire.com.br. HTML, CSS e JavaScript puros: não tem build nem dependência externa. A `main` vai ao ar pelo GitHub Pages.

## Páginas

- `/` início
- `/foto-timer/` página do Foto Timer, com o painel funcionando
- `/foto-timer/privacidade/` e `/foto-timer/termos/`, com versões em `/en/foto-timer/privacy/`, `/en/foto-timer/terms/`, `/es/foto-timer/privacidad/` e `/es/foto-timer/terminos/`
- `404.html`
- `/whatsapp/` guarda o site anterior, inteiro e independente. Nada da raiz depende dele.

## Arquivos

- `assets/site.css` e `assets/site.js`: tudo o que o site novo usa.
- `assets/fotos/`: fotos de exemplo, do Unsplash. Origem e autores em `assets/fotos/FONTES.md`.
- `assets/fonts/`: Manrope em woff2, com a licença.
- `assets/brand/`: `expedire-simbolo.svg` (E preto no quadrado branco) e `expedire-nome.svg` são os originais da logo; os `icone-*.png` e o `favicon.ico` saem do símbolo.
- `assets/og/`: imagens de compartilhamento, 1200×630, no modo claro.

Cabeçalho e rodapé estão repetidos em cada página. Ao mudar um, mude em todas.

## Claro e escuro

O site segue o aparelho e tem um botão no cabeçalho para trocar. Toda página nova precisa de três coisas, copiadas de uma página existente:

- as duas linhas `<meta name="theme-color">`, uma por modo;
- o `<script>` curto do `<head>`, antes do `site.css`: lê a escolha guardada em `localStorage` (chave `tema`), põe `data-tema` no `<html>` antes da primeira pintura e marca que há JavaScript;
- o botão `<button class="tema so-js" data-modo>` depois do `<nav>` do cabeçalho, com o `aria-label` no idioma da página.

As cores de cada modo são variáveis no começo de `assets/site.css`. O bloco escuro aparece duas vezes (preferência do aparelho e `data-tema="escuro"`): mude os dois. `DESIGN.md` explica o resto.

O texto de privacidade e de termos entra dentro de `<div class="texto">`, que já estiliza `h2`, `h3`, `p`, `ul`, `ol`, `a`, `strong` e `table`. A data fica no `<time>` logo abaixo do título.

## Ver no computador

Os caminhos começam em `/`, então abra por um servidor na raiz do repositório:

```sh
npx serve .
```

ou `python -m http.server 8000`.

## Contato

contato@expedire.com.br e https://x.com/getexpedire
