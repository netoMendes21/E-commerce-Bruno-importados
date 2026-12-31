# Mega Shark

Loja demonstrativa de camisas, kits e roupas de treino, construída com **React 19, TypeScript e Vite**. A vitrine, a coleção e o checkout têm entradas independentes em `index.html`, `colecao.html` e `checkout.html`.

## Como executar

Use Node.js 22.12 ou superior com npm. A aplicação foi testada com Node.js 24.

```bash
git clone https://github.com/netoMendes21/E-commerce-Bruno-importados.git
cd E-commerce-Bruno-importados
npm ci
npm run dev
```

Para clonar por SSH, use `git@github.com:netoMendes21/E-commerce-Bruno-importados.git`. Se já estiver na pasta do projeto, comece em `npm ci`.

Abra o endereço local que o Vite mostrar no terminal. O Vite transforma os módulos TSX para o navegador durante o desenvolvimento.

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
- Filtros por país, categoria e time, ordenação por preço em cada país e tamanhos P, M, G, GG, 2XL e 3XL.
- Favoritos salvos no navegador. Use o coração no cabeçalho para ver a seleção.
- Carrinho com itens separados por tamanho, ajuste de quantidades, remoção e total em reais.
- O botão de sol ou lua no cabeçalho alterna entre Gelo (modo claro) e Grafite (modo escuro). A preferência permanece salva no navegador.
- Checkout com validação, desconto de 2% no Pix e simulação de até 12 parcelas sem juros no cartão.

Os preços são ilustrativos. A confirmação limpa o carrinho e mostra um número de pedido de demonstração. A loja não processa pagamentos nem envia os dados do formulário a um servidor.

A loja preserva as chaves `bruno-importados-cart` e `bruno-importados-theme` no `localStorage` e usa `mega-shark-favorites` para os favoritos. Os dados antigos continuam disponíveis no mesmo navegador, protocolo, domínio e porta.

## Países e destaques

Cada produto em `src/data/products.ts` tem um campo `country`. Use o mesmo nome para clubes e seleções de um país. Por exemplo, tanto uma camisa de um clube inglês quanto uma da seleção inglesa devem usar `country: "Inglaterra"`. Os filtros e seções surgem automaticamente com os produtos disponíveis.

Os cinco IDs em `featuredIds` seguem a ordem dos modelos em `assets/banners/modelos.png`. A imagem foi gerada por IA a partir das fotos das camisas e é ilustrativa. Ao trocar os destaques, atualize também a imagem e as posições em `src/pages/Home.tsx`. Nesse arquivo, `silhouettes` define o contorno SVG de cada camisa flutuante pelo ID do produto, com coordenadas de 0 a 500. Favoritos, carrinho e tema são sincronizados entre abas no mesmo navegador.

## Fundo e galeria

Os dois componentes do Framer foram adaptados para React e TypeScript e são servidos pela própria loja.

- [Silk Background](https://framer.com/m/Silk-Background-kHPRXg.js@1ozhRjIt7CzSKBUKW8o3) usa o shader de Karim Saif em `src/components/SilkBackground.tsx`. Para ajustar o tom e a intensidade das ondas, altere `--silk` e `--silk-opacity` em `css/style.css`. A animação pausa quando a aba está oculta, respeita a preferência por movimento reduzido e usa um gradiente estático se o navegador não oferecer WebGL 2.
- [ProjectGalleryLine](https://framer.com/m/ProjectGalleryLine-QrHUnH.js@nX4gTqzJKcsC3gWrRS78) usa Framer Motion em `src/components/ProjectGalleryLine.tsx`. As categorias são geradas a partir dos produtos. Clique na foto para ampliá-la e percorra os resultados filtrados com os botões, as setas do teclado ou deslizando o dedo sobre a imagem. Use Esc ou o botão de fechar para voltar ao card.

## Desempenho

O Vite converte as imagens importadas em WebP e preserva os arquivos originais. O navegador escolhe a versão do banner de acordo com a largura da tela e carrega as fotos dos produtos sob demanda. As fontes Anton e Inter são servidas localmente. As páginas têm folhas de estilo próprias e compartilham a base de `css/style.css`.

## Estrutura

| Caminho | Conteúdo |
| --- | --- |
| `src/index.tsx`, `src/collection.tsx` e `src/checkout.tsx` | Entradas React da vitrine, da coleção e do checkout. |
| `src/pages/` | Páginas da loja e do checkout. |
| `src/components/` | Cabeçalho, rodapé, vitrine, produtos, itens do carrinho e formulário. |
| `src/data/products.ts` | Produtos, tipos e tamanhos. O campo `priceCents` guarda o preço em centavos. |
| `src/data/offers.ts` | Percentual de desconto usado na oferta e no cálculo do Pix. |
| `src/hooks/` | Estado do carrinho e persistência no navegador. |
| `src/format.ts` | Formatação monetária em reais. |
| `css/` | Estilos, temas e regras responsivas. |
| `assets/` | Imagens dos produtos, banner, marca e ícones. |
| `tests/` | Testes de ponta a ponta com Playwright. |

## Testes de navegador

Por padrão, `npm test` usa o Google Chrome instalado e inicia um servidor local na porta 4173. Para usar outro canal compatível com Chromium, defina a variável `PLAYWRIGHT_CHANNEL`. No PowerShell, para usar o Microsoft Edge instalado, execute os comandos abaixo.

```powershell
$env:PLAYWRIGHT_CHANNEL = "msedge"
npm test
```

Os testes cobrem busca, filtros, ordenação, galeria por teclado e toque, exibição sem WebGL, movimento reduzido, persistência de tema, favoritos e carrinho, compatibilidade com itens antigos, quantidades, desconto no Pix, validação e confirmação por Pix e cartão.
