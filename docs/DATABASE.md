# DATABASE — he4rt ink

**Atualizado em:** 30/11/2026

As tabelas do domínio e as convenções de modelagem. As convenções gerais do banco (UTC, collation, datas, migrations reversíveis) estão na seção 3.6 do `DECISIONS.md`. As tabelas do próprio Laravel (`sessions`, `cache`, `jobs`, `failed_jobs`, `password_reset_tokens`) ficam de fora.

## 1. Convenções de modelagem

| Convenção                                                                                                  | Exemplo                                                     |
| ---------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| Tabelas no plural e em inglês, colunas em `snake_case`                                                     | `security_events.ip_address`                                |
| Tipos e estados como string, mapeados para um enum do domínio                                              | `type` → `App\Domain\Accounts\Enums\SecurityEventType`      |
| Registro de histórico só com `created_at`; nunca é alterado                                                | `SecurityEvent::UPDATED_AT = null`                          |
| Chave estrangeira para a conta vira nula quando a conta é excluída, se o registro precisa sobreviver a ela | `security_events.user_id` (`nullOnDelete`)                  |
| Prazo de retenção no método `prunable()` do modelo, com o `model:prune` diário                             | `SecurityEvent::prunable()`                                 |
| Registro que depende da conta e não tem valor sem ela é apagado junto                                      | `policy_acceptances.user_id` (`cascadeOnDelete`)            |
| Dado de referência que outros registros citam não é apagado enquanto citado                                | `policy_acceptances.policy_version_id` (`restrictOnDelete`) |

Na saída de uma conta, os registros de auditoria dela são anonimizados e apagados 12 meses depois (`REQUIREMENTS.md` §2.23, D101).

## 2. Diagrama

As tabelas principais e como se ligam. Ficam de fora as colunas, as tabelas de apoio (`policy_*`, `security_events`, `notifications`, `audit_logs`, `data_requests`) e as do Laravel.

```mermaid
erDiagram
    users ||--o{ articles : escreve
    articles ||--|{ article_versions : "tem versões"
    articles |o--o| article_versions : "versão em vigor"
    categories ||--o{ article_versions : classifica
    article_versions }o--o{ tags : "article_version_tag"
    articles ||--o{ article_images : "imagens enviadas"
    article_versions }o--o{ article_images : "article_version_image"
    articles ||--o{ comments : recebe
    comments ||--o{ comments : "respostas (até 3 níveis)"
    users ||--o{ comments : escreve
    users ||--o{ article_likes : curte
    articles ||--o{ article_likes : ""
    users ||--o{ comment_likes : curte
    comments ||--o{ comment_likes : ""
    users ||--o{ favorites : salva
    articles ||--o{ favorites : ""
    users ||--o{ reports : denuncia
    users ||--o{ penalties : recebe
    penalties ||--o| appeals : contestação
```

`reports` aponta para artigo, comentário ou perfil por `target` e `target_id`, sem chave estrangeira, porque a denúncia sobrevive ao conteúdo removido (RF-175).

## 3. Tabelas

### `users`

A conta (D72). Além das colunas do Laravel e do Fortify (`name`, `email`, `email_verified_at`, `password`, `remember_token` e as de 2FA):

