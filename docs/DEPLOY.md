# Deploy em produção

Hospedagem decidida na D78: um VPS da Vultr em São Paulo, gerenciado pelo
Ploi, com MariaDB no próprio servidor e imagens no Cloudflare R2. Este
passo a passo cobre a p8-02 e a p8-04; o backup (p8-05) e a validação
(p8-06) têm as próprias tarefas.

> **Antes de abrir ao público:** o e-mail (seção 5) precisa estar conferido.
> Sem ele, ninguém confirma a conta nem recupera a senha.

## 1. Servidor

1. Na Vultr, crie um servidor **Cloud Compute**, região **São Paulo**, com
   pelo menos **2 GB de RAM** (PHP, MariaDB e o worker no mesmo servidor).
   Confira no painel o preço da região, que tem acréscimo.
2. No Ploi, conecte a conta da Vultr (ou adicione o servidor pelo IP) e crie
   um servidor do tipo **server** com:
    - PHP **8.4**, com as extensões `gd` (com WebP), `exif`, `intl`,
      `mbstring`, `pdo_mysql`, `bcmath`, `curl`, `xml` e `zip`;
    - **MariaDB**;
    - Node.js 22 ou mais novo (para o build do frontend).
3. Em **PHP Settings** do Ploi, deixe `upload_max_filesize` e
   `post_max_size` em pelo menos **12M** (as imagens têm até 10 MB). O
   `memory_limit` pode ficar no padrão: o processamento de imagens sobe para
   512 MB só enquanto roda (D81), e o servidor de 2 GB comporta.

## 2. Site

1. Crie o site com o domínio definitivo e ligue o **SSL** (Let's Encrypt).
2. Conecte o repositório do GitHub, branch `main`.
3. Ligue o **zero downtime deployment**.
4. Em **Deploy script**, cole o conteúdo de [`deploy/ploi-deploy.sh`](../deploy/ploi-deploy.sh).

## 3. Banco

1. Em **Databases**, crie o banco e um usuário só para ele. O banco só aceita
   conexões locais (p8-03).
2. A configuração do MariaDB fica em `/etc/mysql/mariadb.conf.d/`. A busca
   pode precisar de `innodb_ft_min_token_size` menor (D54); isso é decidido
   na p5-04.

## 4. Ambiente

1. Em **Environment**, preencha o `.env` a partir de
   [`.env.production.example`](../.env.production.example). Os segredos
   ficam só ali, nunca no repositório.
2. Gere a chave no servidor: `php artisan key:generate --show` e cole em
   `APP_KEY`.
3. No Cloudflare, crie o bucket **privado** de imagens e um token R2 com
   acesso só a esse bucket (D53); preencha as variáveis `R2_*`.
4. Se o domínio passar pelo proxy do Cloudflare, preencha `TRUSTED_PROXIES`
   com as faixas de IP do Cloudflare (ou `*`, se o servidor só aceitar
   conexões vindas dele): sem isso, a aplicação não sabe o IP real nem que a
   visita veio por https (`config/trustedproxy.php`).

## 5. E-mail (Resend, D106)

O plano gratuito do Resend basta para o MVP: 3.000 e-mails por mês e 100
por dia. Não troque de plano sem uma decisão nova (D106).

1. Crie a conta no Resend e adicione o domínio `he4rt.ink` na região
   **São Paulo (sa-east-1)**.
2. No DNS do Cloudflare, crie os registros que o Resend mostrar: SPF e DKIM
   (os dois sem o proxy, a nuvem cinza) e um DMARC, começando por
   `v=DMARC1; p=none; rua=mailto:privacidade@he4rt.ink`. Espere o Resend
   marcar o domínio como verificado.
3. Crie uma chave de API só com permissão de envio, restrita ao domínio, e
   cole em `RESEND_API_KEY`.
4. Em **Webhooks**, cadastre `https://he4rt.ink/webhooks/mail/resend` com os
   eventos `email.bounced` e `email.complained`, e cole o segredo
   (`whsec_...`) em `RESEND_WEBHOOK_SECRET`.
5. Confira o envio: `php artisan mail:test voce@exemplo.dev`. O comando
   envia na hora e mostra o erro do Resend, se houver.

Se um dia o limite diário estourar, os e-mails que falharem ficam nos jobs
com falha por 7 dias; no dia seguinte, `php artisan queue:retry all` os
reenvia.

## 6. Fila e agendador

1. Em **Queue**, crie um worker: conexão `database`, fila `default`,
   `--tries=3 --max-time=3600`. O deploy reinicia o worker sozinho.
2. Em **Scheduler**, adicione `php artisan schedule:run` a cada minuto. Ele
   apaga as contas não confirmadas, as trocas de e-mail vencidas, as imagens
   de artigo sem uso há 24 horas, as versões substituídas além das cinco
   mais recentes de cada artigo e os registros antigos.

## 7. Primeiro deploy

1. Clique em **Deploy**.
2. Pelo terminal do Ploi (SSH), crie a administradora:
   `php artisan admin:create voce@exemplo.dev`.
3. Entre em `/admin` com uma senha longa e única. O 2FA está desligado por enquanto (D84); se ele for religado antes do deploy, ative-o aqui e guarde os códigos de recuperação.
4. Faça um segundo deploy para conferir que ele se repete sem ajustes
   (p8-04).
