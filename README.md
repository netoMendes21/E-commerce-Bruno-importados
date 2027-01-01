# Mega Shark

Loja demonstrativa de camisas, kits e roupas de treino, construída com **React 19, TypeScript e Vite**. A vitrine, a coleção e o checkout têm entradas independentes em `index.html`, `colecao.html` e `checkout.html`.

## Como executar

Use Node.js 22.12 ou superior com npm. A aplicação foi testada com Node.js 24.

Na raiz do projeto, execute os comandos abaixo.

```bash
npm ci
npm run dev
```

Abra o endereço mostrado pelo Vite. O servidor atualiza a página ao salvar os arquivos.

## Onde fazer cada alteração

| Tarefa | Arquivo principal |
| --- | --- |
| Preços, produtos e tamanhos | [products.ts](src/data/products.ts) |
| Ordem das camisas no provador e contornos | [showcase.ts](src/data/showcase.ts) |
| Ordem, times e cores dos vídeos | [videos.ts](src/data/videos.ts) |
| Telefone da loja e dados do Pix | [store.ts](src/data/store.ts) e [.env.example](.env.example) |
| Desconto no Pix | [offers.ts](src/data/offers.ts) |
| Mensagem enviada ao WhatsApp | [order.ts](src/utils/order.ts) |
| Geração e conferência do código Pix | [pix.ts](src/utils/pix.ts) |
| Campos de entrega, validação e busca de CEP | [useDeliveryAddress.ts](src/hooks/useDeliveryAddress.ts) |
| Busca, filtros e ordenação | [catalog.ts](src/utils/catalog.ts) |
| Quantidades e persistência do carrinho | [useCart.ts](src/hooks/useCart.ts) |

### Como encontrar a tela

Cada HTML abre uma entrada em `src/`. A entrada monta uma página com [renderPage.tsx](src/renderPage.tsx), que aplica o tema e o fundo. Comece pela página e siga os imports até o componente que quer mudar.

| Página | Componentes em `src/components/` | Estilos em `css/` |
| --- | --- | --- |
| [Início](src/pages/Home.tsx) | [home](src/components/home) contém banner, provador e vídeos | `banner.css`, `showcase.css`, `videos.css` |
| [Coleção](src/pages/Collection.tsx) | [catalog](src/components/catalog) contém filtros, cards, tamanhos e galeria | `catalog.css` |
| [Carrinho e pagamento](src/pages/Checkout.tsx) | [cart](src/components/cart) contém o pop-up e a linha de cada item. [checkout](src/components/checkout) contém formulário, entrega e QR Code | `checkout.css` para o carrinho e `storefront.css` para o pop-up |
| Elementos compartilhados | [layout](src/components/layout) contém cabeçalho, tema, vantagens, fundo e rodapé | `style.css` para a base e `storefront.css` para navegação e compras |

A página inicial reaproveita a coleção. Quando o cliente pesquisa ou abre os favoritos, os resultados substituem os destaques. Os componentes desenham a interface, os arquivos em [hooks](src/hooks) controlam o estado e as interações, e [utils](src/utils) concentra as regras de cálculo e formatação.

### Como cadastrar uma camisa

1. Salve a imagem quadrada de 500 × 500 em WebP em `assets/camisas/`. Guarde o original fora do projeto.
2. Em `src/data/products.ts`, importe a imagem e acrescente uma chamada a `shirt` na lista `products`. Siga o exemplo de São Paulo. Use um identificador único com letras minúsculas sem acento, números e hífens. Mantenha os identificadores já publicados para preservar os carrinhos e links Pix.
3. O campo `priceCents` guarda centavos. O valor `14999` representa R$ 149,99. A função `shirt` define o padrão das camisas e cada conjunto tem seu próprio preço.
4. Use o mesmo nome de país para todos os times dele. O catálogo cria os filtros a partir dos dados cadastrados.
5. Para incluir a camisa no provador, salve `assets/modelos/modelos-<id>.webp` e adicione o contorno com o mesmo id em `src/data/showcase.ts`. As coordenadas vão de 0 a 500. Os recortes atuais são prévias ilustrativas geradas por IA.
6. Confira o produto no celular e no computador. Atualize os testes que conferem a quantidade de produtos ou os preços quando esses valores mudarem.