| Coluna                        | Tipo               | Observação                                                                            |
| ----------------------------- | ------------------ | ------------------------------------------------------------------------------------- |
| `username`                    | string(30), único  | Minúsculas sem acento, números, `-` e `_`, começando por letra (RF-027 a RF-029)      |
| `locale`                      | string(5), `pt_BR` | Idioma da conta, usado nos e-mails enviados sem requisição (D62)                      |
| `is_admin`                    | boolean, `false`   | A administradora da instalação (D56, D75); fora do preenchimento em massa             |
| `bio`                         | string(300), nulo  | Bio do perfil público (RF-025)                                                        |
| `avatar_path`                 | string, nulo       | Caminho da foto no disco de mídia (`avatars/<uuid>.webp`, D77)                        |
| `avatar_color`                | string(16), nulo   | Cor do perfil, um pastel de `PastelColor`; nulo usa a derivada do nome (RF-390, D118) |
| `cover_path`                  | string, nulo       | Caminho da capa no disco de mídia (`covers/<uuid>.webp`, 1500 × 500, RF-391, D118)    |
| `profile_onboarded_at`        | timestamp, nulo    | Passou pela etapa do primeiro acesso, salvando ou pulando (RF-392, D118)              |
| `pending_email`               | string, nulo       | E-mail novo esperando a confirmação (RF-030)                                          |
| `pending_email_expires_at`    | timestamp, nulo    | Fim do prazo de 24 h da troca                                                         |
| `email_suppressed_at`         | timestamp, nulo    | O endereço voltou ou reclamou: não recebe mais e-mails até trocar (p6-17, D71)        |
| `email_suppressed_reason`     | string(20), nulo   | `bounce` ou `complaint`                                                               |
| `username_change_required_at` | timestamp, nulo    | Username considerado inadequado: troca obrigatória no próximo acesso (RF-178, D91)    |
| `username_change_policy_item` | string(10), nulo   | Item da Política citado na tela da troca                                              |
| `suspended_until`             | timestamp, nulo    | Suspensa até; oculta enquanto estiver no futuro (D92)                                 |
| `banned_at`                   | timestamp, nulo    | Banida; conta retida e oculta até acabar a chance de contestar (D92)                  |
| `deletion_requested_at`       | timestamp, nulo    | Pediu a exclusão; carência de 20 dias, depois a conta sai (D100)                      |

**Retenção:** conta que não confirma o e-mail em 7 dias é apagada no 8º dia (`User::prunable()`, RF-023), e username e e-mail ficam livres na hora. Nenhuma data de nascimento é guardada (RF-012).

### `policy_versions`

Versões das três políticas (RF-013, RF-272, D72, D73). O texto de cada versão fica em `resources/policies/<tipo>/<versão>.<idioma>.json`.

| Coluna         | Tipo       | Observação                                      |
| -------------- | ---------- | ----------------------------------------------- |
| `id`           | bigint     |                                                 |
| `type`         | string(20) | `terms` ou `privacy`                            |
| `version`      | string(20) | Rótulo exibido, como `1.0`                      |
| `draft`        | boolean    | Versão provisória, até a validação jurídica     |
| `published_at` | timestamp  | A versão em vigor é a mais recente já publicada |

Único em `(type, version)`.

### `policy_acceptances`

O aceite de cada pessoa (RF-013).

| Coluna              | Tipo      | Observação                                    |
| ------------------- | --------- | --------------------------------------------- |
| `id`                | bigint    |                                               |
| `user_id`           | bigint    | Apagado junto com a conta                     |
| `policy_version_id` | bigint    | A versão não pode ser apagada enquanto aceita |
| `accepted_at`       | timestamp |                                               |

Único em `(user_id, policy_version_id)`.

### `security_events`

Eventos de segurança da conta (RF-022, RF-024, D68, D69).

| Coluna       | Tipo              | Observação                                                                                 |
| ------------ | ----------------- | ------------------------------------------------------------------------------------------ |
| `id`         | bigint            |                                                                                            |
| `user_id`    | bigint, nulo      | A conta, quando o e-mail digitado pertence a uma. Nulo depois da exclusão da conta         |
| `type`       | string(40)        | `login_blocked`, `password_changed`, `email_changed`; os demais entram com as fatias deles |
| `email`      | string, nulo      | O e-mail digitado, para analisar tentativas contra contas inexistentes                     |
| `ip_address` | string(45), nulo  | IPv4 ou IPv6                                                                               |
| `user_agent` | string(512), nulo | Cortado em 512 caracteres                                                                  |
| `created_at` | timestamp         |                                                                                            |

Índice em `(type, created_at)`, usado pela retenção e pela análise do administrador.

**Retenção:** `login_blocked` some depois de 90 dias; os demais tipos ficam enquanto a conta existir.

### `categories`

Categorias fixas, administradas pela administradora (RF-124, D79). As dez iniciais são criadas pela migration.

| Coluna       | Tipo              | Observação                                                     |
| ------------ | ----------------- | -------------------------------------------------------------- |
| `slug`       | string(60), único | Não muda ao renomear, para os links de filtro seguirem válidos |
| `name_pt_br` | string(40), único | Nome em português                                              |
| `name_en`    | string(40), único | Nome em inglês                                                 |
| `color`      | string(20)        | Pastel do DESIGN §2.7 → `App\Domain\Shared\Enums\PastelColor`  |

### `tags`

