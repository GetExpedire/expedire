# Design do site

## Ideia

Preto e ouro são da Expedire: vêm do logotipo e ficam no início, na 404 e no rodapé de todas as páginas. Cada aplicativo traz as próprias cores. O Foto Timer aparece em papel, tinta, amarelo e vermelho, como no app, numa janela clara dentro do preto no início e na página inteira em `/foto-timer/`.

Os tempos escritos nas páginas correm de verdade. Na página do app, o painel é o do aplicativo: o primeiro tempo acaba em 20 segundos, o alerta abre e quem visita encerra, pede mais 5 minutos ou silencia. "Nova foto" abre a câmera e começa outro tempo.

## Cores

| Nome | Valor | Uso |
|---|---|---|
| laca | `#111815` | fundo do estúdio (o preto do logotipo) |
| ouro | `#D6B974` | ponto do nome, sublinhado do e-mail, foco sobre o preto |
| papel | `#F5F2EC` | fundo das páginas do app |
| tinta | `#16140F` | texto, botões e etiqueta do tempo |
| amarelo | `#FFC629` | só para começar um tempo |
| vermelho | `#C4281C` | só para tempo esgotado |

## Letra

Manrope 400, 600 e 700 no site. As peças do app (etiqueta, painel, alerta, câmera) usam a letra do sistema em peso 800, como o app.

## A etiqueta do tempo

Reproduz `PhotoTab` do app: fica no canto de baixo à esquerda da foto, só o canto de cima à direita é arredondado (18), tinta no tema claro e papel no escuro. Esgotado é vermelho com sino e sinal de mais. Pausado tem o símbolo de pausa e a foto escurecida. O formato do tempo é o do app: minutos a partir de 10, minutos e segundos abaixo disso. Se não couber, a letra diminui.

## Movimento

Só `transform` e `opacity`. As molas são as do app (espaço e toque), escritas como `linear()`. Fora da tela, com a aba escondida ou em pausa, os tempos e o sino param. Com "reduzir movimento", nada desliza nem balança; os números continuam mudando e o botão de pausa segue disponível. Sem JavaScript, o painel aparece parado e os comandos somem.

## Regras de texto

Português do Brasil, pouco texto, palavras concretas. Sem preço, data de lançamento, "grátis", selo de loja ou promessa sobre dados além de "as fotos ficam só no aparelho".