## Comandos

| Comando | Função |
| --- | --- |
| `npm run dev` | Inicia o servidor de desenvolvimento com atualização automática. |
| `npm run typecheck` | Verifica os tipos da aplicação, dos testes e das configurações. |
| `npm run build` | Verifica os tipos e gera a versão de produção em `dist/`. |
| `npm run preview` | Serve a última versão gerada pelo build. |
| `npm test` | Gera o build e executa os testes de navegador para computador e celular. |

Para publicar em hospedagem estática, envie o conteúdo de `dist/` mantendo os três HTMLs e a pasta `assets/` juntos.

## Funcionalidades

- Destaques com provador ilustrativo, navegação por arraste, clique, setas e rolagem horizontal. O menu e o botão Nossa coleção abrem o catálogo completo na mesma aba.
- Busca instantânea por país, time, nome ou tipo de produto, sem distinguir acentos e maiúsculas.
- Filtros por país, categoria e time e tamanhos P, M, G, GG, 2XL e 3XL. A ordenação por preço mantém os grupos por país. A ordenação por nome (A–Z ou Z–A) reúne todos os resultados em uma lista.
- Favoritos salvos no navegador. Use o coração no cabeçalho para ver a seleção.
- Carrinho com itens separados por tamanho, ajuste de quantidades, remoção e total em reais.
- O botão de sol ou lua no cabeçalho alterna entre Gelo (modo claro) e Grafite (modo escuro). A preferência permanece salva no navegador.
- Ao tocar em **Comprar**, a peça entra no carrinho. O cliente pode escolher **Ir para o carrinho** ou **Continuar comprando**.
- Checkout com nome, endereço e 2% de desconto no Pix. O cartão de crédito está desativado.

## Pedidos pelo WhatsApp e Pix