| Coluna           | Tipo               | Observação                                                      |
| ---------------- | ------------------ | --------------------------------------------------------------- |
| `name`           | string(40), único  | Já normalizado (`TagName::normalize`, RF-128)                   |
| `loose_key`      | string(40), índice | Chave aproximada para sugerir uniões (`TagName::looseKey`, D79) |
| `blocked_at`     | timestamp, nulo    | Bloqueada não pode ser usada (RF-129)                           |
| `merged_into_id` | `tags.id`, nulo    | Unida a outra: vira apelido dela (`nullOnDelete`)               |

### `articles`

O artigo, independente das versões (REQUIREMENTS §5.1, D79).

| Coluna               | Tipo                        | Observação                                                                |
| -------------------- | --------------------------- | ------------------------------------------------------------------------- |
| `user_id`            | `users.id`, nulo            | Autoria; o artigo sobrevive à conta (`nullOnDelete`)                      |
| `state`              | string(20)                  | `unpublished` ou `published` → `ArticleState`                             |
| `slug`               | string(120), único, nulo    | Endereço `/artigos/{slug}`; nasce na primeira publicação e não muda (D83) |
| `current_version_id` | `article_versions.id`, nulo | A versão aprovada em vigor, a que o público lê                            |
| `first_published_at` | timestamp, nulo             | Primeira publicação (RF-137)                                              |
| `deleted_at`         | timestamp, nulo             | Na lixeira; o `state` fica guardado para a restauração (RF-340, RF-341)   |

### `article_versions`

Uma cópia completa do conteúdo, com o próprio estado (REQUIREMENTS §5.2, D79).

| Coluna                                        | Tipo                        | Observação                                                                 |
| --------------------------------------------- | --------------------------- | -------------------------------------------------------------------------- |
| `article_id`                                  | `articles.id`               | Apagada junto com o artigo (`cascadeOnDelete`)                             |
| `status`                                      | string(20)                  | `draft`, `pending`, `approved`, `rejected`, `superseded` → `VersionStatus` |
| `title`                                       | string(150), nulo           | RF-078; o rascunho pode ficar vazio (RF-318)                               |
| `content`                                     | JSON, nulo                  | Documento do Tiptap (D51)                                                  |
| `content_text`                                | longtext, nulo              | Texto puro, para busca e contagens                                         |
| `language`                                    | string(5), nulo             | `pt_BR` ou `en` (RF-094)                                                   |
| `category_id`                                 | `categories.id`, nulo       | Não deixa apagar a categoria em uso (`restrictOnDelete`, RF-126)           |
| `based_on_id`                                 | `article_versions.id`, nulo | A versão de onde o rascunho partiu                                         |
| `submitted_at`, `decided_at`                  | timestamp, nulo             | Envio e decisão da revisão                                                 |
| `decided_by_id`                               | `users.id`, nulo            | Quem decidiu (`nullOnDelete`)                                              |
| `decision_reason`                             | text, nulo                  | Justificativa da rejeição ou despublicação                                 |
| `draft_slot`, `pending_slot`, `approved_slot` | gerada, única               | `article_id` quando o status bate; garante RF-351 no banco                 |
| `cover_image_id`                              | `article_images.id`, nulo   | Capa (`nullOnDelete`)                                                      |
| `cover_alt`                                   | string(250), nulo           | Texto alternativo da capa, exigido no envio (RF-318)                       |
| `cover_decorative`                            | boolean, `false`            | Capa decorativa, sem texto alternativo                                     |

A coluna `decision_policy_item` (string(10), nula) guarda o item da Política de conteúdo citado na rejeição ou despublicação (RF-107, D87).

Índice FULLTEXT `article_versions_search` em `title` e `content_text`, consultado só pelo `ArticleSearch` (D54, D85).

### `article_version_tag`

Tags de cada versão (chave composta). Apagar a versão ou a tag apaga a ligação.

### `article_images`

Imagens enviadas para um artigo (RF-079 a RF-091, D52, D81). Os arquivos ficam no disco de mídia em `images/<uuid>/original.webp` e `images/<uuid>/<largura>.webp`.

