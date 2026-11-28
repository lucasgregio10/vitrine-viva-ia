# Instruções para o projeto Vitrine Viva IA

## Produto

Vitrine Viva IA é uma aplicação didática de marketing digital para alunos iniciantes. O exemplo fictício é o Café Ipê, que vende fatias de bolo de fubá por R$ 12 até domingo enquanto houver disponibilidade.

A aplicação gera:

- textos de campanha;
- uma imagem;
- uma prévia de landing page.

O único CTA é demonstrativo: **“Ver detalhes da oferta fictícia”**. Ele não pode abrir ou direcionar para WhatsApp, telefone, endereço, e-mail ou redes sociais.

## Arquitetura

- Frontend simples em HTML, CSS e JavaScript dentro de `public/`.
- Sem framework e sem processo de build.
- Cloudflare Pages Functions dentro de `functions/`, na raiz do projeto e nunca dentro de `public/`.
- `POST /api/generate-text` chama o modelo definido por `TEXT_MODEL`.
- `POST /api/generate-image` chama o modelo definido por `IMAGE_MODEL`.
- Workers AI deve ser acessado por `context.env.AI`.
- Os IDs dos modelos vêm das variáveis de ambiente e não podem ser inventados.

## Segurança e credenciais

- Não coloque tokens, API keys ou credenciais no frontend ou em arquivos versionados.
- Use `.dev.vars` somente localmente para variáveis privadas de ambiente.
- Não registre dados pessoais dos alunos.
- Não adicione integração que publique ou agende conteúdo.

## Fora do escopo desta primeira versão

- D1.
- R2.
- Login ou autenticação.
- Pagamento.
- Integração com Instagram.
- WhatsApp, telefone, endereço, e-mail ou redes sociais.
- Publicação automática.
- Agendamento de conteúdo.
- Framework frontend ou sistema de build.

## Orientação de implementação

- Preserve uma interface clara para iniciantes e comentários curtos em português.
- Valide métodos e dados recebidos pelas Functions.
- Antes de implementar um formato específico de entrada ou saída de modelo, confirme a documentação oficial atual do modelo escolhido.
- Mantenha o recurso de copiar textos e baixar a imagem no navegador.
- O CTA demonstrativo deve permanecer sem link ou ação externa.
