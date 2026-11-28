# Vitrine Viva IA

Aplicação didática de marketing digital feita em HTML, CSS e JavaScript, sem framework ou processo de build. Ela gera textos de campanha, uma imagem e uma prévia de landing page para o fictício Café Ipê.

## Oferta do exemplo

- Produto: fatia de bolo de fubá.
- Preço: R$ 12.
- Validade: até domingo, enquanto houver disponibilidade.
- CTA demonstrativo: **Ver detalhes da oferta fictícia**.

O CTA não abre WhatsApp, telefone, endereço, e-mail ou rede social.

## Estrutura

- `public/`: arquivos estáticos da interface.
- `functions/api/generate-text.js`: endpoint de geração de textos.
- `functions/api/generate-image.js`: endpoint de geração de imagem.
- `.dev.vars.example`: nomes das variáveis locais de modelo.

## Configuração local

1. Instale as dependências:

   ```powershell
   npm install
   ```

2. Copie `.dev.vars.example` para `.dev.vars`.

3. Confira os IDs dos modelos na documentação oficial atual do Workers AI e informe os valores em `TEXT_MODEL` e `IMAGE_MODEL`. Não há IDs universais que possam ser assumidos com segurança.

4. Inicie o ambiente local:

   ```powershell
   npm run dev
   ```

## Cloudflare Pages

1. Configure o diretório de publicação como `public`.
2. Deixe o build vazio, pois não há processo de build.
3. Mantenha `functions/` na raiz do projeto.
4. Adicione o binding Workers AI com o nome `AI`.
5. Configure `TEXT_MODEL` e `IMAGE_MODEL` em Preview e Production.

## Limites

Esta versão não usa banco de dados, armazenamento R2, login, pagamento, Instagram, publicação ou agendamento. Nenhuma chave fica no navegador.