| Coluna       | Tipo             | Observação                                                    |
| ------------ | ---------------- | ------------------------------------------------------------- |
| `uuid`       | uuid, único      | Nome no disco e na URL; o id numérico não aparece             |
| `article_id` | `articles.id`    | Apagada junto com o artigo (`cascadeOnDelete`)                |
| `user_id`    | `users.id`, nulo | Quem enviou (`nullOnDelete`)                                  |
| `width`      | smallint         | Largura do original tratado (até 3.200 px)                    |
| `height`     | smallint         | Altura do original tratado                                    |
| `size`       | int              | Bytes do original tratado                                     |
| `variants`   | JSON, nulo       | Larguras já geradas pela fila (480, 960, 1600, só as menores) |

Índice em `created_at`, para a limpeza das imagens sem uso (p4-11).

### `article_version_image`

Imagens citadas por cada versão, no texto ou na capa (chave composta). Decide quem pode ver a imagem (RF-090) e o que a limpeza preserva. Recalculada a cada salvamento do rascunho.

### `audit_logs`

Registro das ações administrativas (RF-291 a RF-293, D87). Só inclusões: o modelo `AuditLog` recusa alterar e apagar.

| Coluna                       | Tipo                  | Observação                                                                             |
| ---------------------------- | --------------------- | -------------------------------------------------------------------------------------- |
| `actor_id`                   | `users.id`, nulo      | Quem fez; nulo nas rotinas automáticas (lixeira vencida)                               |
| `action`                     | string(40)            | `AuditAction`                                                                          |
| `subject_type`, `subject_id` | string(40), id, nulos | O alvo, enquanto existir                                                               |
| `subject_label`              | string(255)           | O alvo em texto (“Título” de @username), legível depois que o alvo some                |
| `policy_item`                | string(10), nulo      | Item da Política de conteúdo citado                                                    |
| `reason`                     | text, nulo            | Justificativa                                                                          |
| `details`                    | JSON, nulo            | Contexto da ação (edição ou artigo novo, nome anterior da categoria); nunca o conteúdo |
| `subject_removed_at`         | timestamp, nulo       | Quando a conta de que o registro trata saiu; apagado 12 meses depois (D101)            |
| `created_at`                 | timestamp             | Sem `updated_at`: registro não muda                                                    |

### `comments`

Comentários e respostas dos artigos (RF-140 a RF-150, D88). Excluir o artigo, a conta ou o comentário de cima apaga o comentário (`cascadeOnDelete`).

| Coluna       | Tipo                | Observação                                     |
| ------------ | ------------------- | ---------------------------------------------- |
| `article_id` | `articles.id`       | Artigo comentado                               |
| `user_id`    | `users.id`          | Quem escreveu                                  |
| `parent_id`  | `comments.id`, nulo | Comentário respondido; nulo no primeiro nível  |
| `depth`      | tinyint             | Nível (1 a 3), para não recalcular pela cadeia |
| `body`       | text                | Texto puro, até 2000 caracteres                |
| `edited_at`  | timestamp, nulo     | Última edição que mudou o texto                |

Índices em (`article_id`, `created_at`) para a leitura e em (`user_id`, `created_at`) para o intervalo entre comentários.

### `article_likes` e `comment_likes`

Curtidas (RF-151, RF-152, D88). Chave primária (`article_id`, `user_id`) e (`comment_id`, `user_id`): a curtida duplicada é impedida pelo banco. Só `created_at`. `article_likes` tem índice em (`article_id`, `created_at`), para "Mais curtidos" no período de popularidade.

### `favorites`

Artigos salvos nos favoritos (RF-159 a RF-162, D89). Chave primária (`article_id`, `user_id`): o favorito duplicado é impedido pelo banco. Só `created_at`, que ordena "Salvos recentemente" e que o "Desfazer" devolve. Excluir o artigo de vez ou a conta apaga o favorito (`cascadeOnDelete`); um artigo na lixeira ou despublicado continua na lista como indisponível. Índice em (`user_id`, `created_at`) para a lista de cada pessoa.

### `notifications`

Notificações dentro do site (RF-179 a RF-192, D90), na tabela das notificações do Laravel: `id` (uuid), `type`, `notifiable` (a conta), `data` (JSON), `read_at` e os timestamps. O `type` diz o que aconteceu (`article.approved`, `article.rejected`, `article.unpublished`, `article.deleted`, `comment.posted`, `comment.replied`, `like.received`); `data` guarda só o que o texto precisa (título, item da Política, nome de quem comentou, trecho e o link), nunca a justificativa nem quem curtiu. As curtidas de um item viram uma linha só enquanto não lida, com os ids de quem curtiu apenas para não contar a mesma pessoa duas vezes.

