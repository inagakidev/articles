# Instalação e configuração

Como rodar o he4rt ink na sua máquina, do zero, e o que cada variável do `.env` controla. A produção tem o próprio roteiro em [`DEPLOY.md`](DEPLOY.md).

## 1. Requisitos

| O quê    | Versão                                                | Para quê                                                   |
| -------- | ----------------------------------------------------- | ---------------------------------------------------------- |
| PHP      | 8.4, com `pdo_mysql`, `gd` (com WebP), `exif` e `zip` | A aplicação; `gd` trata as imagens e `zip` abre os backups |
| Composer | 2                                                     | Dependências do PHP                                        |
| Node     | 22 ou mais novo                                       | Frontend (o CI usa o 22)                                   |
| MariaDB  | 11, com o cliente (`mariadb` e `mariadb-dump`)        | O banco; o cliente faz e restaura os backups               |
| Docker   | Opcional                                              | A caixa de entrada de teste (Mailpit)                      |

As imagens dos artigos têm até 10 MB, e o PHP costuma vir com limite de envio de 2 MB. No `php.ini` do PHP de linha de comando (`php --ini` mostra qual é), use `upload_max_filesize = 12M` e `post_max_size = 12M`.

## 2. Banco de dados

Crie os dois bancos e o usuário da aplicação, como administrador do MariaDB (troque `SENHA` por uma senha local). O usuário só tem acesso a esses bancos (menor privilégio):

```sql
CREATE DATABASE articles CHARACTER SET utf8mb4 COLLATE utf8mb4_uca1400_ai_ci;
CREATE DATABASE articles_testing CHARACTER SET utf8mb4 COLLATE utf8mb4_uca1400_ai_ci;
CREATE USER 'articles'@'localhost' IDENTIFIED BY 'SENHA';
CREATE USER 'articles'@'127.0.0.1' IDENTIFIED BY 'SENHA';
GRANT ALL PRIVILEGES ON articles.* TO 'articles'@'localhost';
GRANT ALL PRIVILEGES ON articles_testing.* TO 'articles'@'localhost';
GRANT ALL PRIVILEGES ON articles.* TO 'articles'@'127.0.0.1';
GRANT ALL PRIVILEGES ON articles_testing.* TO 'articles'@'127.0.0.1';
```

`articles` é o banco de desenvolvimento; `articles_testing`, o dos testes, que a suíte apaga e recria.

## 3. Aplicação

1. Copie o ambiente e preencha `DB_PASSWORD` com a senha do passo 2:

    ```bash
    cp .env.example .env
    ```

2. Instale as dependências, gere a chave, rode as migrations, compile o frontend e ative o hook das mensagens de commit:

    ```bash
    composer setup
    ```

3. Se quiser ver as telas com conteúdo, carregue os dados de demonstração (seis artigos publicados e a conta `test@example.com`, senha `password`). Só em desenvolvimento:

    ```bash
    php artisan db:seed
    ```

4. Suba a caixa de entrada de teste. Todo e-mail enviado pela aplicação aparece em http://localhost:8025, e nada sai da máquina:

    ```bash
    docker compose up -d mailpit
    ```

    Sem Docker, use `MAIL_MAILER=log` no `.env`: os e-mails vão para `storage/logs/laravel.log`.

5. Suba o servidor, a fila, o agendador, os logs e o Vite de uma vez:

    ```bash
    composer dev
    ```

    A aplicação fica em http://localhost:8000. Depois de mudar o `.env`, reinicie o `composer dev`: a fila e o agendador guardam a configuração de quando subiram.

6. Crie a administradora da instalação (só uma no MVP). O comando pede nome, username e senha; com o e-mail de uma conta que já existe, ele a promove:

    ```bash
    php artisan admin:create voce@exemplo.dev
    ```

    O painel fica em http://localhost:8000/admin. O 2FA está desligado por enquanto (D84); para religar, mude `admin_two_factor` para `true` em `config/auth.php`, e o primeiro acesso pede a ativação.

## 4. Testes

1. Instale o navegador dos testes de navegador (uma vez):

    ```bash
    npx playwright install chromium
    ```

    No Linux Mint, que o Playwright não reconhece, use `PLAYWRIGHT_HOST_PLATFORM_OVERRIDE=debian13-x64 npx playwright install chromium`.

2. Rode tudo o que o CI roda:

    ```bash
    composer ci:check
    ```

