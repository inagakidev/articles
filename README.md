<p align="center">
  <img src=".github/readme/capa.svg" alt="he4rt ink: artigos técnicos da comunidade He4rt, revisados antes de ir ao ar" width="100%">
</p>

<p align="center">
  <b>Escreva, envie para revisão, publique.</b><br>
  O espaço da comunidade He4rt para publicar e ler artigos técnicos, sem precisar montar um blog.
</p>

<details open>
<summary><b>Neste README</b> · 4 seções</summary>

- [O que é](#o-que-é)
- [Stack](#stack)
- [Rodando localmente](#rodando-localmente)
- [Documentação](#documentação)

</details>

## O que é

Um dev escreve num editor de texto rico, salva o rascunho e envia para revisão. Depois que alguém da administração aprova, o artigo vai ao ar e qualquer pessoa pode ler, buscar e filtrar, sem criar conta. Quem tem conta verificada comenta, curte, favorita e denuncia.

É também um projeto de estudo e de portfólio: autenticação, autorização no backend, modelagem de dados e testes automatizados de ponta a ponta.

## Stack

Cada tecnologia leva a cor da categoria a que pertence no próprio he4rt ink.

| Categoria                                                                                      | Tecnologias                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| ---------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| <img src=".github/readme/stack/categoria-back-end.svg" alt="Back-end" height="30">             | <img src=".github/readme/stack/php-8-4.svg" alt="PHP 8.4" height="30"> <img src=".github/readme/stack/laravel-13.svg" alt="Laravel 13" height="30"> <img src=".github/readme/stack/tiptap-php.svg" alt="tiptap-php" height="30">                                                                                                                                                                                                                                   |
| <img src=".github/readme/stack/categoria-front-end.svg" alt="Front-end" height="30">           | <img src=".github/readme/stack/react-19.svg" alt="React 19" height="30"> <img src=".github/readme/stack/typescript.svg" alt="TypeScript" height="30"> <img src=".github/readme/stack/inertia-js.svg" alt="Inertia.js" height="30"> <img src=".github/readme/stack/tailwind-css-4.svg" alt="Tailwind CSS 4" height="30"> <img src=".github/readme/stack/tiptap-3.svg" alt="Tiptap 3" height="30"> <img src=".github/readme/stack/vite.svg" alt="Vite+" height="30"> |
| <img src=".github/readme/stack/categoria-banco-de-dados.svg" alt="Banco de dados" height="30"> | <img src=".github/readme/stack/mariadb-11.svg" alt="MariaDB 11" height="30">                                                                                                                                                                                                                                                                                                                                                                                       |
| <img src=".github/readme/stack/categoria-testes.svg" alt="Testes" height="30">                 | <img src=".github/readme/stack/pest-5.svg" alt="Pest 5" height="30"> <img src=".github/readme/stack/vitest.svg" alt="Vitest" height="30"> <img src=".github/readme/stack/playwright.svg" alt="Playwright" height="30">                                                                                                                                                                                                                                             |
| <img src=".github/readme/stack/categoria-devops.svg" alt="DevOps" height="30">                 | <img src=".github/readme/stack/docker.svg" alt="Docker" height="30"> <img src=".github/readme/stack/github-actions.svg" alt="GitHub Actions" height="30"> <img src=".github/readme/stack/cloudflare-r2.svg" alt="Cloudflare R2" height="30">                                                                                                                                                                                                                       |
| <img src=".github/readme/stack/categoria-acessibilidade.svg" alt="Acessibilidade" height="30"> | <img src=".github/readme/stack/wcag-2-2-aa.svg" alt="WCAG 2.2 AA" height="30">                                                                                                                                                                                                                                                                                                                                                                                     |

## Rodando localmente

Requisitos: PHP 8.4 (com `gd`, `exif` e `zip`), Composer, Node 22+, MariaDB 11 com o cliente e, para ver os e-mails, Docker. Com os bancos criados (`docs/INSTALL.md` §2):

```bash
cp .env.example .env   # preencha DB_PASSWORD
composer setup         # dependências, chave, migrations e frontend
php artisan db:seed    # opcional: artigos de demonstração
docker compose up -d mailpit
composer dev           # http://localhost:8000
```

O passo a passo completo, as variáveis do ambiente e os testes estão em [docs/INSTALL.md](docs/INSTALL.md); a produção, em [docs/DEPLOY.md](docs/DEPLOY.md).

Antes de um PR, rode `composer ci:check`: é o mesmo que o CI roda.

## Documentação

- [PRODUCT.md](PRODUCT.md): visão, usuários e princípios do produto
- [docs/REQUIREMENTS.md](docs/REQUIREMENTS.md): requisitos funcionais, perfis, estados, fluxos e escopo do MVP
- [docs/DECISIONS.md](docs/DECISIONS.md): decisões de produto e de arquitetura
- [docs/DATABASE.md](docs/DATABASE.md): tabelas do domínio e convenções de modelagem
- [docs/ROADMAP.md](docs/ROADMAP.md): fases e tarefas
- [docs/DESIGN.md](docs/DESIGN.md): design system, paleta do editor e uso do mascote
- [design/mascote/](design/mascote/): guia de identidade do mascote e script que gera as ilustrações
- [design/logo/](design/logo/): script que gera as variações da logo e os ícones do navegador
- [design/readme/](design/readme/): script que gera a capa e as pills da stack deste README
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): organização e convenções do código
- [docs/INSTALL.md](docs/INSTALL.md): instalação local, variáveis do ambiente e testes
- [docs/DEPLOY.md](docs/DEPLOY.md): produção, e-mail e backup
- [docs/QUALITY.md](docs/QUALITY.md): controle de qualidade, com a evidência de cada verificação
- [CONTRIBUTING.md](CONTRIBUTING.md): padrão de mensagens de commit
- [AGENTS.md](AGENTS.md): diretrizes de engenharia e processo de desenvolvimento

---

<p align="center">
  <img src="resources/images/mascote/lendo.webp" alt="" width="120"><br>
  <sub>Você chegou ao fim do README. Que tal escrever o próximo artigo?</sub>
</p>
