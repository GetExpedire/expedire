# Design do site

## Ideia

A página da Expedire é neutra, clara ou escura. A cor vem dos aplicativos: cada um ganha um bloco grande na cor dele, de cantos bem arredondados, que é o centro da página. O do Foto Timer é amarelo, com texto em tinta, e é igual nos dois modos. No início o bloco apresenta o app; em `/foto-timer/` o palco inteiro fica dentro dele. Um segundo aplicativo entra com outro bloco, na cor dele.

Os tempos escritos nas páginas correm de verdade. No início, duas colunas de fotos com tempo andam dentro do bloco, uma para cima e outra para baixo. Na página do app, o painel é o do aplicativo: o primeiro tempo acaba em 20 segundos, o alerta abre e quem visita encerra, pede mais 5 minutos ou silencia. "Nova foto" abre a câmera e começa outro tempo.

## Cores

| Nome | Claro | Escuro | Uso |
|---|---|---|---|
| fundo | `#F6F6F4` | `#141414` | a página |
| texto | `#111111` | `#F4F4F2` | títulos e texto |
| apoio | `#5C5C5C` | `#B0B0AC` | texto secundário |
| bloco | `#FFC629` | `#F3B91D` | o bloco do Foto Timer; no escuro é um pouco menos luminoso para não ofuscar |
| rodapé | `#0F0F0F` | `#1E1E1C` | sempre separado do corpo: preto sobre o claro, um tom acima do fundo no escuro |
| foco | `#111111` | `#FFC629` | contorno do teclado; no bloco é tinta, no rodapé é amarelo |

Fixas nos dois modos: tinta `#111111` (texto e botão dentro do bloco), apoio dentro do bloco `#4A3E0C`, amarelo `#FFC629` (ícone do app, começar um tempo no painel, pular para o conteúdo) e vermelho `#C4281C` (só tempo esgotado). Sobre foto o texto é sempre branco `#FFFFFF`.

Sobre o bloco, o fundo amarelo do ícone do app some e fica só o desenho da câmera ao lado do nome.

## Claro e escuro

O site segue a preferência do aparelho. O botão no cabeçalho (lua no claro, sol no escuro) troca o modo e a escolha fica guardada no navegador; um script curto no `<head>` aplica o modo antes da primeira pintura, para nada piscar. Sem JavaScript vale a preferência do aparelho e o botão não aparece.

O painel do app começa no modo da página e a acompanha. Quando alguém usa os botões Claro/Escuro do painel, eles passam a mandar só nele.

## Logo

O símbolo é um E preto, fino, num quadrado branco de cantos contínuos: ícone da aba, perfil e loja. No site aparece só o nome, sem o símbolo ao lado, para não repetir o E. O E do nome é o mesmo do símbolo e o resto vem da Manrope em peso leve. Sobre fundo claro o quadrado leva um fio cinza. Em 32 e 16 px o desenho é próprio.

## Letra

Manrope 400, 600 e 700 no site. As peças do app (etiqueta, painel, alerta, câmera) usam a letra do sistema em peso 800, como o app.

## O tempo sobre a foto

Reproduz `PhotoTab` do app, igual no claro e no escuro: nome e tempo em branco na base da foto, sobre um degradê escuro curto (`rgb(16,14,10)`, de 0,72 até zero em 1,45 vez o bloco de texto) e uma sombra leve na letra. Os quatro cantos da foto são arredondados. Esgotado é uma pílula sólida `#C4281C` com sino e sinal de mais. Pausado tem o símbolo de pausa e a foto escurecida. O formato do tempo é o do app: minutos a partir de 10, "1 h 05" a partir de 60, minutos e segundos abaixo de 10. Se não couber, a letra diminui.

No painel, depois do disparo a foto encolhe do visor direto até o lugar dela (`transform` e `clip-path`, 500 ms), sem tela de resultado.

## Movimento

Só `transform` e `opacity` (a exceção é o recorte da foto que voa da câmera). As molas são as do app (espaço e toque), escritas como `linear()`. A página chega de baixo para cima, em sequência. As colunas do início dão uma volta a cada 84 segundos; cada uma traz a lista de fotos duas vezes e anda metade da própria altura, o que emenda o ciclo sem salto (a segunda lista fica escondida do leitor de tela). Fora da tela, com a aba escondida ou em pausa, as colunas, os tempos e o sino param. Com "reduzir movimento", nada desliza nem balança; os números continuam mudando e o botão de pausa segue disponível. Sem JavaScript, as colunas e o painel aparecem parados e os comandos somem.

## Regras de texto

Pouco texto, palavras concretas. Cada idioma é escrito direto, sem traduzir palavra por palavra, e os nomes nas fotos têm sentido local. Os botões do painel usam as mesmas palavras do app.

Hindi e chinês: letra do sistema (pilhas por `:lang` no CSS), sem aperto entre letras e com mais altura de linha; no chinês, `<wbr>` marca onde o título pode quebrar.

O seletor de idioma fica no rodapé de todas as páginas, em links simples, sem redirecionamento automático. Privacidade e termos também o repetem no topo.

A ressalva do alarme fica em letra pequena logo abaixo da promessa, na página do app.

Vale para todos os idiomas: sem preço, data de lançamento, "grátis", selo de loja ou promessa sobre dados além de "as fotos ficam só no aparelho".
