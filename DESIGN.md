# Design do site

## Ideia

O site da Expedire é preto, branco e cinza neutro. As cores que aparecem são dos aplicativos: no Foto Timer, amarelo e vermelho, e o fundo de papel dentro do painel.

Os tempos escritos nas páginas correm de verdade. Na página do app, o painel é o do aplicativo: o primeiro tempo acaba em 20 segundos, o alerta abre e quem visita encerra, pede mais 5 minutos ou silencia. "Nova foto" abre a câmera e começa outro tempo.

## Cores

| Nome | Valor | Uso |
|---|---|---|
| preto | `#0F0F0F` | fundo do início, da 404 e do rodapé |
| claro | `#F4F4F4` | fundo das outras páginas; texto sobre o preto |
| tinta | `#111111` | texto, botões e etiqueta do tempo |
| amarelo | `#FFC629` | só para começar um tempo, no painel do app |
| vermelho | `#C4281C` | só para tempo esgotado |

## Logo

O símbolo é um E preto, fino, num quadrado branco de cantos contínuos: ícone da aba, perfil e loja. No site aparece só o nome, sem o símbolo ao lado, para não repetir o E. O E do nome é o mesmo do símbolo e o resto vem da Manrope em peso leve. Sobre fundo claro o quadrado leva um fio cinza. Em 32 e 16 px o desenho é próprio.

## Letra

Manrope 400, 600 e 700 no site. As peças do app (etiqueta, painel, alerta, câmera) usam a letra do sistema em peso 800, como o app.

## A etiqueta do tempo

Reproduz `PhotoTab` do app: fica no canto de baixo à esquerda da foto, só o canto de cima à direita é arredondado (18), tinta no tema claro e papel no escuro. Esgotado é vermelho com sino e sinal de mais. Pausado tem o símbolo de pausa e a foto escurecida. O formato do tempo é o do app: minutos a partir de 10, minutos e segundos abaixo disso. Se não couber, a letra diminui.

## Movimento

Só `transform` e `opacity`. As molas são as do app (espaço e toque), escritas como `linear()`. Fora da tela, com a aba escondida ou em pausa, os tempos e o sino param. Com "reduzir movimento", nada desliza nem balança; os números continuam mudando e o botão de pausa segue disponível. Sem JavaScript, o painel aparece parado e os comandos somem.

## Regras de texto

Português do Brasil, pouco texto, palavras concretas. Sem preço, data de lançamento, "grátis", selo de loja ou promessa sobre dados além de "as fotos ficam só no aparelho".