**Retenção:** apagadas pelo `model:prune` diário 90 dias depois da última novidade (`Notification::prunable()`, RF-191). Índice em `updated_at` para isso.

### `reports`

Denúncias de artigos, comentários e perfis (RF-164 a RF-178, D91). Não guardam cópia do conteúdo: a análise é sobre o item como está agora (RF-174).

| Coluna                        | Tipo                         | Observação                                                                                                                                            |
| ----------------------------- | ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `reporter_id`                 | `users.id`, nulo             | Quem denunciou (`nullOnDelete`: a denúncia fica se a conta sair, RF-373)                                                                              |
| `target`, `target_id`         | string(20), id               | `article`, `comment` ou `profile` e o id do item                                                                                                      |
| `reason`                      | string(20)                   | `spam`, `offensive`, `plagiarism`, `misleading` ou `other`                                                                                            |
| `details`                     | text, nulo                   | Texto livre, obrigatório em `other`, até 500 caracteres                                                                                               |
| `status`                      | string(20)                   | `open`, `upheld`, `dismissed` ou `removed` (conteúdo excluído antes da análise)                                                                       |
| `open`                        | boolean, nulo                | `true` enquanto aberta e nulo depois: o índice único em (`reporter_id`, `target`, `target_id`, `open`) deixa uma só aberta por pessoa e item (RF-167) |
| `outcome`                     | string(30), nulo             | Desfecho da decisão                                                                                                                                   |
| `policy_item`                 | string(10), nulo             | Item da Política, só nas procedentes (RF-173)                                                                                                         |
| `justification`               | text, nulo                   | Justificativa da decisão (RF-171)                                                                                                                     |
| `decided_by_id`, `decided_at` | `users.id`, timestamp, nulos | Quem decidiu e quando                                                                                                                                 |

Índice em (`status`, `target`, `target_id`) para a lista do painel, agrupada por item.

### `penalties`

Suspensões e banimentos (RF-206 a RF-243, D92). O histórico não se reescreve: o estado sai das datas e da contestação (ativa sem `ended_at`; anulada com contestação aceita).

| Coluna                  | Tipo             | Observação                                                                     |
| ----------------------- | ---------------- | ------------------------------------------------------------------------------ |
| `user_id`               | `users.id`       | Quem foi penalizada (`cascadeOnDelete`)                                        |
| `decided_by_id`         | `users.id`, nulo | Quem aplicou (`nullOnDelete`)                                                  |
| `type`                  | string(20)       | `suspension` ou `ban`                                                          |
| `policy_item`, `reason` | string(10), text | Item da Política e justificativa, que vão no e-mail                            |
| `starts_at`, `ends_at`  | timestamps       | Início e, na suspensão, o fim (7, 15 ou 30 dias)                               |
| `appeal_deadline_at`    | timestamp, nulo  | Até quando dá para contestar (7 dias; reaberto por mais 7 no banimento retido) |
| `ended_at`              | timestamp, nulo  | Fim no prazo, pela reativação ou pela contestação aceita                       |

### `appeals`

Contestações (RF-228 a RF-242). Uma por penalidade (índice único em `penalty_id`), de quem foi penalizada (`user_id`); `justification` é o texto da pessoa, `status` é `open`, `accepted` ou `rejected`, e a decisão guarda `decided_by_id`, `decision_reason` e `decided_at`. A coluna `reopen_deadline_at` não é usada: a reabertura do prazo muda `penalties.appeal_deadline_at` (débito: remover).

### `data_requests`

Pedidos de dados pessoais (LGPD, RF-384 a RF-389, D102), feitos sem login. `protocol` é o número mostrado à pessoa (`LGPD-2026-0142`); `type` é `access`, `copy`, `correction`, `deletion`, `sharing` ou `other`; `status` é `awaiting_confirmation` (até abrir o link do e-mail), `in_review` (com `confirmed_at`, prazo de 15 dias) ou `answered` (com `answer`, `answered_by_id` e `answered_at`). Guarda nome, e-mail e o idioma do pedido para a resposta. Sem confirmação em 24 horas, sai; respondido, sai 12 meses depois da resposta.