Ao completar os oito dígitos, a loja consulta o [ViaCEP](https://viacep.com.br/) usando apenas o CEP. Rua, bairro, cidade e UF continuam editáveis. Se a consulta falhar, preencha o endereço manualmente. Para endereços sem número use `S/N`. O complemento é opcional.

**Finalizar pedido** abre uma mensagem para o número de `src/data/store.ts` (DDI, DDD e número, só dígitos). O cliente confere os dados e toca em **Enviar** no WhatsApp. O link inclui nome, endereço, itens, tamanhos, quantidades, preços e total com desconto. A loja preserva o carrinho e não grava nome e endereço no armazenamento local.

Por padrão, o cliente combina o Pix na conversa. Para exibir o QR Code e o Pix Copia e Cola, copie `.env.example` para `.env.local` e preencha os três campos, ou configure as variáveis no ambiente de build.

Com o Pix configurado e a loja publicada em HTTPS, a mensagem inclui um link para o QR Code e o botão de copiar o Pix. O link contém produtos, quantidades, total em centavos e o CRC do Pix. A página recalcula o valor a partir do catálogo e usa o recebedor configurado na loja. Se o valor ou o CRC mudar, a página pede que o cliente consulte a loja. O CRC ajuda a detectar mudanças e não autentica pedidos. Confira o valor com o pedido e o extrato bancário. Em HTTP ou localhost, a mensagem inclui o código Pix em texto para evitar um link local inacessível.

| Variável | Valor |
| --- | --- |
| `VITE_PIX_KEY` | Chave cadastrada no banco. Use uma chave aleatória, e-mail, CPF/CNPJ apenas com dígitos ou telefone com +55 e DDD. |
| `VITE_PIX_NAME` | Nome do recebedor. O QR usa até 25 caracteres. |
| `VITE_PIX_CITY` | Cidade do recebedor. O QR usa até 15 caracteres. |

Os dados são públicos no site. Prefira uma [chave aleatória cadastrada no banco](https://www.bcb.gov.br/meubc/faqs/p/O-que-e-chave-pix). Reinicie o servidor ou gere um novo build após alterar as variáveis. O QR estático é gerado no navegador com o total atualizado. Antes de publicar, revise os preços ilustrativos e confira o destinatário e o valor no aplicativo bancário. A loja precisa conferir o recebimento no banco, pois o site não valida a titularidade da chave nem confirma pagamentos.

A loja preserva as chaves `bruno-importados-cart` e `bruno-importados-theme` no `localStorage` e usa `mega-shark-favorites` para os favoritos. Os dados antigos continuam disponíveis no mesmo navegador, protocolo, domínio e porta.

## Fundo e galeria

Os três componentes do Framer foram adaptados para React e TypeScript e são servidos pela própria loja.

- [Silk Background](https://framer.com/m/Silk-Background-kHPRXg.js@1ozhRjIt7CzSKBUKW8o3) usa o shader de Karim Saif em `src/components/layout/silkRenderer.ts`. Para ajustar o tom e a intensidade das ondas, altere `--silk` e `--silk-opacity` em `css/style.css`. A animação pausa quando a aba está oculta, respeita a preferência por movimento reduzido e usa um gradiente estático se o navegador não oferecer WebGL 2.
- [ProjectGalleryLine](https://framer.com/m/ProjectGalleryLine-QrHUnH.js@nX4gTqzJKcsC3gWrRS78) usa Framer Motion em `src/components/catalog/ProductGallery.tsx`. As categorias são geradas a partir dos produtos. Clique na foto para ampliá-la e percorra os resultados filtrados com os botões, as setas do teclado ou deslizando o dedo sobre a imagem. Use Esc ou o botão de fechar para voltar ao card.
- [SyncScrollSlider](https://framer.com/m/SyncScrollSlider-eS7UAJ.js@IOaStVv7mtw7qIfa6qiM) fica depois do provador em `/#videos`. A faixa acompanha a rolagem até o cliente assumir o controle. Para incluir uma peça, adicione um item a `clips` em `src/data/videos.ts` e salve em `assets/videos/` três arquivos com o mesmo nome base, uma capa WebP, um vídeo WebM (VP9/Opus) e uma alternativa MP4 (H.264/AAC).

## Desempenho

As imagens já entram otimizadas em WebP. Ao trocar o banner em `assets/banners/`, mantenha as versões clara e escura em 2172 × 724 e as variantes `-mobile` em 1296 × 432. O navegador escolhe a versão do banner de acordo com a largura da tela. As fontes Anton e Inter são servidas localmente.

O código e o CSS da galeria de produtos só carregam quando ela é exibida. O gerador de QR Code só carrega com um Pix válido. A seção de vídeos carrega perto da área visível e compartilha um único player entre a prévia e o vídeo ampliado. Em modo de movimento reduzido ou economia de dados detectada, a reprodução exige uma ação do cliente. Com ponteiro de toque ou movimento reduzido, o fundo usa CSS. Em computadores compatíveis, o WebGL inicia depois da primeira pintura.

## Testes de navegador

Os testes em [tests](tests) estão separados em `home`, `catalog`, `checkout` e `pix`. Para repetir só um grupo após o build, use por exemplo `npx playwright test tests/checkout.spec.ts`. O servidor de testes usa `dist/`, portanto rode `npm run build` novamente após editar o código.

Por padrão, `npm test` usa o Google Chrome instalado e inicia um servidor local na porta 4173. Para usar outro canal compatível com Chromium, defina a variável `PLAYWRIGHT_CHANNEL`. No PowerShell, para usar o Microsoft Edge instalado, execute os comandos abaixo.

```powershell
$env:PLAYWRIGHT_CHANNEL = "msedge"
npm test
```

Os testes cobrem busca, filtros, ordenação, galeria por teclado e toque, exibição sem WebGL, movimento reduzido, persistência de tema, favoritos e carrinho, compatibilidade com itens antigos, quantidades, desconto e código Pix, validação e conteúdo do pedido. O teste intercepta o link do WhatsApp localmente.
