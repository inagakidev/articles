# he4rt ink

Publicação e leitura de artigos técnicos para a comunidade He4rt e para devs em geral. Visão do produto em [PRODUCT.md](PRODUCT.md).

## Documentação

- [PRODUCT.md](PRODUCT.md): visão, usuários e princípios do produto
- [docs/REQUIREMENTS.md](docs/REQUIREMENTS.md): requisitos funcionais, perfis, estados, fluxos e escopo do MVP
- [docs/DECISIONS.md](docs/DECISIONS.md): decisões de produto e de arquitetura
- [docs/DATABASE.md](docs/DATABASE.md): tabelas do domínio e convenções de modelagem
- [docs/ROADMAP.md](docs/ROADMAP.md): fases e tarefas
- [docs/DESIGN.md](docs/DESIGN.md): design system, paleta do editor e uso do mascote
- [design/mascote/](design/mascote/): guia de identidade do mascote e script que gera as ilustrações
- [design/logo/](design/logo/): script que gera as variações da logo e os ícones do navegador
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): organização e convenções do código
- [docs/INSTALL.md](docs/INSTALL.md): instalação local, variáveis do ambiente e testes
- [docs/DEPLOY.md](docs/DEPLOY.md): produção, e-mail e backup
- [docs/QUALITY.md](docs/QUALITY.md): controle de qualidade, com a evidência de cada verificação
- [CONTRIBUTING.md](CONTRIBUTING.md): padrão de mensagens de commit
- [AGENTS.md](AGENTS.md): diretrizes de engenharia e processo de desenvolvimento

## Stack

PHP 8.4, Laravel 13, React 19 com TypeScript, Inertia.js, Tailwind CSS 4, MariaDB, Pest e Vitest (via Vite+).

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