| Comando                 | O que faz                                                 |
| ----------------------- | --------------------------------------------------------- |
| `composer ci:check`     | Tudo abaixo, na ordem do CI                               |
| `composer test`         | Pint, PHPStan e os testes Pest                            |
| `php artisan test`      | Só os testes Pest                                         |
| `npm test`              | Testes Vitest dos componentes                             |
| `npm run check`         | Formatação e lint do frontend e da documentação           |
| `npm run types:check`   | Tipos do TypeScript                                       |
| `npm run test:contrast` | Contraste de cada par de cores dos tokens, nos dois temas |

Os testes Pest usam o banco `articles_testing`. As suítes `tests/Search` (FULLTEXT) e `tests/Backup` (dump e restauração do banco) migram o banco a cada teste e rodam por último, porque só enxergam dados confirmados. Os testes de navegador usam o frontend compilado: depois de mudar as telas, rode `npm run build` antes deles.

## 5. Variáveis do ambiente

O `.env.example` traz os valores de desenvolvimento; o `.env.production.example`, os de produção. Os segredos ficam só no `.env`, nunca no repositório.

| Variável                              | Desenvolvimento                   | Produção                                           | Para quê                                                     |
| ------------------------------------- | --------------------------------- | -------------------------------------------------- | ------------------------------------------------------------ |
| `APP_ENV`, `APP_DEBUG`                | `local`, `true`                   | `production`, `false`                              | Com `APP_DEBUG=false`, nenhum detalhe de erro aparece (D103) |
| `APP_URL`                             | `http://localhost:8000`           | O endereço público, com https                      | Links dos e-mails e das imagens                              |
| `DB_*`                                | O banco do passo 2                | O banco do servidor (`DEPLOY.md`)                  | MariaDB                                                      |
| `QUEUE_CONNECTION`                    | `database`                        | `database`                                         | E-mails e imagens saem pela fila (D67)                       |
| `MEDIA_DISK`                          | `media` (`storage/app/media`)     | `r2`, com `R2_*`                                   | Onde ficam as imagens (D53)                                  |
| `MAIL_MAILER`                         | `smtp` (Mailpit) ou `log`         | `resend`, com `RESEND_*`                           | Envio de e-mails (D106)                                      |
| `MAIL_FROM_ADDRESS`, `MAIL_FROM_NAME` | Qualquer                          | `nao-responda@` do domínio verificado              | Remetente                                                    |
| `BACKUP_DISK`                         | `backups` (`storage/app/backups`) | `r2-backups`, com `BACKUP_R2_*`                    | Destino dos backups (D107)                                   |
| `BACKUP_ARCHIVE_PASSWORD`             | Opcional                          | Obrigatória, guardada também fora do servidor      | Cifra os backups                                             |
| `BACKUP_NOTIFY_EMAIL`                 | —                                 | Quem recebe os avisos de falha                     | Avisos do backup                                             |
| `PRIVACY_EMAIL`, `CONTACT_EMAIL`      | Padrão do `config/app.php`        | Os endereços reais                                 | Contatos citados nas políticas (D73)                         |
| `TRUSTED_PROXIES`                     | —                                 | As faixas do Cloudflare, se o proxy estiver ligado | IP real e https atrás do proxy                               |
| `SESSION_SECURE_COOKIE`               | —                                 | `true`                                             | Cookie de sessão só por https                                |

## 6. Problemas comuns

- **"Vite manifest not found" ou telas antigas:** rode `npm run build`, ou deixe o `composer dev` ligado.
- **Erro de coluna ou tabela que não existe:** faltou migração; rode `php artisan migrate`.
- **E-mail não chega no Mailpit:** confira se o contêiner está de pé (`docker compose ps`) e se a fila está rodando (o `composer dev` sobe a fila).
- **Imagem maior que 2 MB recusada:** ajuste o `php.ini` (seção 1).

## 7. Prévia em outros aparelhos

Para abrir o projeto no celular ou em outro computador, um túnel da Cloudflare expõe a aplicação local num endereço https temporário, sem conta:

1. Pare o `composer dev` (o Vite de desenvolvimento não passa pelo túnel) e compile o frontend: `npm run build`.
2. No `.env`, use `APP_DEBUG=false` (quem tiver o link veria os detalhes dos erros) e `TRUSTED_PROXIES=127.0.0.1,::1`.
3. Suba a aplicação e a fila: `php artisan serve` e `php artisan queue:listen`.
4. Abra o túnel com o [cloudflared](https://github.com/cloudflare/cloudflared/releases): `cloudflared tunnel --url http://127.0.0.1:8000`. O endereço `https://….trycloudflare.com` aparece no terminal e muda a cada vez.

O link funciona enquanto o computador e o túnel estiverem ligados. Contas novas não conseguem confirmar o e-mail na prévia: os e-mails continuam no Mailpit.
