# DECISIONS — he4rt ink

**Atualizado em:** 23/11/2026

Registro das decisões de produto e de arquitetura, com contexto, alternativas consideradas e impacto. Os requisitos resultantes estão em `REQUIREMENTS.md`; a visão do produto está em `PRODUCT.md`.

Cada decisão tem um destes status:

- **Aprovada:** decidida explicitamente.
- **Recomendada:** sugestão técnica ainda não aprovada.
- **Pendente:** sem decisão.

---

## 1. Decisões da auditoria da P1 — Prioridade 1

### A01 — Estado do artigo separado do estado da versão

- **Status:** Aprovada (12/11/2026).
- **Contexto:** a tabela de transições original fazia um artigo publicado sair do ar ao ser editado e virar "rejeitado" quando a edição era recusada, contrariando as regras de edição.
- **Decisão:** o artigo tem estado próprio (não publicado, publicado, na lixeira) e cada versão tem o seu (rascunho, pendente, aprovada em vigor, rejeitada, substituída). A versão enviada é um retrato congelado. Com uma versão pendente, o autor pode continuar editando e pode retirá-la da fila.
- **Alternativas descartadas:** um único estado por artigo; bloquear a edição enquanto há versão pendente; permitir edição sem possibilidade de retirada.
- **Impacto:** define a modelagem de artigos e versões, a fila de moderação, as seções de "Meus artigos" e a regra de visibilidade pública.

### A02 — Artigos após a exclusão definitiva da conta

- **Status:** Aprovada (12/11/2026).
- **Contexto:** o documento não dizia o que acontecia com os artigos após a exclusão definitiva.
- **Decisão:** os artigos permanecem no ar com o autor anonimizado. A tela de exclusão informa que o usuário pode mandar artigos para a lixeira antes. Durante a carência de 20 dias, perfil, comentários e curtidas ficam ocultos; os artigos continuam visíveis com o nome do autor.
- **Alternativas descartadas:** excluir os artigos junto com a conta; perguntar ao usuário em um fluxo próprio; manter tudo visível durante a carência; ocultar só o perfil.
- **Impacto:** preserva links e conteúdo usado pela comunidade; exige um "autor anonimizado" no modelo; afeta denúncias (ver derivadas).

### A03 — Penalidades durante a exclusão voluntária

- **Status:** Aprovada (12/11/2026).
- **Contexto:** a regra original impedia suspender uma conta em exclusão, permitindo fugir da suspensão pedindo exclusão e cancelando depois. O mesmo ponto aparecia como pendente.
- **Decisão:** uma conta em carência pode ser penalizada; se o usuário cancelar a exclusão, a penalidade continua valendo. Banimento durante a carência é executado imediatamente. Um usuário suspenso só pode pedir a exclusão depois que a suspensão terminar.
- **Alternativas descartadas:** bloquear o cancelamento enquanto houver processo aberto; manter a regra original.
- **Impacto:** fecha a brecha e remove a pendência original. Ponto de atenção: a LGPD trata a exclusão como direito do titular; manter um canal de contato para pedidos feitos durante a suspensão e validar com assessoria jurídica.

### A04 — Retenção da conta no banimento e fim da restauração após exclusão

- **Status:** Aprovada (12/11/2026).
- **Contexto:** o documento prometia restaurar conta e perfil depois do banimento e da exclusão definitiva, mas mandava apagá-los antes de qualquer contestação.
- **Decisão:** no banimento, conteúdos e interações são excluídos imediatamente; conta e perfil ficam retidos, ocultos e inacessíveis até o fim do prazo de contestação ou até a decisão de uma contestação em análise, e então são excluídos. Após a exclusão definitiva voluntária, não há restauração; uma contestação aceita apenas anula a penalidade no histórico. A reabertura do prazo de contestação só é possível enquanto a conta estiver retida.
- **Alternativas descartadas:** banimento sem retenção e sem restauração; reabertura sempre possível sem restauração; proibir a reabertura.
- **Impacto:** torna a contestação de banimento cumprível; cria um período curto e justificado de retenção.

### A05 — Suspensão oculta em vez de apagar

- **Status:** Aprovada (12/11/2026).
- **Contexto:** a suspensão apagava rascunhos, pendentes e rejeitadas, mas preservava a lixeira; uma contestação aceita não devolvia o conteúdo.
- **Decisão:** durante a suspensão, rascunhos, rejeitadas e lixeira ficam ocultos e preservados; versões pendentes saem da fila e voltam a ser rascunho. Na reativação, tudo volta.
- **Alternativa descartada:** manter a exclusão e registrar a perda.
- **Impacto:** suspensões revertidas não causam perda; a lixeira deixa de ser exceção.

### A06 — Término da suspensão e reativação após contestação

- **Status:** Aprovada (12/11/2026); a reativação após contestação aceita foi alterada pela D63 (19/11/2026): passa a ser imediata, sem autorização.
- **Decisão:** a suspensão termina automaticamente no fim do prazo, com aviso por e-mail. Com contestação de suspensão aceita, a penalidade é anulada e um administrador autoriza a reativação, com justificativa registrada. A contestação é feita pelo link do e-mail da penalidade, sem login.
- **Alternativas descartadas:** reativação sempre manual; reativação imediata ao aceitar a contestação.
- **Impacto:** elimina a dependência de ação manual no fim da suspensão; resolve o acesso ao formulário de contestação com a conta inacessível.

### A07 — Ciclo das denúncias e despublicação

- **Status:** Aprovada (12/11/2026).
- **Contexto:** denúncias não tinham motivo, status nem desfecho; o administrador só tinha medidas extremas para artigos publicados.
- **Decisão:** denúncias têm motivo, status (aberta, procedente, improcedente) e decisão com justificativa; um usuário pode ter uma denúncia aberta por item. O denunciante recebe apenas o aviso de que a denúncia foi analisada. Perfis (bio, foto e username) podem ser denunciados. O administrador pode despublicar um artigo com justificativa; o artigo volta ao autor pelo fluxo da rejeição. A exclusão permanente pelo administrador exige justificativa e notifica o autor.
- **Alternativas descartadas:** ciclo sem despublicação; informar o desfecho ao denunciante; nenhum retorno; denúncias só de artigos e comentários.
- **Impacto:** dá desfechos ao painel de denúncias; adiciona uma ação proporcional reaproveitando o fluxo de rejeição.

### A08 — Administração no MVP

- **Status:** Aprovada (12/11/2026).
- **Decisão:** o MVP tem um único administrador, criado na instalação. Com um único administrador, as regras de conflito de interesse ficam dispensadas. A tela de gestão de administradores fica para depois do MVP; quando existir, a gestão será pelo painel. Códigos de recuperação do 2FA são obrigatórios.
- **Alternativas descartadas:** exigir no mínimo dois administradores; gestão por comando no servidor; tela de gestão no MVP.
- **Riscos assumidos:** o único administrador aprova os próprios artigos e julga contestações das penalidades que aplicou; perda de acesso do administrador depende dos códigos de recuperação.

### A09 — Escopo do MVP

- **Status:** Aprovada (12/11/2026).
- **Decisão:** classificação da seção 8 de `REQUIREMENTS.md`, incluindo no MVP as notificações internas, os e-mails, a interface completa em PT e EN, a contestação de penalidades e o WCAG 2.2 AA como piso.
- **Alternativas descartadas:** notificações internas depois do MVP; MVP só em PT com estrutura pronta para EN.
- **Risco assumido:** MVP grande para um projeto de portfólio; moderação e mídia são os blocos mais caros.

### A10 — Mudanças em relação ao plano anterior

- **Status:** Aprovada (12/11/2026).
- **Decisão:** o editor é Rich Text, substituindo o Markdown do plano anterior. As curtidas em comentários voltam ao escopo (haviam sido omitidas por esquecimento).
- **Impacto:** o Rich Text exige regras de acessibilidade para cores e destaques (A15) e sanitização mais cuidadosa. A regra "um usuário não curte o mesmo comentário mais de uma vez" continua válida. O `PRODUCT.md` e o painel de acompanhamento precisam refletir as mudanças.

### A11 — Organização da documentação

- **Status:** Aprovada (12/11/2026).
- **Decisão:** os requisitos ficam em `REQUIREMENTS.md`, as decisões e a arquitetura em `DECISIONS.md`, e o `PRODUCT.md` continua curto e estratégico, no padrão product.md.
- **Impacto:** o antigo product.md (documento de requisitos) foi dividido entre esses arquivos sem alteração de decisões além das registradas acima.

## 1b. Decisões da auditoria da P1 — Prioridade 2

### A12 — Termos, políticas e idade mínima

- **Status:** Aprovada (12/11/2026).
- **Contexto:** a moderação se apoiava em "conteúdo inadequado" sem uma política pública; faltavam política de privacidade e idade mínima.
- **Decisão:** três páginas públicas (Termos de uso, Política de conteúdo, Política de privacidade); aceite de Termos e Privacidade no cadastro com registro de data e versão, e novo aceite no próximo login quando mudarem. Rejeições, despublicações e penalidades indicam o item da Política de conteúdo violado, além da justificativa. Idade mínima de 16 anos, por autodeclaração, sem armazenar data de nascimento. Apenas cookies essenciais no MVP.
- **Alternativas descartadas:** aceite sem nova versão; justificativa só em texto; idades mínimas de 18 ou 13 anos; data de nascimento no cadastro.
- **Ponto de atenção:** validar com assessoria jurídica os requisitos da LGPD para adolescentes, cookies e pedidos de titulares.

### A13 — Leitura pública dos comentários

- **Status:** Aprovada (12/11/2026).
- **Decisão:** todos leem os comentários, inclusive visitantes; só usuários verificados participam. Para quem não pode participar, não há formulário nem convite.
- **Alternativas descartadas:** leitura só para verificados; leitura só para usuários logados.
- **Impacto:** comentários ficam públicos e indexáveis, com o nome do autor; a Política de privacidade precisa informar isso.

### A14 — Exclusão em cascata e evidências de denúncia

- **Status:** Aprovada (12/11/2026).
- **Decisão:** excluir um comentário apaga todas as respostas, em todos os casos, inclusive no banimento. A denúncia não guarda cópia do conteúdo denunciado.
- **Alternativas descartadas:** marcador "comentário removido" mantendo as respostas; cópia do conteúdo na denúncia.
- **Riscos assumidos:** uma pessoa pode apagar respostas úteis de terceiros ao excluir o comentário de origem; o autor de um conteúdo denunciado pode editá-lo ou excluí-lo antes da análise, e o administrador vê apenas a versão atual.

### A15 — Acessibilidade do editor e das imagens

- **Status:** Aprovada (12/11/2026).
- **Decisão:** cores de texto e destaques vêm de uma paleta fixa, com variações para os temas claro e escuro, todas com contraste mínimo de 4,5:1; o artigo guarda o nome da cor. Sublinhado e texto justificado saem do editor. Texto alternativo obrigatório, com opção explícita de imagem decorativa; legenda opcional.
- **Alternativas descartadas:** remover cores e destaques; manter sublinhado ou justificado; texto alternativo opcional com conformidade parcial.
- **Impacto:** mantém o piso WCAG 2.2 AA sem exceções; exige a paleta em `DESIGN.md`.

### A16 — Imagens

- **Status:** Aprovada (12/11/2026).
- **Decisão:** formatos JPG, PNG e WebP (sem SVG e GIF); metadados removidos no upload; imagens de versões pendentes privadas até a aprovação; limite de cinco imagens internas por versão; são guardadas as 5 versões substituídas mais recentes por artigo.
- **Alternativas descartadas:** aceitar GIF; guardar todas as versões ou as 10 mais recentes.
- **Impacto:** reduz riscos de XSS e de exposição de localização; limita o crescimento do armazenamento.

### A18 — Notificações e e-mails

- **Status:** Aprovada (12/11/2026).
- **Decisão:** aviso ao e-mail antigo quando o e-mail é alterado; aviso de senha alterada; notificação de perfil moderado. O autor de um comentário removido por outra pessoa não é avisado. "Notificações pausadas" significa que as existentes ficam guardadas e o prazo de 90 dias para de contar. Denúncia cujo conteúdo foi excluído antes da análise é encerrada como "conteúdo removido".
- **Alternativas descartadas:** avisar o autor do comentário removido pelo administrador ou pelo autor do artigo.

### A19 — Username, contas não verificadas e troca de e-mail

- **Status:** Aprovada (12/11/2026).
- **Decisão:** username de 3 a 30 caracteres, só minúsculas sem acento, números, hífen e sublinhado, começando por letra, com palavras reservadas. Username liberado fica disponível imediatamente. Contas não verificadas em 7 dias são excluídas. Na troca de e-mail, o usuário segue verificado com o antigo até confirmar o novo em até 24 horas.
- **Alternativas descartadas:** bloquear o username liberado por 90 dias com redirecionamento; nunca reutilizar; excluir contas não verificadas em 30 dias ou mantê-las.
- **Risco assumido:** outra pessoa pode assumir imediatamente o username de alguém conhecido, e links antigos do perfil passam a apontar para ela.

### A20 — Retenção e auditoria

- **Status:** Aprovada (12/11/2026).
- **Decisão:** tabela única de retenção (seção 2.23 de `REQUIREMENTS.md`), incluindo imagens órfãs em 24 horas, denúncias encerradas em 12 meses e tentativas suspeitas de login em 90 dias. A auditoria só aceita inclusões; a única remoção é a da tabela de retenção. A exclusão permanente de artigo é auditada sem conteúdo. Das ações de autores, só eventos de segurança da conta são auditados.
- **Alternativas descartadas:** auditar ações editoriais dos autores; não auditar autores.
- **Impacto:** resolve a contradição entre "preservar o histórico" e a retenção de 12 meses.

### A23 — Entidades conceituais e stack

- **Status:** Aprovada (12/11/2026).
- **Decisão:** acrescentar Penalty, AccountDeletionRequest, SecurityEvent, PolicyVersion e PolicyAcceptance, e ligar ArticleImage às versões. Banco de dados: MariaDB. Stack confirmada: PHP 8.4, Laravel 13, React com TypeScript, Inertia.js, Tailwind CSS, Pest e Vitest.
- **Alternativa descartada:** MySQL.

## 1c. Decisões da auditoria da P1 — Prioridade 3 e pendências originais

### A17 — Descoberta

- **Status:** Aprovada (12/11/2026).
- **Decisão:** ordenação padrão "mais curtidos dos últimos 30 dias". A popularidade é o período em que as curtidas são contadas (7, 30 ou 90 dias, ou histórico completo), com padrão de 30 dias. O artigo mostra a data da primeira publicação, com "atualizado em" quando houver nova versão aprovada; "mais recentes" usa a primeira publicação.
- **Alternativas descartadas:** ordenação padrão por mais recentes ou por curtidas no histórico completo; retirar o filtro de popularidade; usar a data da última versão aprovada.
- **Impacto técnico:** a listagem pública precisa de contagens de curtidas pré-calculadas por período.

### A21 — Campos obrigatórios e lixeira com versão pendente

- **Status:** Aprovada (12/11/2026).
- **Decisão:** para enviar, são obrigatórios título, conteúdo, categoria, idioma e o texto alternativo das imagens; capa e tags são opcionais; rascunhos podem ser salvos vazios. Mandar para a lixeira um artigo com versão pendente a retira da fila e a devolve a rascunho.
- **Alternativas descartadas:** capa e/ou ao menos uma tag obrigatórias.

### A22 — Restauração de versão antiga

- **Status:** Aprovada (12/11/2026).
- **Decisão:** restaurar uma versão aprovada antiga (depois do MVP) sempre passa por aprovação; a restauração cria uma versão pendente.
- **Alternativas descartadas:** publicação imediata; publicação imediata só sem moderação posterior.

### A24 — Simplificação de mecânicas caras

- **Status:** Aprovada (12/11/2026).
- **Decisão:** os prazos "pausados" na suspensão (lixeira e notificações) são implementados como extensão do prazo pelos dias de suspensão, com as rotinas de limpeza ignorando itens de usuários suspensos. A contagem de visitas de anônimos será reavaliada quando entrar, depois do MVP.

### A25 — Casos de borda de permissões

- **Status:** Aprovada (12/11/2026).
- **Decisão:** o autor não curte o próprio artigo nem o próprio comentário (favoritar o próprio artigo é permitido); ninguém denuncia o próprio conteúdo; o perfil de um usuário suspenso fica oculto.
- **Motivo:** a ordenação padrão por curtidas tornaria a autocurtida uma forma de autopromoção; o perfil sem artigos expunha a suspensão publicamente.

### Pendências originais resolvidas

| Código | Pendência                                   | Decisão                                                                                                                      |
| ------ | ------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| P01    | Exclusão de artigo e histórico de versões   | Todas as versões são apagadas; imagens pela rotina de imagens sem uso                                                        |
| P02    | Exclusão de artigo e comentários            | Comentários e respostas são apagados                                                                                         |
| P03    | Exclusão de artigo e denúncias              | Denúncias abertas encerradas como "conteúdo removido"                                                                        |
| P04    | Versões pendentes na exclusão de conta      | Voltam a rascunho no pedido; na exclusão definitiva, publicados ficam só com a versão em vigor e não publicados são apagados |
| P05    | Edição pelo administrador durante a análise | Não permitida; o administrador aprova ou rejeita                                                                             |
| P06    | Reenvio de artigos rejeitados               | Sem espera (alterada pela D63; antes, 24 horas após cada rejeição)                                                           |
| P07    | Limite de tamanho do artigo                 | Título até 150 caracteres; conteúdo até 50.000                                                                               |
| P08    | Limites dos comentários                     | Até 2.000 caracteres, um a cada 30 segundos, respostas até 3 níveis                                                          |
| P09    | Autor do artigo denunciando comentários     | Permitido                                                                                                                    |
| P10    | Notificações de curtidas e favoritos        | Só curtidas (em artigos e comentários próprios), agrupadas por item                                                          |

Todas aprovadas em 12/11/2026.

## 1d. Decisões de produto registradas no PRODUCT.md

| Tema                  | Decisão                                                                                                                                                      |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Administradora do MVP | Amanda, responsável pelo projeto, como única administradora.                                                                                                 |
| Métricas de sucesso   | Artigos publicados por mês e autores ativos por mês (autores com pelo menos um artigo aprovado no mês).                                                      |
| Oferta                | Gratuita para ler e publicar durante o MVP; o modelo será revisto depois.                                                                                    |
| Problema e propósito  | A comunidade já publica no dev.to; a plataforma é o espaço próprio da He4rt, com publicação revisada. É, antes de tudo, um projeto de estudo e de portfólio. |

Todas aprovadas em 12/11/2026.

---

## 2. Regras derivadas

Propostas como consequência das decisões acima e confirmadas explicitamente em 12/11/2026. Status: Aprovada.

| Regra | Origem | Descrição                                                                                                                                  |
| ----- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------ |
| R01   | A01    | No máximo um rascunho e uma versão pendente por artigo ao mesmo tempo.                                                                     |
| R02   | A01    | Ao retirar a pendente, ela volta a ser o rascunho; se houver um rascunho mais recente, o autor escolhe qual manter.                        |
| R03   | A01    | Se o autor retirar a versão durante a análise, a retirada prevalece e a decisão do administrador é recusada com aviso.                     |
| R04   | A01    | O autor corrige uma versão rejeitada criando um rascunho a partir dela.                                                                    |
| R05   | A01    | O salvamento automático não cria versões.                                                                                                  |
| R06   | A02    | Durante a carência, o nome do autor aparece nos artigos sem link para o perfil.                                                            |
| R07   | A02    | Durante a carência, as contagens de curtidas caem e voltam se a exclusão for cancelada.                                                    |
| R08   | A02    | Artigos anonimizados não podem ser editados; o administrador pode despublicar ou excluir.                                                  |
| R09   | A02    | Comentários e curtidas de outros usuários em artigos anonimizados permanecem.                                                              |
| R10   | A02    | Denúncias contra artigos que permanecem no ar continuam abertas após a exclusão da conta do autor.                                         |
| R11   | A06    | _Revogada pela D63:_ a reativação após contestação aceita é imediata.                                                                      |
| R12   | A07    | Desfechos de denúncia de perfil: redefinir foto e bio para o padrão; exigir troca de username no próximo acesso; casos graves, penalidade. |
| R13   | A07    | Lista inicial de motivos: spam, ofensa ou assédio, plágio, informação enganosa, outro.                                                     |
| R14   | A08    | Reset do 2FA do administrador por comando no servidor, como último recurso.                                                                |
| R15   | A08    | Com mais de um administrador, as regras de conflito de interesse passam a valer.                                                           |
| R16   | A10    | Curtidas em comentários seguem as mesmas regras das curtidas em artigos.                                                                   |

---

## 3. Decisões técnicas iniciais

### 3.1. Stack [A23]

| Camada         | Tecnologia                         | Status   |
| -------------- | ---------------------------------- | -------- |
| Backend        | PHP 8.4 + Laravel 13               | Aprovada |
| Frontend       | React + TypeScript                 | Aprovada |
| Integração     | Inertia.js                         | Aprovada |
| Banco de dados | MariaDB                            | Aprovada |
| Estilização    | Tailwind CSS                       | Aprovada |
| Testes         | Pest (backend) e Vitest (frontend) | Aprovada |
| Editor         | Tiptap 3 + tiptap-php [D51]        | Aprovada |
| Imagens        | Intervention Image 4 [D52]         | Aprovada |
| Armazenamento  | Cloudflare R2 [D53]                | Aprovada |
| Busca          | MariaDB FULLTEXT [D54]             | Aprovada |
| Backup         | Spatie Laravel Backup + R2 [D55]   | Aprovada |
| Administrador  | Coluna `is_admin` [D56]            | Aprovada |

### 3.2. Organização em módulos

Autenticação e usuários; perfis; artigos; editor e mídia; categorias e tags; publicação e aprovação; comentários; curtidas e favoritos; denúncias; notificações; moderação; administração e auditoria; pesquisa e descoberta; métricas e visualizações.

### 3.3. Entidades conceituais

User, Profile, Article, ArticleVersion, ArticleImage, Category, Tag, ArticleTag, Comment, Like, Favorite, Report, Notification, AdminAuditLog, Appeal, ArticleView, Penalty, AccountDeletionRequest, SecurityEvent, PolicyVersion, PolicyAcceptance.

Ajustes decorrentes das decisões:

- **Article** e **ArticleVersion** seguem o modelo de dois estados [A01].
- **ArticleImage** se liga às versões, não ao artigo; uma imagem pode ser compartilhada entre versões [A16] [A23].
- **Like** cobre artigos e comentários [A10].
- **Report** tem motivo, status e alvo (artigo, comentário ou perfil) [A07].
- **Penalty** guarda suspensões e banimentos, com tipo, motivo, item da política, duração, responsável e status (ativa, encerrada, anulada); **Appeal** se refere a uma Penalty [A23].
- **AccountDeletionRequest** guarda a carência de 20 dias e seu status (em carência, cancelado, concluído) [A23].
- **SecurityEvent** guarda tentativas suspeitas de login e eventos de segurança da conta [A20] [A23].
- **PolicyVersion** e **PolicyAcceptance** guardam as versões dos termos e os aceites [A12] [A23].

Esta lista é conceitual e não representa o modelo definitivo do banco de dados.

### 3.4. Diretrizes arquiteturais

| Diretriz                                                                                                                                                            | Status                  |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------- |
| Separar artigo de versões, permitindo histórico, aprovação de edições e preservação da versão publicada                                                             | Aprovada [A01]          |
| Autorização no backend; a interface não é camada de segurança                                                                                                       | Aprovada                |
| Registrar ações administrativas com responsável, data, tipo e informações de rastreabilidade                                                                        | Aprovada                |
| Separar notificações internas do envio de e-mails                                                                                                                   | Recomendada             |
| Centralizar o gerenciamento de imagens (upload, validação, otimização, tamanhos, alt, legenda, limpeza de órfãos)                                                   | Recomendada             |
| Filas para operações demoradas: e-mails, imagens, exclusões programadas, limpeza de registros, métricas                                                             | Recomendada             |
| Uma regra única de visibilidade pública usada em todas as consultas públicas                                                                                        | Recomendada (auditoria) |
| Operações transacionais para aprovação, rejeição, penalidades, exclusão de conta, curtidas e transferência de categoria; e-mails só após a confirmação da transação | Recomendada (auditoria) |
| Contagens armazenadas de curtidas e favoritos, com recálculo periódico                                                                                              | Recomendada (auditoria) |
| Exclusões em massa como operações de domínio auditadas, não cascatas automáticas no banco                                                                           | Recomendada (auditoria) |
| Rich Text armazenado em formato estruturado, sanitizado na exibição, com texto puro extraído para busca e contagens                                                 | Recomendada (auditoria) |

### 3.5. Pontos técnicos não definidos

- Estratégia de cache.
- Provedor de e-mail transacional (p8-01, D71). A hospedagem foi decidida na D78.
- Política técnica de exclusão e retenção.
- Processamento de visualizações.

Editor, imagens, busca, backup e identificação do administrador foram decididos em D51 a D56; o versionamento do conteúdo, na D79.

### 3.6. Convenções do banco de dados

Aprovadas em 18/11/2026, depois de uma auditoria das migrations.

| Convenção                                              | Motivo                                                                                                                                                                              |
| ------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Conexão sempre em UTC (`time_zone = '+00:00'`)         | Com o fuso do servidor, valores padrão do banco ficavam 3 horas atrás da aplicação, e todas as datas andavam 3 horas ao mudar de servidor ou restaurar um backup. Coberto por teste |
| Collation `utf8mb4_uca1400_ai_ci`                      | A `utf8mb4_unicode_ci` trata todos os emojis como iguais e quebraria campos únicos, como tags. A nova continua sem diferenciar maiúsculas e acentos. Coberto por teste              |
| Datas em inteiro (Unix) sempre sem sinal               | Inteiros com sinal param em janeiro de 2038                                                                                                                                         |
| Toda migration desfaz o que faz                        | O CI desfaz e refaz todas as migrations em cada execução                                                                                                                            |
| Migrations já aplicadas em produção nunca são editadas | Até o primeiro deploy, as migrations iniciais ainda podem ser corrigidas, porque não há dados a preservar; depois, toda mudança é uma migration nova                                |

As convenções de modelagem (chaves estrangeiras, estados, índices e anonimização de contas) serão definidas no `DATABASE.md`, na modelagem de usuários.

---

## 4. Decisões durante a implementação

### D50 — Times e passkeys do starter kit

- **Status:** Aprovada (12/11/2026).
- **Contexto:** o starter kit React do Laravel 13 criou tabelas e código para times (`teams`, `current_team_id`) e para passkeys, que não estão no `REQUIREMENTS.md`.
- **Decisão:** remover times e passkeys antes da Fase 03. As colunas de 2FA permanecem, para o 2FA obrigatório da administradora e o 2FA de usuários previsto para depois do MVP.
- **Alternativas descartadas:** manter passkeys; manter os dois.
- **Motivo:** ainda não há código próprio sobre esses recursos; removê-los depois das Policies e do modelo de usuários custaria muito mais.

### D51 — Editor Rich Text

- **Status:** Aprovada (14/11/2026).
- **Contexto:** RF-066 a RF-078 e A15 exigem tabelas, código, alinhamento restrito, cores e destaques de paleta fixa guardados pelo nome e nenhum sublinhado. A diretriz 3.4 pede Rich Text em formato estruturado, sanitizado na exibição, com texto puro extraído.
- **Decisão:** Tiptap 3 no frontend, com conteúdo persistido em JSON. As extensões habilitadas são só as previstas nos requisitos: sublinhado desligado (vem ativo no StarterKit), alinhamento limitado a esquerda, centro e direita, cor e destaque por uma extensão própria que grava o nome da cor. No backend, o tiptap-php valida o JSON, gera o HTML aceitando apenas os elementos permitidos e extrai o texto puro para busca, contagem de palavras e tempo de leitura. Prévia e página pública usam a mesma renderização no servidor.
- **Alternativas descartadas:** Lexical e Plate (sem renderizador em PHP; sanitização dependeria do navegador ou de um servidor Node); CKEditor 5 (persiste HTML e tem licença GPL ou comercial).
- **Esquema único:** os elementos, formatações e atributos permitidos, os nomes das cores da paleta e os alinhamentos aceitos ficam em um único arquivo de esquema, lido pelas extensões do Tiptap e do tiptap-php. Nenhum dos lados mantém lista própria.
- **Testes de paridade:** um conjunto compartilhado de documentos JSON de exemplo, cada um com o HTML esperado, cobre todos os elementos permitidos e casos proibidos (sublinhado, texto justificado, cor fora da paleta, `<script>`). Vitest e Pest verificam os mesmos arquivos.
- **Conteúdo fora do esquema:** no envio para aprovação, o servidor recusa o documento com erro de validação, em vez de remover em silêncio o que não reconhece. O autor nunca envia algo diferente do que viu na prévia.
- **Riscos:** o esquema é interpretado por duas bibliotecas; os testes de paridade detectam divergências, mas precisam acompanhar cada extensão nova. O tiptap-php tem ciclo de lançamentos mais lento que o Tiptap; uma atualização do Tiptap pode exigir extensão PHP própria.

### D52 — Processamento de imagens

- **Status:** Aprovada (14/11/2026).
- **Contexto:** RF-079 a RF-091 e A16 exigem JPG, PNG e WebP, remoção de metadados, vários tamanhos, limite de 10 MB e imagens compartilhadas entre versões.
- **Decisão:** Intervention Image 4 com o driver GD, usado por um único componente de processamento. A imagem é regravada (o que descarta EXIF, GPS e modelo do aparelho) depois de corrigida a orientação; o original tratado é guardado e os tamanhos derivados são gerados em WebP, em fila. Um arquivo físico não pertence a uma versão: as versões referenciam imagens, e a remoção acontece pela rotina de imagens sem referência (24 horas).
- **Alternativas descartadas:** spatie/laravel-medialibrary (cada mídia pertence a um único registro, o que conflita com o compartilhamento entre versões); usar GD diretamente.
- **Impacto:** o servidor de produção precisa de GD com WebP e da extensão `exif`.

### D53 — Armazenamento de imagens

- **Status:** Aprovada (14/11/2026).
- **Decisão:** Cloudflare R2, acessado só pelo filesystem do Laravel (driver S3); em desenvolvimento, disco local. Imagens e backups ficam em buckets separados, com credenciais independentes e menor privilégio.
- **Entrega:** o bucket de imagens é privado. As imagens são servidas por uma rota da aplicação que aplica a regra de acesso (pendente: só autor e administrador; aprovada: pública) e redireciona para uma URL pré-assinada de curta duração. A expiração é arredondada para janelas fixas, para que a URL fique estável e o navegador consiga reaproveitar o cache.
- **Alternativas consideradas:** disco local do servidor (prende a aplicação a uma máquina e mistura arquivos com o backup do servidor); bucket público com cópia na aprovação (exige mover arquivos na aprovação, despublicação e suspensão, e complica imagens compartilhadas); servir os bytes pela aplicação (gasta PHP e banda do servidor sem necessidade).
- **Impacto:** exige o pacote `league/flysystem-aws-s3-v3`. Se o desempenho exigir CDN para imagens aprovadas, a alternativa é um segundo bucket público só com derivados de imagens aprovadas.

### D54 — Busca

- **Status:** Aprovada (14/11/2026).
- **Decisão:** índice FULLTEXT do MariaDB, sem mecanismo externo e sem Laravel Scout. A consulta de busca fica em um único componente, que compõe a regra única de visibilidade pública (p5-01); nenhum outro módulo monta `MATCH ... AGAINST`. Uma interface só será criada quando houver uma segunda implementação (Meilisearch), se houver necessidade comprovada.
- **Alternativas descartadas:** Meilisearch ou Typesense no MVP (serviço extra e regra de visibilidade replicada no índice); Scout com driver de banco (camada sem ganho atual).
- **Riscos:** sem tolerância a erros de digitação nem variações de palavras. O InnoDB ignora palavras com menos de 3 caracteres (`innodb_ft_min_token_size`), o que afeta termos técnicos como "Go", "JS", "UI" e "C#". Mitigação definida na p5-04 (D85): termos curtos tratados no código, sem mudar o servidor.

### D55 — Backups

- **Status:** Aprovada (14/11/2026); implementada na D107 (30/11/2026).
- **Decisão:** spatie/laravel-backup, com backup diário do banco, retenção de sete cópias diárias e quatro semanais, destino em bucket R2 privado exclusivo para backups, notificação por e-mail em caso de falha ou backup antigo e teste de restauração na p8-05.
- **Imagens:** o pacote copia apenas arquivos locais e não lê o bucket de imagens. As imagens terão uma cópia própria e agendada do bucket de imagens para o bucket de backups, guardando por um período os objetos apagados, para que uma restauração do banco encontre as imagens que ele referencia.
- **Conta separada:** o bucket de backups fica em uma conta Cloudflare diferente da conta das imagens, para que a suspensão de uma conta ou uma credencial comprometida não atinja imagens e backups ao mesmo tempo. A credencial da aplicação acessa só esse bucket. Como a limpeza das cópias antigas e o monitoramento do pacote precisam listar e apagar, a proteção contra exclusão indevida vem de uma regra de retenção (bloqueio) no próprio bucket, que impede apagar cópias recentes mesmo com a credencial comprometida. A disponibilidade desse recurso no R2 e o prazo do bloqueio são confirmados ao configurar o backup (p8-05).
- **Riscos:** imagens e backups continuam no mesmo provedor; outro provedor pode ser adotado quando o projeto crescer. Os backups guardam dados de contas excluídas até expirarem (cerca de quatro semanas); a Política de privacidade deve informar isso, e uma restauração deve executar de novo as rotinas de retenção.

### D56 — Identificação do administrador

- **Status:** Aprovada (14/11/2026).
- **Decisão:** coluna booleana `is_admin` em `users`, fora dos atributos preenchíveis em massa. A administradora é criada por um comando de instalação (RF-244). As Policies verificam o atributo diretamente, sem liberação geral ao administrador, porque ele também tem restrições (P05, R08 e, no futuro, R15). O painel exige 2FA confirmado (RF-017).
- **Alternativas descartadas:** coluna `role` (pouco ganho, já que os níveis futuros exigem permissões e não só papéis); spatie/laravel-permission (excessivo para um único administrador).
- **Impacto:** os níveis de administração (depois do MVP) exigirão migrar para um modelo de permissões.

### D57 — Mascote

- **Status:** Aprovada (16/11/2026); contextos de uso atualizados pela D61 (17/11/2026); arte e formato substituídos pela D65 (19/11/2026).
- **Contexto:** o kit do mascote chegou em três versões: vetorial chapada (SVGs do kit), vetorial com degradês (só na prancha HTML, sem arquivos exportados) e traçada a partir da ilustração original.
- **Decisão:** a versão oficial é a vetorial chapada, em `design/mascote/`, com os SVGs usados pela aplicação em `resources/images/mascote/`. Onde e como o mascote aparece está em `DESIGN.md` §5.3: estados vazios, boas-vindas, artigo aprovado, aguardando aprovação e páginas de erro; nunca na leitura, no editor, no painel administrativo, em rejeições ou penalidades. É sempre decorativo. A animação usa o rig próprio do kit, portado para TypeScript, sem Rive. PNGs só para e-mails, regenerados pelos scripts do kit. A versão traçada fica fora do repositório.
- **Alternativas descartadas:** versão com degradês (sem arquivos exportados e contrária ao guia de identidade); versão traçada (até 2,1 MB por SVG e com artefatos visíveis em fundo escuro; serve só para apresentação); Rive (dependência a mais e formato editável apenas no editor deles); mascote como foto padrão de usuário (confundiria perfis comuns e o autor anonimizado com a plataforma; usam-se iniciais).

### D58 — Paleta do editor e links no artigo

- **Status:** Aprovada (16/11/2026).
- **Contexto:** RF-068 e A15 exigem cores de texto e destaques por nome, com variação por tema e contraste mínimo de 4,5:1. O `DESIGN.md` recebido não tinha essa paleta.
- **Decisão:** seis cores (`lavanda`, `rosa`, `amarelo`, `menta`, `azul`, `pessego`), cada uma com texto e destaque para os temas claro e escuro, em `DESIGN.md` §2.11. Todas as combinações de texto colorido com destaque passam (mínimo 4,62:1), então podem ser usadas juntas. Links no corpo do artigo são sempre sublinhados, porque o texto lavanda e o link têm cores próximas; como o editor não oferece sublinhado, sublinhado no artigo significa sempre link.
- **Alternativas descartadas:** destaques em tons mais claros que os pastéis (quase invisíveis sobre o fundo); pastéis como destaque no tema escuro (áreas claras grandes); proibir texto colorido dentro de destaque (desnecessário depois de ajustar os tons de texto).
- **Impacto:** a verificação de contraste da paleta faz parte dos testes do frontend; o esquema do editor (D51) lista exatamente esses seis nomes.

### D59 — Precedência entre DESIGN.md e os requisitos

- **Status:** Aprovada (16/11/2026).
- **Decisão:** quando `DESIGN.md` contradiz `PRODUCT.md` ou `REQUIREMENTS.md`, valem estes dois. Por isso, as sugestões durante a digitação na busca e o destaque de artigos no perfil ficam para depois do MVP, e o painel pessoal não tem números em destaque, gráficos nem métricas de leitura.
- **Motivo:** o escopo do MVP já aprovado (A09) e as anti-referências do produto ("sem contadores em destaque", "sem analytics de leitura para autores") não devem mudar por uma decisão visual.

### D60 — Implementação dos tokens visuais

- **Status:** Aprovada (17/11/2026).
- **Decisão:** os tokens semânticos do `DESIGN.md` são a única fonte de cor, definidos no `@theme` do Tailwind e redefinidos no bloco `.dark`. A paleta padrão do Tailwind é removida, para que nenhum componente use cor fora dos tokens. Os nomes usados pelos componentes do shadcn são apenas apelidos desses tokens. O tema escuro continua com o mecanismo do starter kit (classe `.dark`, cookie `appearance`). Manrope e Nunito Sans são servidas pela própria aplicação (Fontsource, OFL).
- **Alternativas descartadas:** manter as variáveis do shadcn com valores próprios ao lado dos tokens (duas fontes de cor que divergiriam); manter a paleta padrão do Tailwind (permitiria cores fora do design system); trocar para `[data-theme]` (mudaria Blade, hook, Tailwind e componentes sem ganho); fontes pela CDN Bunny (requisição a terceiros, contrária ao uso só de cookies e recursos essenciais).
- **Impacto:** a página promocional do Laravel foi substituída por uma página inicial mínima. Estados desabilitados usam tokens próprios em vez de opacidade, e anéis de foco são opacos (DESIGN §2.8).

### D61 — Telas de referência

- **Status:** Aprovada (17/11/2026).
- **Contexto:** as telas desktop e mobile e uma prancha de estilo foram desenhadas num canvas de design privado (o link não fica no repositório), com valores que o `DESIGN.md` deixava em aberto e alguns pontos que contrariavam decisões anteriores.
- **Decisão:**
    - Raios, escala tipográfica, sombras e larguras de layout da prancha passam a valer (`DESIGN.md` §3.3, §4.1, §4.3, §11).
    - A paleta do editor continua a da D58; as telas foram corrigidas.
    - O mascote passa a aparecer também no editor vazio, no fim do artigo, no envio para revisão e na busca carregando, mas não no artigo não aprovado nem no despublicado (atualiza a D57; mapa completo em `DESIGN.md` §5.3).
    - A seção "Em destaque" do perfil sai do MVP (D59), e a busca vazia não sugere grafia, porque o FULLTEXT do MariaDB não faz isso (D54).
    - As contagens de favoritos, que faltavam nas telas, entram na leitura e nos cards (RF-137, RF-161). Os cards voltaram a ficar sem contagens pela D63.
    - A interface usa "Aguardando revisão" e "Não aprovado" para os estados pendente e rejeitado (`DESIGN.md` §8.13).
- **Alternativas descartadas:** a paleta da prancha (reaproveitava cores de estado como texto e, no tema escuro, texto colorido sobre destaque ficava perto de 1:1); mascote também na rejeição, com pose neutra.
- **Pendente:** as telas no tema escuro. O nome do produto foi definido na D66.

### D62 — Interface em português e inglês

- **Status:** Aprovada (18/11/2026).
- **Contexto:** RF-008 exige a interface completa em PT e EN no MVP; o critério da p2-06 é uma página funcionando nos dois idiomas, sem strings fixas.
- **Decisão:**
    - Os textos da interface ficam em `lang/pt_BR.json` e `lang/en.json`, com chaves por área (`site.nav.login`, `theme.system`). O Laravel usa os mesmos arquivos no servidor, e o React os lê com uma função `t()` própria, sem biblioteca.
    - O tipo das chaves vem do arquivo em português, então uma chave inexistente ou uma tradução faltando em inglês é erro de compilação. Um teste confere que os dois idiomas têm as mesmas chaves e os mesmos valores substituíveis.
    - O idioma vem do cookie essencial `locale` (escolha da pessoa) ou, sem ele, do navegador; o padrão é português. A preferência salva na conta entra com a modelagem de usuários.
    - As mensagens de validação em português foram copiadas uma vez de laravel-lang/lang 15.39.0 (MIT, com a licença em `lang/pt_BR`), sem dependência no projeto.
- **Alternativas descartadas:** i18next e react-i18next (biblioteca maior e traduções separadas das do Laravel); enviar as traduções pelo servidor a cada página (respostas maiores); o texto em inglês como chave, padrão do Laravel (impede detectar texto fixo esquecido); instalar o laravel-lang/publisher (exige a extensão `bcmath`).
- **Pendente:** revisar o tom das mensagens de validação herdadas do pacote, que são formais demais para o PRODUCT.

### D63 — Handoff de design

- **Status:** Aprovada (19/11/2026).
- **Contexto:** o handoff de design consolidou as telas de referência em especificação de tokens, componentes, estados, movimento e acessibilidade, e trouxe três decisões de produto. Alguns pontos contrariavam decisões anteriores.
- **Decisões de produto:**
    - Depois de uma rejeição, o autor corrige e reenvia na hora, sem a espera de 24 horas (altera a P06 e o RF-108).
    - Quando o administrador aceita a contestação de uma suspensão, a conta volta na hora, sem passo de autorização, e o usuário recebe o aviso por e-mail (altera a A06, o RF-236, o RF-241 e revoga o RF-237 e a R11). A auditoria registra quem aceitou; a reativação fica registrada como evento do sistema.
    - A revisão tem uma **estimativa** de 6 horas, mostrada ao autor como estimativa e não como prazo garantido, porque o MVP tem uma única administradora (A08). No admin, versões com mais de 6 horas ficam marcadas como atrasadas (RF-377, RF-378).
    - A página de apresentação entra no MVP, em `/`; a listagem de artigos passa para `/artigos` (RF-379 a RF-383).
    - Os cards de artigo não mostram contagens no MVP; curtidas e favoritos aparecem na página de leitura (altera o RF-161 e o RF-368).
- **Decisões de design:**
    - Tags e categorias usam pares de pastel com texto escuro do mesmo tom (lavanda `#56377F`, menta `#245C48`, amarelo `#70520A`, rosa `#8B304B`, azul `#24527A`, pêssego `#292638`). Para não confundir com estados, que usam as mesmas cores, categoria é pill sem ícone e estado é etiqueta retangular com ícone.
    - Capas de artigo usam só pastéis fixos, iguais nos dois temas, incluindo o lilás `#EDE4FF`, nunca um token de superfície.
    - Raios: 16 px em blocos internos e 24 px em cards e diálogos.
    - Avisos grandes no tema escuro usam fundo translúcido do pastel com texto pastel; o contraste é verificado sobre a superfície em que aparecem.
    - O mascote não aparece na exclusão de conta nem no painel administrativo, nem no logo do admin.
- **Mantido, apesar do handoff:**
    - O tema escuro continua na classe `.dark` (D60), e não no atributo `data-theme`: o próprio handoff diz que o `DESIGN.md` prevalece.
    - O mascote continua sempre decorativo (`alt=""`), inclusive quando é o personagem da tela: o texto ao lado já comunica a mensagem.
- **Técnicas:**
    - Componentes de efeito vindos de Magic UI, Aceternity, Animate UI e React Bits entram como código-fonte em `components/effects/`, com `// fonte: <URL> · licença: <licença>` no topo, e só depois de conferida a licença de cada um. Nenhum kit de UI como dependência.
    - As abas deslizantes começam em CSS, com os atributos do Radix; `motion` só entra se o CSS não bastar, e nunca na primeira carga da Home.
    - Acessibilidade automatizada com o plugin de navegador do Pest e axe a cada PR, sem nenhuma violação "serious" ou "critical".
- **Alternativas descartadas:** prazo de 6 horas como garantia (inviável com uma administradora); manter a espera de 24 horas; tags com texto `#292638` em todos os pastéis; mascote com descrição para leitor de tela; axe no Vitest (o jsdom não calcula layout nem contraste).
- **Riscos:** sem espera entre reenvios, a única administradora pode receber versões em sequência do mesmo artigo; o limite de uma versão pendente por artigo (RF-102) continua valendo.

### D64 — Convenções de código

- **Status:** Aprovada (19/11/2026).
- **Decisão:** as convenções ficam no `ARCHITECTURE.md`. Em resumo:
    - nomes no código em inglês; comentários, documentação, commits e descrições de teste em português;
    - modelos Eloquent em `app/Models` e o domínio organizado por módulo em `app/Domain/<Módulo>` (Actions, Enums, Queries, Rules, Events, Exceptions), com controllers, validação e Resources em `app/Http`;
    - testes no estilo de funções do Pest.
- **Alternativas descartadas:** nomes do domínio em português (misturaria idiomas no mesmo arquivo); modelos dentro de cada módulo (exige configurar factories, autenticação e descoberta de Policies fora do padrão); só as pastas padrão do Laravel (regras de um domínio espalhadas); testes em classes PHPUnit (os testes de navegador só aceitam funções, e os dois estilos ficariam misturados).
- **Impacto:** o código de frontend já escrito em português foi renomeado, e os testes existentes foram convertidos para funções do Pest com descrições em português.

### D65 — Mascote em ilustração WEBP

- **Status:** Aprovada (19/11/2026). Substitui a D57 no formato e nas artes; os contextos de uso continuam os da D57 e da D61.
- **Contexto:** o mascote foi redesenhado como ilustração, com textura de papel e traço manual, e ficou melhor que o kit vetorial chapado. A ilustração não tem versão vetorial.
- **Decisão:**
    - São dez ilustrações: `apresentando`, `rosto`, `lendo`, `pensativo`, `comemorando`, `escrevendo`, `esperando`, `procurando`, `dormindo` e `ajustando`. O mapa de uso fica em `DESIGN.md` §5.3.
    - A aplicação usa WEBP com transparência em `resources/images/mascote/`, gerado por `design/mascote/converter.py` a partir dos PNGs originais: largura de 600 px (192 px no rosto), o dobro do maior tamanho de exibição, com qualidade 85. Cada arquivo tem entre 9 e 62 KB, contra 0,8 a 7 MB dos PNGs. Um teste limita cada ilustração a 80 KB.
    - Os PNGs e os arquivos de trabalho ficam fora do repositório, no Drive do projeto (pasta `mascote-poses-v2`, variante `sem-risquinhos`), para não pesar no histórico do git.
    - Abaixo de 96 px usa-se o `rosto`; abaixo de 24 px, o mascote não é usado. O favicon e o ícone da tela inicial são os da logo (D66).
    - O kit vetorial (SVGs, rig para web, base para o Rive e scripts) foi removido do repositório e continua no histórico do git.
- **Alternativas descartadas:** manter o kit vetorial ao lado das ilustrações (dois estilos na mesma interface); versionar os PNGs, inclusive com Git LFS (cerca de 36 MB que só servem de origem); converter a ilustração em SVG traçado (a D57 já mostrou arquivos de até 2,1 MB com artefatos).
- **Impacto:**
    - A animação pelo rig do kit deixa de existir. Se uma tela pedir movimento, ele se limita a transformações CSS da imagem inteira, desligadas com `prefers-reduced-motion`.
    - Clientes de e-mail não exibem WEBP de forma confiável. Quando os e-mails forem feitos, o script ganha uma saída em PNG.
- **Pendente:** a ilustração `ajustando` foi feita para o artigo devolvido para ajuste, mas a D61 tira o mascote do artigo não aprovado. Até nova decisão, ela não é usada.

### D66 — Nome e logo: he4rt ink

- **Status:** Aprovada (19/11/2026). Resolve a pendência do nome do produto na D61.
- **Decisão:**
    - O produto se chama **he4rt ink**, sempre em minúsculas, e a tagline é "he4rt developers".
    - A logo é o ícone de folha com coração mais o nome desenhado. Ela aparece no cabeçalho do site e nas telas de entrar e criar conta; o ícone sozinho aparece no cabeçalho do celular, no favicon e no ícone da tela inicial; a versão com tagline fica no rodapé. O mapa está em `DESIGN.md` §5.4.
    - O mascote deixa de ser usado como logo e fica só nos estados e momentos de `DESIGN.md` §5.3.
    - As variações são separadas da prancha da marca por `design/logo/gerar.mjs`, que também gera `favicon.svg`, `favicon.ico` e `apple-touch-icon.png`. A prancha fica fora do repositório, como os originais do mascote.
    - No tema escuro, a logo usa as cores da variação branca da prancha (ícone branco, coração roxo, nome em branco e lavanda). As duas versões são trocadas só com CSS, sem JavaScript, para não piscar ao carregar.
    - As cores da logo ficam na arte e não viram tokens da interface (D60): são marca, não cor de componente.
- **Alternativas descartadas:** o rosto do mascote como logo (mistura a marca com a ilustração de estados); SVG da logo embutido no código dos componentes (cerca de 9 KB de caminhos dentro do JavaScript, repetidos para cada tema); a tagline no cabeçalho (fica ilegível na altura do cabeçalho).
- **Impacto:** `APP_NAME` passa a ser "he4rt ink", o que muda o título das páginas e o remetente dos e-mails. Os documentos do projeto passam a usar o nome.

### D67 — Filas, agendador e e-mail

- **Status:** Aprovada (19/11/2026).
- **Decisão:**
    - A fila usa o driver `database` do Laravel, já configurado. Todo e-mail sai pela fila, com 3 tentativas e espera de 1 e 5 minutos entre elas, e só depois da confirmação da transação. Os e-mails de verificação e de recuperação de senha do Laravel passam a usar as notificações em `app/Notifications`, que são as mesmas com fila.
    - O idioma do e-mail é o da requisição que pediu o envio, guardado na notificação, porque o worker não conhece a requisição. Quando a preferência de idioma for salva na conta, ela passa a valer.
    - As rotinas agendadas ficam em `routes/console.php`. As primeiras apagam os links de recuperação de senha vencidos e os jobs com falha com mais de 7 dias, que guardam o conteúdo do e-mail, inclusive o endereço da pessoa (linha nova na tabela de retenção, `REQUIREMENTS.md` §2.23).
    - Localmente, o `composer dev` sobe também o agendador (`schedule:work`), e os e-mails vão para o Mailpit 1.33.1 (MIT), pelo `compose.yaml`: SMTP na porta 1025 e caixa de entrada em `http://localhost:8025`. Sem Docker, `MAIL_MAILER=log` grava os e-mails no log. Os testes usam fila síncrona e o mailer `array`.
- **Alternativas descartadas:** Redis e Horizon para a fila (mais um serviço para manter, sem volume que justifique); enviar os e-mails na hora (a requisição fica esperando o servidor de e-mail e falha junto com ele); binário do Mailpit sem Docker (mais um executável para baixar e atualizar à mão); manter jobs com falha sem prazo (dados pessoais guardados sem limite).
- **Pendente:**
    - Produção precisa de um worker permanente (`queue:work`), reiniciado a cada deploy, e de um cron que rode `schedule:run` a cada minuto (p8-01). Como o worker monta os links fora de uma requisição, `APP_URL` precisa ser o endereço público.
    - O provedor de e-mail de produção e o remetente (`MAIL_FROM_ADDRESS`).
    - Os textos dos e-mails de verificação e de recuperação de senha ainda são os do Laravel, em inglês; a tradução entra na p3-05 e na p3-06.
    - Alerta quando a fila parar ou acumular jobs com falha (fase 8).

### D68 — Entrar: sessão, limite de tentativas e eventos de segurança

- **Status:** Aprovada (19/11/2026). A sessão sempre lembrada foi substituída pela sessão de 14 dias sem uso (D73).
- **Decisão:**
    - A tela de entrar não tem "Lembrar de mim", como a prancha: a sessão é sempre lembrada, e a pessoa continua conectada até sair. Quem escreve volta ao rascunho sem entrar de novo.
    - O limite de tentativas é o do próprio Fortify: 5 senhas erradas por minuto para o mesmo e-mail e IP. O login fica pausado até o prazo acabar, mesmo com a senha certa, e a tela mostra o aviso da prancha com os segundos que faltam. O limitador nomeado do starter kit foi retirado, porque contava também os logins certos e respondia com erro 429, sem disparar o evento `Lockout`.
    - Cada pausa vira um evento de segurança `login_blocked` em `security_events`, com o e-mail digitado, a conta (quando existe), o IP e o navegador. Um registro por pausa, não por tentativa, para não encher a tabela durante um ataque. Esses eventos somem depois de 90 dias (§2.23), pelo `model:prune` diário; os outros tipos de evento de segurança ficam enquanto a conta existir.
    - Os links "Termos de uso" e "Privacidade" do painel entram com as páginas, na fatia 4.
    - **Diferenças da prancha, pedidas na revisão:** no celular, o mascote fica num palco lilás com a órbita compacta e o formulário numa folha que sobe por cima (escolhida entre três propostas); a órbita e a flutuação do mascote são contínuas, em vez de pararem depois de uma volta; o painel não tem a estrela, o círculo e a onda soltos.
    - Como o movimento é contínuo, o painel tem o botão "Pausar animações" do RF-383 (WCAG 2.2.2): no rodapé do painel no desktop e no topo do palco no celular. A escolha fica no navegador (`localStorage`), vale para o site inteiro e é aplicada antes de a página aparecer. "Reduzir movimento" no sistema continua parando tudo.
    - O mascote segue o mapa do canvas (`DESIGN.md` §5.3), menos onde ele contraria a D57 e a D61: sem mascote em artigo não aprovado, na exclusão de conta e no admin. O texto alternativo continua vazio (D57), embora as pranchas usem uma descrição.
- **Alternativas descartadas:** caixa "Lembrar de mim" (diverge da prancha); sessão de 2 horas sem lembrar (quem escreve perderia o acesso no meio do texto); manter o limitador nomeado e acrescentar o do Fortify (exigiria copiar o pipeline de login do Fortify para a aplicação); registrar cada tentativa errada (ruído e dados pessoais sem ganho para a análise).
- **Atualização (D70):** o limite por IP que valha para vários e-mails foi acrescentado. O CAPTCHA diante de comportamento suspeito fica para depois do MVP (RF-021).

### D69 — Recuperar senha

- **Status:** Aprovada (19/11/2026).
- **Decisão:**
    - O pedido do link responde sempre da mesma forma, com conta ou sem conta e mesmo quando é repetido cedo demais: a tela "Link enviado" diz "Se existir uma conta com…" e nunca revela quem está cadastrado. A mensagem de "não encontramos esse e-mail" do Fortify deixou de ser usada.
    - O link vale por 60 minutos, e um novo link para o mesmo e-mail só sai depois de 60 segundos. A tela mostra a contagem no botão "Reenviar link".
    - Ao salvar a nova senha, todas as sessões abertas da conta são encerradas, inclusive as lembradas (D68), a troca vira o evento de segurança `password_changed` (RF-024) e a pessoa recebe o e-mail "Sua senha foi alterada", com o caminho para recuperar o acesso se não foi ela. A ação `SecureAccountAfterPasswordChange` faz os três passos e será reaproveitada na troca de senha logada (fatia 6), mantendo a sessão atual.
    - Os e-mails da conta saem em PT e EN: os templates de notificação e da moldura do Laravel foram publicados em `resources/views/vendor` com os textos em `lang/` (`mail.*`), e o rodapé deixou o "All rights reserved" por uma frase que diz por que a pessoa recebeu o e-mail.
    - A tela de nova senha não tem prancha no canvas: ela segue o cartão de "Recuperar senha", com os mesmos componentes. As telas em cartão passaram a montar o topo (mascote, título e texto) com `AuthCardHeader`, porque o mascote e o título mudam com o estado.
- **Alternativas descartadas:** manter a mensagem de e-mail não encontrado (permite descobrir quem tem conta); manter as outras sessões (quem tinha acesso indevido continuaria dentro da conta); traduzir os textos do Laravel usando o próprio inglês como chave (a D62 escolheu chaves por área).
- **Atualização (D70):** o limite por IP para os pedidos de link e o visual dos e-mails com a marca foram feitos.

### D70 — Limite por IP e e-mails com a marca

- **Status:** Aprovada (19/11/2026). Resolve as pendências da D68 e da D69.
- **Decisão:**
    - Além do limite por e-mail do Fortify, o middleware `ThrottleAuthByIp` limita cada IP: 20 envios por minuto na tela de entrar e 10 pedidos de link de senha por hora, para qualquer e-mail. No login, o bloqueio por IP segue o mesmo caminho do bloqueio por e-mail (aviso com contagem e evento `login_blocked`); no pedido de link, a tela mostra quantos minutos faltam. Como o limite é por rede, e não por conta, ele não revela quem tem conta.
    - Os e-mails usam o tema `he4rt` (`resources/views/vendor/mail/html/themes/he4rt.css`): o tema do Laravel com as cores da marca, cartão de cantos arredondados e botão roxo. O cabeçalho mostra a logo em PNG (`public/images/email/logo.png`, gerada por `design/logo/gerar.mjs`), porque clientes de e-mail não exibem SVG.
- **Alternativas descartadas:** CAPTCHA já no MVP (fora do escopo, RF-021); limite por IP mais baixo no login (redes compartilhadas, como a de um evento da comunidade, bloqueariam pessoas legítimas); logo como texto no e-mail (perde a identidade).
- **Pendente:** a logo do e-mail é carregada de `APP_URL`, que precisa ser o endereço público em produção (já exigido pela D67).

### D71 — Provedor de e-mail com baixo acoplamento

- **Status:** Aprovada; o provedor foi escolhido na D106 (30/11/2026), que ajusta a parte de falha do provedor.
- **Contexto:** hoje os e-mails saem pela fila para o Mailpit, que só existe no desenvolvimento. Em produção, um provedor entrega os e-mails, assina com o domínio (DKIM) e avisa sobre bounces e reclamações. O projeto quer poder trocar de provedor sem retrabalho.
- **Decisão:**
    - **Envio:** a aplicação só envia por `Notification` ou `Mailable` do Laravel, sempre pela fila. O provedor é escolhido só por configuração (`MAIL_MAILER` e `config/mail.php`); trocar de provedor é mudar o `.env` e, se preciso, instalar o pacote do transporte. Nenhum SDK de provedor entra no domínio.
    - **Avisos do provedor:** bounces e reclamações chegam por webhook a um único ponto de entrada em `app/Support/Mail`. Cada provedor tem um adaptador que traduz o aviso para eventos próprios (`EmailBounced`, `EmailComplained`); o domínio reage a esses eventos e para de enviar para o endereço, sem saber qual provedor avisou (p6-17).
    - **Falha do provedor:** em produção, o mailer padrão é o `failover` do Laravel: provedor principal, provedor reserva e, por último, `log`.
    - **Conferência:** o comando `php artisan mail:test {e-mail}` envia na hora, sem fila, um e-mail com a configuração atual e mostra o erro do transporte quando ele falha. Serve para conferir um provedor novo antes de virar a chave.
    - **Até a P8-01:** nenhum provedor é escolhido, instalado, configurado ou integrado, e nenhum é tratado como padrão. Não há credenciais, variáveis de ambiente nem configuração de fornecedor no projeto: as entradas de fornecedores que vinham no esqueleto do Laravel (`config/mail.php` e `config/services.php`) foram retiradas. O desenvolvimento continua com o Mailpit local e o mailer `array` nos testes, sem depender de fornecedor.
    - **Na P8-01:** comparar os fornecedores disponíveis pelos critérios abaixo e apresentar prós, contras, custos e implicações técnicas de cada um antes de recomendar ou implementar qualquer solução.
    - **Critérios de avaliação:**
        - integração nativa com o Laravel;
        - entregabilidade de e-mails transacionais;
        - webhooks para eventos de entrega, bounce e reclamação;
        - plano gratuito e custo conforme o volume esperado da comunidade;
        - localização e tratamento dos dados, considerando a LGPD;
        - suporte a domínio próprio e DKIM.
    - **Domínio:** SPF, DKIM e DMARC configurados no DNS antes do primeiro envio real. A Política de privacidade lista o provedor como operador, porque ele processa nome, e-mail e conteúdo das mensagens.
- **Alternativas descartadas:** uma interface própria de "enviador de e-mail" na aplicação (o mailer do Laravel já é essa abstração, e duplicá-la só acrescentaria código); usar o SDK do provedor para recursos extras (prende o código a ele); enviar de um servidor próprio, sem provedor (IP sem reputação, e-mails no spam).

### D72 — Criar conta

- **Status:** Aprovada (20/11/2026).
- **Decisão:**
    - Senha: mínimo de 8 caracteres e recusa de senhas que já apareceram em vazamentos (consulta que envia só o começo do hash; fora do ar, a senha é aceita). Sem regras de composição.
    - Username de 3 a 30 caracteres, minúsculas sem acento, números, `-` e `_`, começando por letra; palavras reservadas e o começo de qualquer rota da aplicação são recusados; disponibilidade consultada enquanto a pessoa digita.
    - A declaração de 16 anos ou mais é obrigatória e não é guardada; nenhuma data de nascimento é registrada (RF-012).
    - Versões dos Termos e da Privacidade em `policy_versions`, aceite em `policy_acceptances`; o texto de cada versão fica em `resources/policies`. A versão inicial é provisória (`2026-11-draft`) até os textos finais. O novo aceite no login e o visual das páginas ficam para a fatia 4.
    - A conta guarda o idioma (`users.locale`), usado nos e-mails enviados sem requisição.
    - "Usar outro e-mail" troca o e-mail de uma conta ainda não confirmada e manda um novo link; a troca vira o evento `email_changed`.
    - Contas não confirmadas são excluídas no 8º dia pelo `model:prune` diário.
    - A variante "Criar conta vindo de Escrever", os passos 1-2-3 e o "Começar meu primeiro artigo" entram com o editor (fatia 8); até lá, "E-mail confirmado" leva à página inicial.
    - A tabela de perfil (bio e foto) entra na fatia 6, quando for usada.

### D73 — Termos e políticas

- **Status:** Aprovada (20/11/2026).
- **Contexto:** o canvas ganhou as pranchas "Políticas e privacidade": as três páginas com o texto jurídico completo (versão 1.0), o novo aceite e um formulário de pedido de dados.
- **Decisão:**
    - **Três páginas** (RF-272): `/terms`, `/privacy` e `/content-policy`, no desenho das pranchas: abas entre os documentos, índice "Nesta página" que acompanha a leitura, resumo em cartões, seções numeradas com tabelas, histórico de versões e o quadro "Ficou com alguma dúvida?". O cabeçalho continua o atual: "Artigos", "Categorias", "Buscar" e "Escrever" entram com as fatias deles.
    - **Texto:** o das pranchas, publicado como versão 1.0 **provisória** (`policy_versions.draft`) até a validação jurídica (RF-276, p8-07). Cada versão fica em `resources/policies/<tipo>/<versão>.<idioma>.json`, em PT e EN, com resumo, seções e "o que mudou". O formato estruturado, em vez de Markdown, permite as tabelas e os cartões do desenho e deixa os itens da Política de conteúdo endereçáveis pelo número, como a moderação vai precisar (RF-107). O texto é montado como elementos React, sem HTML: só negrito e links internos ou de e-mail.
    - **Contatos** (`privacidade@he4rt.ink`, `contato@he4rt.ink`) ficam em `config/app.php` (`contacts`), trocáveis sem mexer nos textos.
    - **Política de conteúdo:** itens numerados com exemplo do que não pode e do que pode. O link `?item=4.2` destaca o item e mostra um aviso no topo. A prancha pulava do 3.1 para o 3.4; o item de imagens virou 3.2, porque a moderação vai citar esses números. Ela não tem aceite próprio: vale pelos Termos.
    - **Novo aceite** (RF-013): quando entra em vigor uma versão nova dos Termos ou da Privacidade, o middleware `EnsurePoliciesAccepted` leva a pessoa à tela "Atualizamos…", que mostra o que mudou e a versão aceita antes. Um aceite vale para os documentos pendentes. Ler as políticas, trocar o idioma e sair continuam livres; depois do aceite, a pessoa volta para onde ia.
    - **Sessão:** dura enquanto há uso e cai depois de 14 dias parada (`SESSION_LIFETIME=20160`), sem o "lembrar de mim". Atualiza a D68 e é o que a Política de privacidade descreve.
    - **"Baixar PDF"** virou "Imprimir ou salvar em PDF": a página tem versão de impressão limpa e o botão abre a impressão do navegador, sem biblioteca nova.
    - **Pedido de dados (LGPD):** entra como fatia própria (24), depois da moderação, porque alguém precisa atender os pedidos (RF-384 a RF-389). Até lá, "Ficou com alguma dúvida?" leva ao e-mail de privacidade.
- **Alternativas descartadas:** texto em Markdown (não representa as tabelas e os cartões e não endereça os itens); publicar o texto como final sem a validação jurídica; gerar PDF no servidor (dependência nova); manter a sessão lembrada para sempre (o texto da política já previa 14 dias e é mais seguro); fazer o pedido de dados agora sem ninguém para atender.
- **Pendente:** validação jurídica dos textos (RF-276) e publicação da versão final (p8-07); o domínio `he4rt.ink` dos contatos.

### D74 — Página de apresentação

- **Status:** Aprovada (20/11/2026).
- **Contexto:** a página de apresentação (p5-10) vem antes das fatias de categorias e de leitura pública, mas a prancha mostra categorias, artigos publicados e autores do mês.
- **Decisão:**
    - **Seções prontas e ocultas:** `/` (`HomeController`) já envia `categories`, `recentArticles` e `authors` no formato final (`resources/js/types/articles.ts`), vazios por enquanto. Sem dados, a faixa de categorias e os autores não aparecem, e o lugar dos cartões vira um convite: "Os primeiros artigos estão chegando", com o botão para escrever. As fatias de categorias e de leitura pública só preenchem os dados, aplicando a regra única de visibilidade (RF-381) e só o perfil público de quem publicou (RF-382).
    - **Sem "Ler artigos" por enquanto:** "Ler artigos", "Ler os artigos", "Explorar artigos" e "Ver todos os artigos" voltam quando a listagem em `/artigos` existir. No lugar de "Ler artigos" do cabeçalho fica "Entrar", que a prancha não tinha; para quem já entrou, o botão principal vira "Meus artigos".
    - **Revisão, não "revisão da comunidade":** quem revisa é a administração (D56), então o texto de "Para quem lê" diz só "revisão".
    - **Efeitos próprios:** marquee, palavras que se revezam, marca-texto, brilho no texto e no botão, feixe na borda, ondas e linha do tempo que se preenche ao rolar são CSS em `app.css`, sem Magic UI, Aceternity ou `motion`. Como na D72, o movimento é contínuo (as palavras do título giram sem parar, em vez de pararem na última) e tudo pausa com o "Pausar animações" do cabeçalho. Na revisão, a página ganhou mais movimento que a prancha: brilho que segue o mouse nos cartões (só com mouse), cursor piscando no editor de exemplo, linhas com varredura de luz, seletor de idioma que alterna sozinho e paleta que ondula. Os mascotes ficam sem quadro de fundo, apoiados numa sombra no chão; pausado ou com "reduzir movimento", cada efeito fica no estado final legível (a primeira palavra, o marca-texto pintado, as faixas sem rolar). As manchas de cor que derivavam atrás da abertura saíram depois, a pedido: a abertura fica sem gradientes. Também a pedido, "Como funciona" trocou a linha do tempo por cards que se empilham com a rolagem: cada passo entra com um "pop", fica preso abaixo do cabeçalho, e o próximo sobe por cima dele (CSS `position: sticky` e `animation-timeline: view()`; sem suporte ou com "reduzir movimento", só empilha).
    - **Cabeçalho e rodapé:** além do que a prancha tinha, o cabeçalho ganhou os botões de tema e de idioma, no mesmo formato do "Pausar animações"; no celular, "Começar a escrever" vira "Escrever" para tudo caber. O rodapé é o do site, com os seletores de idioma e tema, em vez do rodapé reduzido da prancha.
    - **Troca de tema e de idioma:** com a View Transitions API, sem biblioteca. O tema novo se revela num círculo que cresce a partir do botão clicado (no rodapé, a partir da lista); o idioma troca com um esmaecer e desfoque curtos, pela opção `viewTransition` das visitas do Inertia. O ícone do tema, o código do idioma e o ícone de pausar entram girando. Sem suporte no navegador ou com "reduzir movimento", a troca é instantânea. Os botões de tema, idioma e pausa do cabeçalho são redondos e sem borda.
    - **Grade de recursos:** o cartão da prévia ocupa duas colunas numa linha só, em vez de duas linhas, para não sobrar espaço vazio; o do tema escuro ocupa a linha inteira e fecha a grade.
    - **Cartões e faixa de artigos:** cada cartão ocupa 350 px, então uma fileira rolante só não mostra a própria cópia ao lado numa tela de 1920 px a partir de seis cartões. Com menos de seis artigos, os cartões ficam parados em grade; de seis a onze, uma faixa; a partir de doze, duas faixas em sentidos opostos, como na prancha. A fatia 12 deve enviar até doze artigos recentes. A cópia que fecha a faixa fica fora do leitor de tela e do teclado.
- **Alternativas descartadas:** dados de exemplo na página (mostraria artigos e autores que não existem); esconder as seções sem convite (a página ficaria sem mostrar que dá para publicar); instalar as bibliotecas de efeitos (peso e componentes sem uso, D63).
- **Pendente:** nada; os dados e os botões de leitura chegaram com a fatia 12 (D83).

### D75 — Administradora e painel

- **Status:** Aprovada (21/11/2026).
- **Contexto:** a fatia 5 traz a administradora (p3-07 a p3-12). O canvas tem a prancha "Admin · Painel", mas nenhuma para ativar o 2FA ou digitar o código no login, e o painel mostra seções e métricas que só existem em fatias futuras.
- **Decisão:**
    - **Quem é a administradora:** a coluna `is_admin` (D56), ligada só pelo comando `php artisan admin:create`, que cria a conta já confirmada e com as políticas aceitas, ou promove uma conta confirmada que já existe. Há uma só (RF-244); o comando recusa a segunda. `php artisan admin:reset-2fa` é o último recurso do RF-018: apaga o 2FA, encerra as sessões e registra o evento de segurança.
    - **Acesso ao painel:** `/admin` exige conta confirmada, o Gate `access-admin` e o 2FA confirmado (`EnsureTwoFactorConfirmed`). Sem o 2FA, a administradora vai para a ativação, que pede a senha antes. Visitante vai para o login; outra pessoa recebe 403. O mapa de cada ação para a sua regra está em `ARCHITECTURE.md` §3.3.
    - **Telas de 2FA sem prancha:** no visual das telas de conta em cartão, com um ícone no lugar do mascote, que não entra em segurança nem na administração (DESIGN §5.3). A ativação tem três passos: ligar; escanear o QR code (ou digitar a chave) e confirmar com o código; guardar os códigos de recuperação, com copiar, baixar em .txt e "Guardei os códigos" antes de seguir. Os códigos aparecem uma vez; depois, só gerando novos. O código de 6 dígitos tem uma caixa por dígito, aceita colar e envia sozinho ao completar. No login, dá para trocar para um código de recuperação.
    - **Depois do login:** a administradora vai para o painel, e o login vale como senha confirmada pelo tempo de sempre, para a ativação não pedir a senha de novo logo em seguida.
    - **2FA só da administradora no MVP:** a ação de ativar do Fortify foi trocada por uma que recusa com 403 quem não administra (RF-019), e a de desligar recusa a administradora (RF-017). Em Configurações › Segurança, só ela vê o 2FA: o estado, o aviso de que não dá para desligar e "Gerar novos códigos de recuperação", com os códigos novos aparecendo uma vez.
    - **Menu da conta e saída:** os cabeçalhos do site, da apresentação e do painel têm o menu da conta (nome, e-mail, Configurações, "Sair" e, para a administradora, "Painel da administração"). Quem já entrou e abre o login ou o cadastro volta para o início, em vez de cair na confirmação de e-mail. A tela "Confira seu e-mail" ganhou "Voltar ao início" e "Sair e entrar com outra conta": antes, quem entrava numa conta sem confirmar ficava preso nela.
    - **Painel só com o que existe:** a lateral tem só "Painel"; Fila de aprovação, Denúncias, Usuários, Contestações, Categorias e tags e Auditoria entram com as fatias delas. Das métricas, só "Usuários cadastrados", que já tem dado; "Precisa da sua atenção" mostra "Tudo em dia" até os avisos existirem. No celular, a lateral vira uma faixa acima do conteúdo.
- **Alternativas descartadas:** esperar pranchas de 2FA (a fatia ficaria sem as telas que a protegem); mostrar as seções futuras desativadas ou com zero (links que não levam a nada e números falsos); ligar o 2FA ao abrir a página, num GET (um prefetch poderia trocar o segredo já escaneado); pedir o 2FA para usar o site, e não só o painel (a D56 restringe ao painel).
- **Pendente:** o painel ganha seções, métricas e avisos com as fatias 7, 16, 20 e 21; a troca de administradora pelo painel fica para depois do MVP (RF-245).

### D76 — Curvatura por papel

- **Status:** Aprovada (21/11/2026).
- **Contexto:** as telas usavam mais de 15 raios diferentes, muitos escritos à mão (de 2 a 40 px), e a escala da prancha de estilo (6 a 24 px) já não era seguida. Foi pedido que tudo fosse redondo.
- **Decisão:** "bem redondo", com quatro papéis (`DESIGN.md` §4.1): controles, selos, avatares e caixas de ícone em pílula ou círculo (`rounded-full`); blocos dentro de cards, menus e a área de texto com 20 px (`rounded-inner`); cards e avisos com 28 px (`rounded-card`); painéis grandes e diálogos com 36 px (`rounded-section`). Os tokens ficam no `@theme` e todas as telas foram migradas. Avatares passam a ser círculos, em vez de quadrados arredondados.
- **Alternativas descartadas:** botões e campos com 16 px (menos redondo do que o pedido); pílula só nos botões, com campos de 16 px (inconsistente entre controles vizinhos).
- **Impacto:** a área de texto de várias linhas (bio) fica com 20 px, porque em pílula o texto encostaria nas curvas.

### D77 — Perfil e configurações

- **Status:** Aprovada (21/11/2026).
- **Contexto:** a fatia 6 traz o armazenamento (p2-09), a troca de e-mail e de senha logada (p3-06) e o perfil público com edição (p3-10). As pranchas "Configurações" desktop e mobile não concordam sobre onde ficam e-mail e senha, e mostram seções de fatias futuras.
- **Decisão:**
    - **Seções:** "Conta e perfil" (foto, nome, username e bio), "Aparência e idioma" e, para conta confirmada, "Privacidade e segurança" (e-mail, senha e o 2FA da administradora), como no mobile. "Notificações" entra com a fatia 19 e "Excluir conta" com a 22. A exclusão imediata do kit inicial saiu, porque contrariava a carência de 20 dias. No celular, as seções viram uma faixa rolável acima do conteúdo, em vez da tela de lista da prancha; tema, idioma e "Sair" já ficam no cabeçalho.
    - **Foto de perfil (RF-026, RF-032, RF-033):** JPG, PNG ou WebP até 10 MB e com pelo menos 96 px. O `ImageProcessor` (`Support/Images`, D52) corrige a orientação, recorta um quadrado de 512 px pelo centro e regrava em WebP sem metadados, na hora, sem fila: é uma imagem pequena. O arquivo tem nome novo a cada troca (`avatars/<uuid>.webp`) e a foto anterior é apagada depois que a nova está salva. Sem foto, iniciais num pastel derivado do nome, igual em todas as páginas.
    - **Armazenamento (D53):** disco `media` local fora da pasta pública em desenvolvimento e `r2` (S3 do Cloudflare) em produção, escolhidos por `MEDIA_DISK`. A rota `/media/{caminho}` aplica a regra de acesso: por enquanto só fotos de perfil, que são públicas; qualquer outro caminho dá 404. No R2 ela redireciona para uma URL pré-assinada (`Support/Media/MediaDelivery`) assinada com o começo da hora como data e válida por duas horas, então todo pedido da mesma hora recebe a mesma URL e o navegador reaproveita o cache; o redirecionamento fica em cache até a próxima hora, e não há consulta prévia ao bucket (o R2 responde 404 sozinho). No disco local, a rota envia o arquivo com cache longo, já que o nome muda a cada troca.
    - **Troca de e-mail (RF-030):** o e-mail novo recebe um link assinado que vale 24 horas e leva o hash do endereço pendente, então cancelar ou pedir outra troca invalida o link anterior. O e-mail atual recebe o aviso. A conta segue verificada com o e-mail atual até a confirmação, que funciona sem login e registra o evento de segurança. Conta ainda não confirmada troca o e-mail pela tela de confirmação (D72).
    - **Senha logada (RF-031):** a troca encerra as outras sessões, registra o evento e manda o aviso, mantendo a sessão atual (a mesma ação da recuperação, D69). A data da última troca vem do evento.
    - **Perfil público (RF-025):** em `/@username`, com nome, username, bio, foto e desde quando a pessoa está na comunidade, nunca o e-mail. Conta sem e-mail confirmado não tem perfil público, porque pode ser excluída em 7 dias. Os artigos e "Compartilhar perfil" entraram com a fatia 14 (D86).
    - **Bio:** até 300 caracteres, o tamanho da bio da prancha com folga.
- **Alternativas descartadas:** seguir a prancha desktop (e-mail e senha no perfil, e a aba de segurança vazia para quem não administra); processar a foto na fila (mais um estado de "processando" para uma imagem de 512 px); exigir login para confirmar o e-mail novo (o link costuma ser aberto no celular).
    - **Username antigo não redireciona:** depois da troca, `/@antigo` deixa de funcionar e o username fica livre na hora (RF-029), como a prancha avisa. Redirecionar ligaria a identidade antiga à nova, o que expõe quem troca de username justamente para se desvincular.

### D78 — Hospedagem

- **Status:** Aprovada (21/11/2026).
- **Contexto:** p8-01. Requisitos já registrados (seção 3.5, D52 a D54, D71): PHP 8.4 com GD (WebP) e `exif`, MariaDB com controle da configuração, worker de fila permanente, agendador a cada minuto e acesso ao R2. Foi pedido publicar o frontend na Vercel.
- **Decisão:** VPS Cloud Compute da Vultr na região de São Paulo, com 2 GB de RAM, gerenciado pelo Ploi (plano Basic): MariaDB no próprio servidor, worker pelo Supervisor, agendador pelo cron, SSL e deploy repetível pelo script [`deploy/ploi-deploy.sh`](../deploy/ploi-deploy.sh). Imagens e backups seguem no R2 (D53, D55). O passo a passo está em [`DEPLOY.md`](DEPLOY.md). Custo estimado em novembro de 2026: cerca de US$ 15 do servidor (com o acréscimo regional) e US$ 9 do Ploi, por mês.
- **Alternativas descartadas:**
    - Vercel: com Inertia, as páginas do React vêm do Laravel, então o frontend não roda sozinho; e a plataforma, serverless, não tem fila permanente nem agendador.
    - Laravel Cloud: sem manutenção de servidor, mas oferece MySQL em vez de MariaDB, sem controle da configuração do FULLTEXT (D54), sem região no Brasil e com conta variável.
    - Railway: conta variável, sem região no Brasil e banco em container com menos controle.
    - Forge: equivalente ao Ploi, por US$ 12 em vez de US$ 9.
    - Hospedagem compartilhada: não permite worker permanente.
- **Riscos:** as atualizações de segurança do servidor ficam com o projeto (o Ploi automatiza parte); o banco e a aplicação dividem o mesmo servidor, então um pico de uso afeta os dois.
- **Pendente:** o provedor de e-mail (p8-01, D71), sem o qual a conta não é confirmada; o backup e a restauração (p8-05).

### D79 — Artigos, versões, categorias e tags

- **Status:** Aprovada (22/11/2026).
- **Contexto:** a fatia 7 modela artigos e versões (p4-01), os estados (p4-02) e categorias e tags (p4-03). A estratégia de versionamento do conteúdo estava em aberto (seção 3.5).
- **Decisão:**
    - **Versionamento por cópia completa:** cada versão guarda título, conteúdo (JSON do Tiptap e o texto puro extraído), idioma, categoria e tags. A versão enviada fica congelada, a publicada segue no ar durante uma edição (RF-330) e o histórico é a lista de versões. Diferenças entre versões não são guardadas: o conteúdo tem até 50.000 caracteres (RF-078), e a cópia é o modelo mais simples de aprovar, rejeitar e restaurar.
    - **Artigo:** guarda o estado (não publicado ou publicado), a versão em vigor e a primeira publicação. A lixeira é a exclusão suave do Laravel (`deleted_at`): o estado continua guardado, e a restauração o devolve sem regra extra (RF-340, RF-341). O artigo sobrevive à exclusão da conta, sem autoria, até a anonimização (fatia 22).
    - **Limites no banco (RF-351):** colunas geradas únicas garantem no máximo um rascunho, uma pendente e uma em vigor por artigo, mesmo com dois pedidos ao mesmo tempo. Rejeitadas e substituídas se acumulam.
    - **Estados:** `ArticleState` e `VersionStatus`, com as transições em regras puras (`VersionTransitions`, `ArticleTransitions`), testadas para cada par permitido e recusado. A correção de uma versão rejeitada é um rascunho novo baseado nela (`based_on_id`), e a versão rejeitada não muda. As ações que usam as regras (enviar, retirar, aprovar, rejeitar, despublicar) entram com as fatias 8, 10 e 16.
    - **Categorias:** nome em português e em inglês, um dos pastéis do DESIGN e um slug que não muda ao renomear. As dez iniciais são as da página de apresentação. Excluir uma categoria em uso exige escolher o destino, e todas as versões que a usam são transferidas na mesma transação (RF-126); o banco também impede a exclusão direta.
    - **Tags:** guardadas já na forma normalizada (minúsculas, sem acento, hífen no lugar de espaço, mantendo `#`, `+` e `.`), com até 40 caracteres. Unir leva as versões para a tag certa e transforma a antiga em apelido, então quem digitá-la depois cai na tag certa. A tela sugere uniões por uma chave aproximada ("reactjs" e "react-js" parecem "react"), guardada e indexada em `tags.loose_key`, para consultar só as tags parecidas com as da página exibida; quem une é a administradora. Tag bloqueada não pode ser usada (RF-129); excluir tira a tag de todas as versões.
    - **Tela:** "Categorias e tags" no painel, no desenho da prancha, com o nome nos dois idiomas e a cor no criar e renomear. As categorias reais passam a aparecer na página de apresentação (D74).
- **Alternativas descartadas:** guardar diferenças entre versões (complexo para aprovar e restaurar, sem ganho no tamanho dos artigos); um campo de estado "na lixeira" (exigiria guardar o estado anterior à parte); a categoria no artigo em vez da versão (mudar a categoria de um artigo publicado não passaria pela revisão); nome de categoria só em português.
- **Pendente:** as tabelas de imagens entram com a fatia 9 (D81), porque o formato delas depende do processamento de lá; o registro de auditoria das ações da administradora em categorias e tags entrou com a auditoria (D87); o slug e o endereço do artigo, com a leitura (fatia 12, D83).

### D80 — Editor, salvamento automático e prévia

- **Status:** Aprovada (21/11/2026).
- **Contexto:** a fatia 8 entrega a escrita (p4-04), o editor (p4-05) e a prévia (p4-06), nas pranchas "Editor", "Editor vazio", "Prévia" e "Detalhes do artigo · mobile". A D51 define Tiptap 3 e tiptap-php; faltava decidir como o esquema é compartilhado, como o rascunho é salvo e onde o código é colorido.
- **Decisão:**
    - **Esquema:** o `Support/Editor/EditorSchema` é a única lista de nós, marcas, atributos, cores, alinhamentos, níveis de título e linguagens de código. O editor recebe do servidor as listas que mostra (cores, linguagens, limites) e monta só as extensões correspondentes. A paridade é conferida por uma fixture compartilhada (`tests/Fixtures/editor/parity.json`), lida pelo Pest e pelo Vitest: o editor tem exatamente os nós e marcas do servidor, e o documento com todos os elementos volta igual dos dois lados.
    - **Limpeza ao salvar:** o `DocumentSanitizer` percorre o JSON pela lista permitida e descarta o que não conhece (link fora de http, https e mailto; cor fora da paleta; sublinhado; justificado). O editor não produz nada disso, então só uma requisição forjada perde conteúdo. A recusa explícita de conteúdo fora do esquema, prevista na D51, vale no envio para aprovação (fatia 10).
    - **Renderização:** o `ArticleRenderer` gera, no servidor, o HTML, o sumário (títulos com âncora), o texto puro, as contagens e o tempo de leitura (200 palavras por minuto, mínimo de 1). A prévia e a página pública (fatia 12) usam o mesmo resultado. Cor e destaque saem como classes com o nome da paleta, com valor por tema no CSS.
    - **Código colorido no servidor:** `tempest/highlight` (MIT), sem JavaScript de coloração no navegador. As 37 linguagens oferecidas estão no esquema; o bloco de código é sempre escuro, nos dois temas.
    - **Salvamento automático:** o editor manda só os campos alterados, 1,2 s depois da última mudança, por JSON (`POST /articles` cria; `PUT /articles/{id}/draft` atualiza), com nova tentativa a cada 8 s em falha de rede e aviso ao sair com algo não salvo. O artigo só é criado no primeiro salvamento: abrir "Escrever" e sair não deixa rascunho vazio. Depois dele, a URL vira a de edição sem recarregar.
    - **Rascunho de artigo já enviado ou publicado:** o rascunho é copiado da versão pendente, senão da aprovada, senão da rejeitada (`StartDraft`, RF-103, RF-330), com `based_on_id`. Revisto na D82: a cópia acontece no primeiro salvamento, não ao abrir. A versão em vigor continua no ar.
    - **Espaços do conteúdo:** o `TrimStrings` do Laravel não roda nas rotas de rascunho, porque cortaria os espaços entre trechos de texto do JSON. Só o título é aparado, na própria validação.
    - **Limites:** título de 150 caracteres, conteúdo de 50.000 (medido no texto puro depois da limpeza), até 10 tags, idioma entre os da interface. Tag bloqueada é recusada com o nome dela.
- **Fora desta fatia:** o painel "o que falta" já aparece, mas o botão de envio fica oculto até a fatia 10; capa e imagens no editor, na fatia 9. A prancha mostra um subtítulo, que não existe nos requisitos e ficou de fora.
- **Alternativas descartadas:** guardar HTML (perde a validação estrutural da D51); colorir o código no navegador com Shiki ou highlight.js (mais JavaScript na leitura, e a prévia dependeria do navegador); salvar por formulário do Inertia (cada salvamento recarregaria as props da página); criar o artigo ao abrir "Escrever" (deixaria rascunhos vazios).

### D81 — Imagens dos artigos

- **Status:** Aprovada (22/11/2026).
- **Contexto:** a fatia 9 entrega a capa e as imagens no editor (p4-07, RF-079 a RF-091). A D52 define o processamento e a D53, o armazenamento e a entrega; faltava o modelo de dados, a regra de acesso e o caminho do envio até o texto.
- **Decisão:**
    - **A imagem pertence ao artigo**, não à versão (`article_images`). As versões só a citam (`article_version_image`), então a cópia de uma versão para um rascunho não duplica arquivos, e uma imagem repetida entre versões conta uma vez (RF-089). A ligação é recalculada a cada salvamento, a partir do texto e da capa.
    - **Envio:** `POST /articles/{id}/images`, em JSON, só para quem escreveu. Aceita JPG, PNG e WebP até 10 MB (RF-081, RF-085) e até 50 megapixels: um arquivo pequeno pode virar uma imagem enorme ao ser aberto. Só durante o processamento, a memória do PHP sobe para 512 MB, se estiver abaixo disso. O artigo novo é criado antes do envio, porque a imagem pertence a ele.
    - **Processamento:** o `ImageProcessor` desvira pela orientação da câmera, limita o maior lado a 3.200 px e regrava em WebP sem metadados (RF-086). As larguras 480, 960 e 1600 são geradas pela fila (`GenerateImageVariants`), só as menores que o original. Até a fila terminar, a rota entrega o original.
    - **No texto:** o nó `image` do esquema guarda o id, o texto alternativo, a legenda e a marcação de decorativa (RF-087, RF-088). O servidor recusa imagem de outro artigo e mais de cinco no texto (RF-080); a capa não entra na conta. O renderer gera `<figure>` com `srcset`, dimensões e carregamento preguiçoso, e alt vazio na imagem decorativa. Imagem colada de outro site é ignorada: só entra o que passou pelo envio.
    - **Capa:** na versão (`cover_image_id`, `cover_alt`, `cover_decorative`), escolhida no painel de detalhes, como na prancha.
    - **Acesso (RF-090):** a imagem é pública quando a versão em vigor de um artigo publicado, fora da lixeira, a cita. Fora disso, só o autor e a administradora a veem; para os demais, a rota responde 404, sem revelar que existe. A pública vai com cache longo; a privada, com cache privado de 5 minutos, porque pode mudar de estado na aprovação.
    - **O que falta para enviar:** havendo imagens ou capa, entra o item "Texto alternativo das imagens", com "Corrigir" levando ao primeiro campo vazio. A recusa do envio sem texto alternativo entra com o envio (fatia 10).
    - **Limpeza:** imagem enviada há mais de 24 horas que nenhuma versão cita (no texto ou na capa) é apagada pelo `model:prune` diário, com os arquivos (REQUIREMENTS §7). Apagar o artigo de vez também apaga os arquivos das imagens dele, porque o banco só apaga as linhas.
- **Fora desta fatia:** a retenção das versões substituídas (p4-11, fatia 11): o `model:prune` diário guarda as cinco mais recentes de cada artigo, ordenadas pela data da aprovação; as substituídas só passam a existir com a aprovação (fatia 16). Quando ela apagar versões, as imagens que ficarem sem uso caem na limpeza acima. As recomendações de dimensões (RF-091) aparecem só como "JPG, PNG ou WebP · até 10 MB", como na prancha.
- **Alternativas descartadas:** imagem por versão (duplicaria arquivos a cada edição); guardar a URL no documento (a URL muda com a entrega da D53 e não carrega a regra de acesso); gerar os tamanhos durante o envio (a resposta demoraria vários segundos em fotos grandes).

### D82 — Envio para revisão, Meus artigos e lixeira

- **Status:** Aprovada (23/11/2026).
- **Contexto:** a fatia 10 entrega o envio e a retirada da fila (p4-08), Meus artigos (p4-09) e a lixeira (p4-10), nas pranchas "Meus artigos" e nos estados de envio, retirada e lixeira. A D80 criava o rascunho ao abrir o editor; com as seções de Meus artigos, isso mudaria o artigo de seção sem nenhuma edição.
- **Decisão:**
    - **O rascunho nasce no primeiro salvamento.** Abrir o editor ou a prévia mostra a versão de trabalho (`WorkingVersion`: o rascunho; senão a pendente, a em vigor ou a última rejeitada), sem criar nada. O `StartDraft` só roda quando chega um salvamento. Revisa a D80 nesse ponto.
    - **Envio (`SubmitDraft`):** só o rascunho vai à fila, e só sem outra pendente (RF-102, RF-344). A lista do que falta (`SubmissionChecklist`) confere título, conteúdo, categoria, idioma, texto alternativo em todas as imagens e na capa (RF-318), e se o conteúdo está dentro do esquema: aqui o servidor recusa em vez de limpar (D51). O editor confere a mesma lista antes de enviar, para não esperar a recusa. Depois do envio, o autor vai para Meus artigos, com o aviso "Enviado para revisão" e a estimativa de até 6 horas (RF-377).
    - **Retirada (`WithdrawPending`):** a pendente volta a rascunho (RF-345). Com um rascunho mais novo, o autor escolhe qual manter, e a outra é descartada (RF-104); é o único caso com confirmação. A retirada simples tem "Desfazer", que reenvia.
    - **Meus artigos (`AuthorArticles`):** cada artigo em uma única seção. Publicado fica em Publicados, com o selo "Edição aguardando revisão" ou "Edição rejeitada". Os demais vão pela versão mais recente: rascunho, aguardando revisão ou não aprovado (RF-112 a RF-115). Uma pendente com rascunho mais novo fica em Rascunhos, com "Versão anterior na fila" e a retirada à mão. Seções vazias não aparecem. A página substitui o painel do kit inicial (`/dashboard` redireciona para `/my-articles`).
    - **Lixeira:** "Mover para a lixeira" fica em "Mais ações", sem "Tem certeza?", com "Desfazer" no aviso. A restauração vale por 7 dias e devolve o estado de antes (RF-336). Depois disso, o `model:prune` diário apaga o artigo de vez, com as versões e os arquivos das imagens (RF-119).
- **Fora desta fatia:** "Ver" o artigo publicado (feito na fatia 12, D83) e "Copiar link" do aviso de aprovação (fatia 16); curtidas na linha; o item da Política de conteúdo na justificativa e o registro da exclusão definitiva na auditoria (feitos na fatia 16, D87); o aviso de aprovação (fatia 19); pausar o prazo da lixeira durante uma suspensão (A24, fatia 21).
- **Alternativas descartadas:** tratar um rascunho nunca editado como inexistente nas seções (a regra ficaria escondida na consulta); pedir confirmação para mandar à lixeira (a restauração de 7 dias e o "Desfazer" já protegem); exclusão definitiva pelo autor antes dos 7 dias (os requisitos a deixam para a rotina e para a administradora, RF-342).

### D83 — Listagem, leitura e endereço do artigo

- **Status:** Aprovada (23/11/2026).
- **Contexto:** a fatia 12 entrega a regra única de visibilidade (p5-01), a listagem em `/artigos` (p5-02), a leitura (p5-03) e o layout editorial (p5-08), nas pranchas "Home", "Leitura" e "Página não encontrada". O endereço do artigo estava em aberto desde a D79. Curtidas, favoritos, comentários, compartilhar, denunciar, busca e filtros ainda não existem.
- **Decisão:**
    - **Endereço:** `/artigos/{slug}`, com o slug gerado do título na primeira publicação (`AssignSlug`) e que nunca muda, nem com um título novo, para os links compartilhados não quebrarem. Título repetido ganha `-2`, `-3`, contando a lixeira; o índice único do banco segura a corrida. A aprovação (fatia 16) chama o `AssignSlug`; até lá, só a factory e o conteúdo de demonstração publicam. A listagem fica em `/artigos`, como pede o RF-379, embora as rotas da conta estejam em inglês.
    - **Regra única de visibilidade (`PublicArticles::query()`):** publicado, fora da lixeira, com versão em vigor e slug. A listagem, a leitura, a apresentação e o acesso público às imagens (RF-090) partem dela; a busca e o perfil vão partir. A situação do autor (RF-353) entra nela com as penalidades (fatia 21).
    - **Listagem:** do mais novo para o mais antigo, pela primeira publicação (RF-136), 12 por página, com páginas numeradas (RF-133; no celular, "Página X de Y"). As categorias aparecem como filtro (`?categoria=`), só as que têm artigo. O cartão leva um resumo tirado do começo do texto, porque a versão não tem campo de resumo, e o tempo de leitura sai do texto puro, sem renderizar o documento.
    - **Leitura:** o mesmo componente da prévia (`ArticleView`) e a mesma montagem no servidor (`ArticlePage`), então o que o autor vê antes de enviar é o que vai ao ar. "Atualizado em" aparece quando a versão em vigor foi aprovada num dia depois da primeira publicação (RF-137). Cabeçalho discreto com barra de leitura presa à rolagem (CSS `animation-timeline`; sem suporte, não aparece), sumário que marca o título em leitura e, no celular, abre por baixo. No fim, o mascote lendo e "Ver mais artigos de {categoria}". Artigo de conta excluída mostra "Autor removido", sem link de perfil (RF-051).
    - **404:** artigo fora do ar e endereço que não existe mostram a mesma página "Não achamos esta página", sem revelar se o artigo existe. Vale para 404 dentro de uma rota (pelo tratamento de exceções) e para endereço sem rota (`Route::fallback`, que passa pelos middlewares e mantém cabeçalho e idioma). Pedidos JSON e imagens continuam com a resposta curta.
    - **Cabeçalho do site:** ganha "Artigos" e "Categorias" (que leva ao filtro da listagem) e, para visitante, "Escrever", que leva ao cadastro, no lugar de "Criar conta", como na prancha. No celular, a navegação vai para um menu.
    - **Apresentação (D74):** recebe os 12 artigos recentes, quem publicou no mês e os botões de leitura de volta ("Ler artigos", "Ler os artigos", "Explorar artigos", "Ver todos os artigos"). "Entrar" continua no cabeçalho, ao lado de "Ler artigos".
    - **Meus artigos (D82):** o publicado ganha "Ver", que abre a leitura.
- **Fora desta fatia:** ordenar e filtrar (botão "Filtros" e "Ordenar por") e a caixa de busca no cabeçalho e no 404 (fatia 13; "mais curtidos" depende das curtidas, fatia 17); curtir, favoritar, compartilhar, denunciar e comentários na leitura (fatias 14, 17, 18 e 20); tags como links de filtro (fatia 13). O subtítulo abaixo do título da prancha não existe nos dados: não há campo de resumo no editor.
- **Alternativas descartadas:** id no endereço (`/artigos/42-titulo`, que acompanha o título mas carrega o número); slug que muda com o título (quebraria links compartilhados); escopo no modelo para a visibilidade (a ARCHITECTURE pede a regra como `Query`, que também agrupa as consultas da listagem); páginas 404 diferentes para "não existe" e "saiu do ar" (revelaria artigos despublicados).

### D84 — 2FA da administradora desligado por enquanto

- **Status:** Aprovada (23/11/2026).
- **Contexto:** a D75 exige o 2FA para abrir o painel (RF-017). A pessoa responsável pelo produto pediu para tirar o 2FA agora e colocar outra forma de proteção depois, ainda sem definição.
- **Decisão:**
    - **Desligado, não removido:** um interruptor, `auth.admin_two_factor` em `config/auth.php`, fica em `false`. Com ele desligado, o painel abre só com a senha (o `EnsureTwoFactorConfirmed` deixa passar), o login não pede o código mesmo para quem já tinha o 2FA (o pipeline do Fortify pula o desafio), a ativação em `/admin/two-factor` responde 404, Configurações › Segurança não mostra o 2FA e o selo "2FA ativo" some do cabeçalho do painel.
    - **O código continua:** telas, ações, colunas, o comando `admin:reset-2fa` e os testes do 2FA ligado ficam no projeto; os testes ligam o interruptor para descrever a D75. Ligar o interruptor devolve tudo como era.
    - **O que continua protegendo o painel:** conta confirmada, a permissão de administradora (só uma, criada por comando), o limite de tentativas de login e o registro de eventos de segurança.
- **Riscos:** com a senha como único fator, uma senha vazada abre o painel. Até a nova proteção existir, a senha da administradora deve ser longa e única. Abrir o site ao público sem segundo fator é uma decisão a revisar antes da p8-06.
- **Pendente:** escolher a nova proteção (por exemplo, passkeys/WebAuthn, código por e-mail ou religar o TOTP) e registrar a decisão. RF-017 e RF-018 ficam suspensos até lá.
- **Alternativas descartadas:** remover todo o código do 2FA (a nova proteção pode reaproveitar parte dele, e religar ficaria caro); desligar só no ambiente local (o pedido vale para o produto).

### D85 — Busca

- **Status:** Aprovada (24/11/2026).
- **Contexto:** a fatia 13 entrega a busca (p5-04), os filtros e a ordenação (p5-05) e os testes da visibilidade (p5-09), nas pranchas "Busca com filtros", "Busca sem resultados" e na folha de filtros do celular. A D54 deixou para cá o tratamento dos termos com menos de 3 letras. As curtidas, de que dependem a ordenação "mais curtidos" e o filtro de popularidade, só chegam na fatia 17.
- **Decisão:**
    - **Endereço:** `/busca`, com os parâmetros em português (`q`, `categoria`, `autor`, `idioma`, `tags[]`, `periodo`, `ordem`), compartilháveis. `/artigos/busca` confundiria com o slug de um artigo. Valor que não faz sentido no endereço é ignorado, sem erro.
    - **Consulta única (`ArticleSearch`):** parte da regra única de visibilidade (`PublicArticles`) e é o único lugar com `MATCH ... AGAINST`. Índice FULLTEXT em `article_versions(title, content_text)`, consultado na versão em vigor. Cada termo precisa aparecer em algum lugar: título ou texto (com prefixo, "fila" acha "filas"), nome ou username do autor, nome da categoria ou tag. Palavras comuns em português e em inglês são ignoradas; as em inglês estão na lista do InnoDB e, sozinhas, nunca dariam resultado.
    - **Termos curtos (pendência da D54):** tratados no código, sem mudar o MariaDB. "Go", "JS", "UI" e "C#" procuram a palavra inteira no título (`REGEXP`), o nome da categoria e a tag de mesmo nome. Quando a busca tem um termo curto, aparece o aviso "Termos curtos ainda são limitados". Letras soltas são ignoradas.
    - **Ordenação e filtros:** "Mais recentes" (padrão por enquanto) e "Mais antigos", pela primeira publicação (RF-136). Filtros de categoria, autor, idioma, tags (até 5, com sugestões das tags dos artigos visíveis) e período da primeira publicação: último mês, 6 meses ou 1 ano (RF-135). Cada mudança já busca; "Ver N resultados" só fecha o painel ou a folha. Os filtros ligados aparecem como chips, cada um com "Remover".
    - **Sem resultado:** dicas (grafia, termos mais gerais e, com categoria, tirar o filtro), "Buscar em todas as categorias", "Ver todos os artigos", o aviso dos termos curtos e os três artigos mais recentes da categoria escolhida, ou de todas.
    - **Onde a busca aparece:** no cabeçalho do site (desktop) com o termo atual, como botão no celular e na leitura, no topo da página de busca no celular e no 404, com exemplos que se revezam no lugar do placeholder (troca simples de texto, que para com "Pausar animações") e rótulo fixo. As tags da leitura levam à busca por elas.
    - **Listagem com os mesmos filtros:** `/artigos` é a busca sem termo. Usa o `ArticleSearch`, os mesmos parâmetros e o mesmo "Ordenar por" e "Filtros" ao lado do título, como na prancha "Home"; as categorias continuam também em chips. Categoria que não existe no endereço só não acha nada, em vez de dar 404.
    - **Cabeçalho mais leve (pedido na revisão):** o cabeçalho do site fica com logo, "Artigos", a busca, tema, idioma, "Entrar" ou o avatar e "Escrever". "Categorias" saiu da barra (as categorias seguem em chips na listagem, e o 404 leva a elas), e "Meus artigos" foi para o menu do avatar, junto de Configurações e Sair, em todos os cabeçalhos. Revisa a D83 nesse ponto.
    - **Foco do campo de busca:** nos campos da busca e dos filtros, o anel de foco cobre a borda (deslocamento de −1 px) em vez de ficar 2 px fora dela, para aparecer uma linha só. Continua com 2 px na cor de foco (DESIGN §2.8).
    - **Testes:** o FULLTEXT do InnoDB só enxerga dados confirmados, então a busca por texto tem uma suíte própria (`tests/Search`), que migra o banco a cada teste e roda por último. Filtros e termos curtos ficam nos testes de sempre.
- **Fora desta fatia:** "Mais curtidos" como padrão e o filtro de popularidade (7, 30, 90 dias ou sempre) entram com as curtidas (fatia 17; resolvido na D88). A sugestão de grafia da prancha ("kubernetes" em vez de "kubernets") precisaria de um dicionário; fica a dica genérica.
- **Alternativas descartadas:** `innodb_ft_min_token_size = 2` (depende de configuração do servidor em cada ambiente e de reconstruir o índice); mostrar "Mais curtidos" com todas as curtidas em zero (o controle não mudaria nada); ordenar por relevância (os requisitos pedem só as três ordens do RF-132); exigir só um dos termos (resultados demais e sem ordem de relevância para separar).

### D86 — Perfil com artigos e compartilhar

- **Status:** Aprovada (24/11/2026).
- **Contexto:** a fatia 14 entrega os artigos no perfil público (p5-06) e o compartilhamento (p5-07), nas pranchas "Perfil do autor" e "Compartilhar artigo". A RF-163 pede WhatsApp, LinkedIn, Facebook, X, "outras redes sociais" e copiar o link. Denunciar perfil e artigo entra com a fatia 20; curtir e favoritar, com a 17 e a 18.
- **Decisão:**
    - **Perfil:** os artigos vêm da regra única de visibilidade (`PublicArticles::byAuthor`), 12 por página, mais recentes ou mais antigos primeiro, com "Mostrando X–Y de N" quando há mais de uma página. A contagem "N artigos publicados" conta só os visíveis. Esconder o perfil em carência de exclusão e em suspensão entra com as fatias 21 e 22, junto da regra de visibilidade do autor.
    - **Compartilhar:** um módulo próprio (`components/share`), usado na leitura (abaixo das tags e ao lado do sumário, como na prancha) e no perfil ("Compartilhar perfil"). Os botões abrem as páginas de compartilhar de cada rede numa aba nova; o e-mail abre o programa de e-mail; o link vem do navegador na hora e pode ser copiado, com o aviso "Link copiado". No celular, o diálogo sobe de baixo. "Outras redes" são cobertas pelo compartilhar do próprio aparelho ("Mais opções do aparelho"), que só aparece onde o navegador oferece. Nenhum script das redes é carregado: só links, sem rastreio.
    - **Logos das redes:** os desenhos do Simple Icons (CC0) copiados para `components/share/brand-icons.tsx`, com fonte e licença no topo, porque o `lucide-react` não tem ícones de marca. O do LinkedIn vem da versão 9.21.0, a última que o trazia.
    - **Fim da leitura:** ganha "Achou útil? Compartilhe com quem pode gostar.".
- **Fora desta fatia:** "Denunciar perfil" e "Denunciar" na leitura (fatia 20); "Copiar link" no aviso de aprovação de Meus artigos (fatia 16).
- **Alternativas descartadas:** botões oficiais das redes (carregam scripts de terceiros e rastreiam quem lê); só o compartilhar do aparelho (não existe na maioria dos navegadores de desktop); o endereço montado no servidor (o navegador já sabe o endereço certo, inclusive pelo túnel da prévia).

### D87 — Moderação, auditoria e painel

- **Status:** Aprovada (24/11/2026).
- **Contexto:** a fatia 16 entrega aprovação e rejeição com e-mail (p6-05, p6-06), despublicação e exclusão pela administradora (p6-07), auditoria (p6-09) e o painel (p6-15), nas pranchas "Admin · Painel", "Fila de aprovação", "Revisar versão", "Rejeitar" e "Auditoria". Nenhuma prancha mostra onde despublicar ou excluir um artigo publicado.
- **Decisão:**
    - **Módulos:** `Domain/Moderation` (aprovar, rejeitar, despublicar, excluir, a fila e os itens da Política) e `Domain/Audit` (registro e consulta). A moderação usa `Articles` e `Audit`; a auditoria não depende de ninguém.
    - **Aprovar (`ApproveVersion`):** a versão entra em vigor, o artigo fica publicado e ganha o endereço fixo na primeira aprovação (D83). Numa edição, a versão anterior passa a substituída, e a retenção da fatia 11 passa a agir. A data da primeira publicação não muda.
    - **Rejeitar, despublicar e excluir:** exigem o item da Política de conteúdo e a justificativa (10 a 2000 caracteres). Os itens vêm do próprio texto da Política em vigor (`ContentPolicyItems`), então mudam junto com ela; a versão guarda o item em `decision_policy_item`. Despublicar devolve o artigo a não publicado, com a versão em vigor rejeitada e o endereço guardado. Excluir apaga o artigo, as versões e os arquivos das imagens, inclusive na lixeira.
    - **Retirada durante a análise (RF-105, R03):** a decisão trava a versão no banco e é recusada, com aviso, se ela não estiver mais pendente.
    - **Fila:** versões pendentes de artigos fora da lixeira, as mais antigas primeiro, com o tipo (novo ou edição), busca por título ou autor e o selo "atrasada" depois de 6 horas (RF-378). A contagem aparece na lateral do painel. Depois de decidir, a revisão segue para a próxima da fila; J e K andam entre elas.
    - **Revisão:** o retrato congelado com a mesma renderização da leitura (`ArticlePage`), e "Sobre a versão" com o texto alternativo das imagens, o número de links e o idioma. Os links não são abertos, porque conferir se estão quebrados exigiria acessar sites de fora.
    - **Despublicar e excluir pela leitura:** um menu "Moderação" na página do artigo, só para a administradora, com um diálogo para cada ação.
    - **E-mails à autora (p6-05):** aprovado, rejeitado (com o item e a justificativa, e o aviso de que a versão publicada continua no ar quando é edição), despublicado e excluído, nos dois idiomas, pela fila e só depois de a decisão estar gravada. Sem nenhuma escolha de provedor (D71). O aviso dentro do site entra com as notificações (fatia 19).
    - **Auditoria:** `audit_logs` guarda quem fez, a ação, o alvo em texto ("“Título” de @username", para continuar legível depois que o artigo some), o item e a justificativa, nunca o conteúdo. O modelo recusa alterar e apagar (RF-291). Registra aprovação, rejeição, despublicação, exclusão, as ações em categorias e tags (pendência da D79) e a exclusão automática da lixeira vencida, sem responsável (pendência da D82). A página filtra por ação, período e busca, e exporta o filtro em CSV.
    - **Lixeira com versão na fila (RF-123):** ir para a lixeira devolve a versão da fila a rascunho; se já existe um rascunho, fica o rascunho, que é o trabalho mais novo, e a versão da fila é descartada.
    - **Painel:** usuários, artigos publicados, aguardando aprovação e, em "Precisa da sua atenção", as versões atrasadas com "Revisar".
    - **Meus artigos:** a rejeição mostra o item da Política, com link para ele (pendência da D82).
- **Fora desta fatia:** denúncias abertas no painel e as ações de denúncias, penalidades e contestações na auditoria (fatias 20 e 21); a notificação dentro do site e o aviso "Aprovado" em Meus artigos (fatia 19); anonimizar e apagar os registros de contas excluídas (fatia 22).
- **Alternativas descartadas:** auditoria por eventos e listeners (mais peças, sem ganho, enquanto só a moderação registra); itens da Política numa tabela própria (duplicaria o texto da Política, que já é a fonte); exclusão pela autora antes dos 7 dias (os requisitos a deixam para a rotina e a administradora).

### D88 — Comentários e curtidas

- **Status:** Aprovada (24/11/2026).
- **Contexto:** a fatia 17 entrega os comentários com respostas (p6-01) e as curtidas em artigos e comentários (p6-02), na prancha "Comentários · logada" (desktop e mobile). A D85 deixou para cá "Mais curtidos" e o filtro de popularidade.
- **Decisão:**
    - **Módulo:** `Domain/Interactions` (comentar, editar, curtir, a consulta dos comentários e as regras). Depende só de `Articles` (a regra única de visibilidade). A remoção pela administradora fica em `Moderation` (`RemoveComment`), porque é moderação e grava auditoria.
    - **Quem participa (RF-140, RF-141):** qualquer pessoa lê os comentários e vê a contagem de curtidas; comentar, responder e curtir exigem conta com e-mail confirmado. Só em artigos visíveis pela regra única.
    - **Limites (`CommentRules`):** até 2000 caracteres; respostas até o terceiro nível; 30 segundos entre comentários da mesma conta, conferidos no banco com a linha da conta travada (duas abas não furam o limite), além do limite de requisições por minuto na rota.
    - **Editar e excluir:** quem escreveu edita (aparece "editado" só quando o texto muda) e exclui; a autora do artigo também exclui comentários no próprio artigo. Excluir leva junto as respostas, e o diálogo avisa quantas. A administradora remove o comentário de outra pessoa com item da Política e justificativa, registrado na auditoria (`comment_deleted`), sem guardar o texto.
    - **Páginas da conversa (pedido na revisão):** 5 comentários de primeiro nível por página, cada um com todas as respostas, e a paginação numerada da listagem para trocar de página (`?comentarios=N`), sem rolagem sem fim. Trocar de página recarrega só os comentários e leva a leitura e o foco ao título "Comentários". Um comentário novo entra no fim da conversa, então publicar abre a página dele; responder, editar e apagar ficam na mesma página (ou na última, se ela acabar).
    - **Conversa mais viva (pedido na revisão):** o campo começa numa linha e abre ao focar, com a dica e o botão; Ctrl + Enter (⌘ + Enter) publica. O contador aparece só a partir de 90% do limite, em âmbar, e em vermelho no limite. O comentário publicado entra subindo, com o fundo destacado por um instante, e a página rola até ele. As datas são relativas ("agora", "há 5 minutos", "ontem") até uma semana, com a data completa na dica, e se atualizam sozinhas. A conversa vazia convida com o mascote só quem pode comentar; para quem não pode, segue o texto simples (RF-141).
    - **Ações da leitura só com ícones (pedido na revisão):** curtir (coração e contagem), ir para os comentários (balão e contagem) e compartilhar, sem texto visível, com o nome para leitores de tela e na dica. Ao curtir, o coração pula e solta uma rajada de corações que sobem; cada curtida solta uma rajada nova, e várias podem estar no ar ao mesmo tempo. "Pausar animações" e "reduzir movimento" desligam a rajada. A curtida continua uma por pessoa.
    - **Curtidas:** uma por pessoa e item, garantida pela chave primária (`article_id, user_id` e `comment_id, user_id`); curtir de novo não faz nada. Autocurtida recusada (RF-152). A contagem é pública, quem curtiu não aparece. O botão muda na hora e confirma com o servidor; recarrega só as curtidas.
    - **"Mais curtidos" (pendência da D85):** passa a ser a ordem padrão da busca e da listagem, pelas curtidas recebidas no período de popularidade (7, 30 ou 90 dias, ou sempre; padrão 30), desempatando pela publicação mais recente. Endereço: `ordem=curtidos` e `popularidade=7|30|90|sempre`, omitidos quando são o padrão.
    - **Meus artigos:** os publicados mostram o número de curtidas, como na prancha.
- **Fora desta fatia:** "Denunciar" no menu do comentário (fatia 20); notificações de comentários e curtidas (fatia 19); esconder comentários de contas suspensas ou em exclusão (fatias 21 e 22); favoritos (p6-03).
- **Alternativas descartadas:** contadores guardados nas tabelas de artigos e comentários (mais escrita e risco de divergir, sem necessidade com os índices atuais); profundidade ilimitada com recursão (a prancha e os requisitos param no terceiro nível, e a leitura no celular ficaria estreita demais); exclusão lógica do comentário com "comentário removido" (nenhum requisito pede o rastro, e o texto não deve sobreviver).

### D89 — Favoritos

- **Status:** Aprovada (24/11/2026).
- **Contexto:** a fatia 18 entrega os favoritos (p6-03), nas pranchas "Favoritos" (desktop e mobile) e "Favoritos vazio". A prancha "Leitura" tem o botão "Favoritar"; a D88 deixou as ações da leitura só com ícones.
- **Decisão:**
    - **Módulo:** `Domain/Interactions`, junto de comentários e curtidas: `FavoriteArticle` (salvar e tirar) e `UserFavorites` (a lista). Depende só da regra única de visibilidade (`PublicArticles`).
    - **Quem favorita (RF-159, RF-150):** conta com e-mail confirmado, só em artigo visível. A autora pode favoritar o próprio artigo. Um favorito por pessoa e artigo, pela chave primária; salvar de novo não faz nada.
    - **Na leitura (RF-161):** o marcador com a contagem pública, na barra de ícones, depois do balão de comentários. Muda na hora e confirma com o servidor. Quem não pode favoritar vê só a contagem, sem convite (RF-141).
    - **A lista (RF-160):** `/favoritos`, sempre da pessoa logada, com "Só você vê esta lista.", a ordem "Salvos recentemente" (padrão) ou "Publicados recentemente" (`ordem=publicados`) e 12 por página. Entra no menu do avatar, junto de "Meus artigos". Sem ordenação pública por favoritos (RF-162) e sem contagens nos cartões (RF-161).
    - **Artigo fora do ar:** despublicado ou na lixeira, continua na lista como um cartão tracejado "Este artigo não está mais disponível", sem nada do conteúdo, até a pessoa remover. Não volta a ser favoritado enquanto estiver fora do ar. Excluído de vez, some da lista (RF-372).
    - **Remover:** sai na hora, com o aviso "Removido dos favoritos" e "Desfazer" (DESIGN, tabela de ações). Desfazer devolve o artigo ao mesmo lugar da lista: o servidor aceita a data em que ele tinha sido salvo, se estiver no passado.
    - **Lista vazia:** o mascote lendo, "Nada salvo ainda" e "Explorar artigos", como na prancha.
- **Fora desta fatia:** apagar os favoritos na exclusão definitiva da conta já acontece pelo banco; o fluxo de exclusão entra na fatia 22. Rankings de mais favoritados ficam com as métricas do painel.
- **Alternativas descartadas:** contador guardado no artigo (mesmo motivo da D88); tirar da lista os artigos fora do ar sem avisar (a prancha pede o aviso, e a pessoa perderia o registro sem saber); "Desfazer" refazendo o favorito com a data de agora (o artigo pularia para o topo de "Salvos recentemente").

### D90 — Notificações e endereços que deixam de receber e-mails

- **Status:** Aprovada (24/11/2026).
- **Contexto:** a fatia 19 entrega as notificações dentro do site (p6-04), o restante dos e-mails possíveis agora (p6-05) e a parte de bounces e reclamações (p6-17), nas pranchas "Notificações", "Menu do sino" e "Notificações vazias". O provedor de e-mail continua em aberto até a P8-01 (D71).
- **Decisão:**
    - **Módulo:** `Domain/Notifications` reage a eventos de `Interactions` (`CommentPosted`, `ContentLiked`, disparados só depois de gravados), que não sabe das notificações. A moderação já avisava a autora por `Notification` do Laravel; os mesmos avisos ganham o canal do site.
    - **Formato:** a tabela de notificações do Laravel, com `type` próprio e `data` mínimo. O texto é montado na tela, no idioma de quem lê, e não guardado pronto.
    - **O que avisa (RF-179 a RF-185):** artigo aprovado (ou edição aprovada), não aprovado, despublicado e excluído, com o item da Política e o caminho para Meus artigos; comentário no artigo da pessoa; resposta a um comentário dela; curtidas em artigo ou comentário dela. Ninguém é avisado do que ela mesma fez, e quem é autora do artigo e do comentário respondido recebe só o aviso da resposta. Denúncia analisada (RF-186) e perfil moderado (RF-187) entram com as fatias 20 e 21.
    - **Curtidas agrupadas (RF-184):** enquanto o aviso não é lido, novas curtidas no mesmo item entram nele ("5 pessoas curtiram seu artigo"), sem dizer quem; a mesma pessoa não conta duas vezes. Lido, a próxima curtida abre um aviso novo. Descurtir não muda o aviso.
    - **Abrir e ler (RF-188, RF-189):** abrir o sino ou a página não marca nada como lido. Clicar num aviso leva ao destino (o comentário já na página da conversa dele) e marca como lido. "Marcar como lida" e "Marcar todas como lidas" na página e no sino.
    - **Excluir (RF-190):** um por um ou "Limpar lidas".
    - **Retenção (RF-191):** 90 dias depois da última novidade, pelo `model:prune` diário. A pausa durante a suspensão (RF-192) entra com a fatia 21.
    - **Tela:** o sino no cabeçalho, com a contagem de não lidas (até "9+") e as cinco últimas, num menu não modal (o resto da página continua acessível). A página `/notificacoes` tem "Todas" e "Não lidas", grupos "Hoje", "Ontem" e "Anteriores", 20 por página, e o mascote dormindo quando não há nada. A contagem atualiza a cada navegação, sem conexão em tempo real.
    - **Endereços que deixam de receber e-mails (p6-17, parte neutra):** eventos próprios `EmailBounced` e `EmailComplained` em `app/Support/Mail`, sem nada de provedor. Ao receber um deles, a conta com aquele e-mail é marcada (`email_suppressed_at`, `email_suppressed_reason`) e o canal de e-mail do Laravel deixa de enviar para ela, porque a conta não informa mais o endereço. Os avisos no site continuam. Trocar o e-mail da conta desfaz a marcação.
    - **E-mails (p6-05):** os da moderação seguem como na D87. Os de suspensão, banimento, contestação e exclusão de conta (RF-198 a RF-202) entram com as fatias 21 e 22; os de troca de e-mail e de senha (RF-203, RF-204) já existem.
- **Fora desta fatia:** o webhook e o adaptador do provedor que disparam `EmailBounced` e `EmailComplained` entram com o provedor (P8-12), sem escolha de fornecedor até a P8-01 (D71). Avisos em tempo real (sem recarregar) ficam para depois, se fizerem falta.
- **Alternativas descartadas:** tabela própria de notificações (a do Laravel já serve e combina com as notificações existentes); guardar o texto pronto (ficaria no idioma de quando foi criado); uma notificação por curtida (contraria o RF-184 e enche a lista); webhook genérico agora (sem provedor, não há como verificar a assinatura dos avisos).

### D91 — Denúncias e troca obrigatória de username

- **Status:** Aprovada (24/11/2026).
- **Contexto:** a fatia 20 entrega as denúncias (p6-08), nas pranchas "Denunciar" (desktop e mobile) e "Admin · Denúncias". Um dos desfechos de perfil obriga a trocar o username, cuja tela era da fatia 23; os desfechos com penalidade dependem da fatia 21.
- **Decisão:**
    - **Módulo:** `Domain/Reports` (denunciar, decidir, a fila e fechar o que foi removido). Os desfechos usam as ações de `Moderation` (despublicar, excluir artigo, excluir comentário e a nova `ModerateProfile`), que não sabem das denúncias.
    - **Denunciar (RF-164 a RF-169):** artigo, comentário ou perfil, por conta confirmada, só o que está à vista. Pela leitura (ícone de bandeira na barra de ações), pelo menu do comentário e pelo perfil. Ninguém denuncia o que é seu; a autora do artigo denuncia comentários nele. Uma denúncia aberta por pessoa e item, pelo índice único do banco; depois da decisão, pode denunciar de novo. "Outro" exige detalhes. O conteúdo continua no ar (RF-165), e o botão fica parado com "Denúncia em análise" enquanto a da pessoa está aberta.
    - **Painel:** `/admin/reports`, com uma linha por item (várias denúncias do mesmo item viram uma), das mais denunciadas e mais antigas primeiro; abas Abertas, Procedentes, Improcedentes e Conteúdo removido; filtro por tipo; J e K andam pelas abertas. A análise mostra o item como está agora, os motivos com a contagem e os detalhes escritos, sem dizer quem denunciou. A lateral e o painel mostram os itens com denúncia aberta (RF-262).
    - **Decidir (RF-170 a RF-173):** a decisão vale para todas as denúncias abertas do item, com a justificativa sempre e o item da Política nas procedentes. Artigo: despublicar ou excluir de vez. Comentário: excluir (avisando quantas respostas vão junto). Perfil: redefinir foto, bio e/ou exigir a troca do username. Improcedente fica na auditoria (`report_dismissed`); as procedentes ficam pela ação aplicada. As denúncias são fechadas antes do desfecho, para a exclusão não as marcar como removidas.
    - **Quem denunciou (RF-172, RF-186):** recebe só "Sua denúncia foi analisada", sem o desfecho. **Perfil moderado (RF-187):** a dona recebe o aviso com o que voltou ao padrão e o item da Política (`profile_moderated` na auditoria).
    - **Conteúdo removido antes (RF-175):** excluir o comentário, o artigo de vez ou a conta fecha as denúncias abertas deles com "conteúdo removido", inclusive das respostas e dos comentários que saem junto pelo banco. Artigo na lixeira não fecha a denúncia, porque pode voltar.
    - **Troca obrigatória de username (RF-178, trazida da fatia 23):** a conta fica marcada e, no próximo acesso, toda página leva a `/trocar-username` (políticas, idioma e sair continuam livres), com o motivo, as regras conferidas enquanto a pessoa digita e a disponibilidade. O username antigo não vale, fica livre na hora e o endereço antigo do perfil deixa de funcionar.
    - **Pausar animações:** passa a desligar também as entradas presas à rolagem (`.reveal`, `.stack-pop`), como o "reduzir movimento" do sistema já fazia.
    - **Tabelas do painel no celular:** os textos só para leitores de tela das tabelas (posição absoluta) escapavam da área com rolagem e esticavam a página, e o navegador do celular diminuía o zoom. As tabelas com rolagem própria usam `TableRegion` (`components/ui`), que prende esses textos; um teste confere que as páginas do painel cabem na tela do celular.
- **Fora desta fatia:** os desfechos com penalidade (suspensão e banimento) e a prioridade de quem tem penalidade ativa entram com a fatia 21.
- **Alternativas descartadas:** copiar o conteúdo na denúncia (contraria o RF-174); uma decisão por denúncia (a mesma coisa julgada várias vezes, com resultados que podem divergir); esconder o conteúdo denunciado até a análise (contraria o RF-165); guardar o "em análise" como status próprio (os requisitos só têm aberta, procedente e improcedente).

### D92 — Penalidades e contestação

- **Status:** Aprovada (28/11/2026).
- **Contexto:** a fatia 21 entrega suspensão (p6-10), banimento (p6-11) e contestação (p6-12), nas pranchas "Admin · Usuário e penalidade", "Contestações", "Conta suspensa" e "Contestar suspensão". A primeira versão (PR #42) foi revista antes do merge.
- **Decisão:**
    - **Quem penaliza:** a administradora, nunca a si mesma nem outra administradora. Uma penalidade ativa por conta. Item da Política e justificativa sempre, pelo diálogo da página da conta, que mostra o efeito antes de confirmar; nada de valores fixos.
    - **Suspensão (RF-206 a RF-223):** 7, 15 ou 30 dias, como na prancha. Nada é apagado: perfil, artigos e comentários saem de vista pela regra única (`User::excludePenalized`, `notPenalized`), que mantém o conteúdo de contas excluídas (RF-051). Versões na fila voltam a rascunho; com rascunho, fica o mais novo (D87). A limpeza da lixeira e das notificações pula a conta, e a reativação empurra esses prazos pelo tempo da suspensão (A24). Termina sozinha por rotina, com e-mail.
    - **Banimento (RF-224 a RF-227):** apaga na hora artigos (com as imagens), comentários, curtidas e favoritos; conta e perfil ficam retidos e ocultos. O diálogo exige confirmar que o conteúdo é apagado. A conta é excluída quando acaba a chance de contestar: prazo vencido sem pedido ou pedido rejeitado.
    - **Acesso:** quem está penalizada e entra vê a tela da conta penalizada (até quando, o motivo e o caminho para contestar) e pode sair, ler as políticas e enviar a contestação; o resto leva para lá.
    - **Contestação (RF-228 a RF-243):** pelo link assinado do e-mail, sem login, uma por penalidade, em 7 dias. Os erros aparecem no campo. Aceita: a penalidade é anulada (o estado sai da contestação, o histórico não se reescreve) e a conta volta na hora; no banimento, só conta e perfil. Rejeitada: e-mail e aviso no site. Sem segunda revisão.
    - **Reabrir (RF-234):** só o prazo de um banimento retido que venceu sem pedido, por mais 7 dias, com novo e-mail. Não reabre contestação decidida.
    - **Denúncia procedente com penalidade:** no mesmo formulário da decisão, "aplicar também uma suspensão", com o mesmo item e justificativa. Denúncias contra quem tem penalidade ativa vêm primeiro (RF-216).
    - **Painel:** "Usuários" com busca (o texto digitado não vira curinga) e a página da conta com os números, o histórico, reativar e reabrir o prazo; "Contestações" com abertas, aceitas e rejeitadas.
- **Alternativas descartadas:** número livre de dias (casos parecidos com durações diferentes); reabrir a contestação rejeitada (seria uma segunda revisão, contra o RF-233); `whereHas` para esconder o conteúdo (some com os artigos de contas excluídas).

### D93 — Cabeçalhos de segurança e dependências

- **Status:** Aprovada (28/11/2026).
- **Contexto:** a revisão de boas práticas encontrou duas falhas conhecidas nas dependências (`symfony/http-kernel`, CVE-2026-133743, e `symfony/mailer`, CVE-2026-133751) e nenhum cabeçalho de segurança nas respostas.
- **Decisão:**
    - **Dependências:** os pacotes `symfony/*` sobem para a 8.2, dentro das versões aceitas pelo Laravel. O `composer audit` e o `npm audit` entram na conferência antes de cada versão.
    - **Cabeçalhos (`AddSecurityHeaders`):** `X-Frame-Options: DENY` e `frame-ancestors 'none'` (o site, inclusive o painel, não pode ser embutido em outro), `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin` e `Permissions-Policy` sem câmera, microfone, localização e pagamento. Em produção com HTTPS, `Strict-Transport-Security` de um ano.
    - **CSP em modo só de relatório:** scripts só da própria origem e com o nonce da página (o script do tema e os do Vite); estilos inline liberados, porque o React e o Tailwind os usam; imagens de qualquer HTTPS, por causa do armazenamento (R2). Os bloqueios aparecem no console sem quebrar nada; vira obrigatória depois de conferida em todas as telas em produção. Fica fora do desenvolvimento local, onde o Vite serve os scripts de outra porta.
    - **Cookie de sessão:** em produção, `SESSION_SECURE_COOKIE=true`, para o cookie só trafegar por HTTPS (anotado no `.env.example`).
- **Alternativas descartadas:** pacote de terceiros para os cabeçalhos (um middleware pequeno resolve, sem dependência nova); CSP obrigatória de saída (risco de quebrar o editor e telas sem conferência).

### D94 — Convite para visitantes participarem

- **Status:** Aprovada (28/11/2026). Altera o RF-141.
- **Contexto:** o RF-141 mandava não mostrar convite a quem não pode participar, e o visitante via só contagens. Na revisão de UX, o coração e o marcador "mortos" pareciam quebrados, e a primeira versão do convite (PR #42) valia só para curtir e levava à página inicial depois do login.
- **Decisão:**
    - Para quem visita, curtir, favoritar, denunciar e comentar abrem o mesmo convite (`SignInPrompt`): "Entre para curtir" (ou favoritar, comentar, denunciar), com "Entrar" e "Criar conta".
    - Depois de entrar ou criar a conta, a pessoa volta para a página onde estava: o link leva `redirect` com o caminho, e o servidor só aceita caminhos do próprio site, para não virar redirecionamento aberto.
    - Quem tem conta e não pode participar (e-mail sem confirmar, o próprio conteúdo) continua vendo só a contagem, que não é um botão nem para no teclado.
    - As contagens públicas de curtidas e favoritos continuam visíveis para todos (RF-152, RF-161).
- **Alternativas descartadas:** manter só contagens (parecia defeito); convidar só no curtir (cada ação com uma regra); levar ao login sem voltar (a pessoa perdia o artigo).

### D95 — Barra de ações da leitura

- **Status:** Aprovada (28/11/2026).
- **Contexto:** a barra lateral da leitura tinha sete controles com o mesmo peso (curtir, comentários, favoritar, compartilhar, denunciar e, para a administradora, moderação), números em cores diferentes, o zero à mostra e a dica sempre à esquerda, por cima do texto.
- **Decisão:**
    - **Por frequência de uso:** curtir, comentários, favoritar e compartilhar ficam à vista; denunciar e, para a administradora, despublicar e excluir vão para "Mais ações" (⋯). Sem nada para oferecer, o botão não aparece. Visitantes continuam sendo convidados a entrar ao denunciar (D94).
    - **Contagens:** na cor do ícone, com algarismos de largura fixa, no formato curto do idioma ("1,2 mil") e escondidas quando são zero; o nome acessível do botão continua dizendo o número. Ao mudar, só os algarismos novos sobem para o lugar, acesos por um instante (desligado com movimento reduzido ou pausado).
    - **Movimento:** cor e fundo dos botões mudam com transição, e o clique afunda o botão um pouco. Os links para outra parte da página (comentários, sumário) e a troca de página da conversa deslizam até o destino, sem criar entrada nova no histórico; com "reduzir movimento" ou animações pausadas, vão direto.
    - **Dicas:** o lado vem de quem monta a barra (`IconTipSide`): à direita na barra lateral, em cima na linha do celular.
    - **Visual:** a barra lateral é uma pílula, com uma linha entre a conversa (curtir, comentários) e o guardar e espalhar (favoritar, compartilhar). Ícone e número têm espaço entre si: os botões com contagem crescem na altura, sem apertar o número contra o ícone.
- **Alternativas descartadas:** esconder o compartilhar no menu (é uma ação frequente); manter a moderação como botão próprio (pesa a barra só para uma pessoa).

### D96 — Chamada final da landing

- **Status:** Aprovada (28/11/2026).
- **Contexto:** a chamada final ("Seu próximo artigo começa como rascunho.") repetia o mascote com ondas das outras seções e nada reagia a quem passava. Das quatro propostas (rascunho vivo, trilha de passos, holofote, mural da comunidade), a escolhida foi o rascunho vivo com o brilho do botão do holofote.
- **Decisão:**
    - **Rascunho vivo:** ao lado do texto, um artigo de exemplo se escreve sozinho e passa por Rascunho, Aguardando revisão e Publicado (os mesmos selos do painel), com um carimbo no fim; o ciclo troca entre três títulos e o mascote "escrevendo" espia no canto. É decoração (`aria-hidden`): o texto da chamada diz tudo.
    - **Em repouso:** o quadro inicial já é o artigo inteiro e publicado. Com "reduzir movimento" ou "Pausar animações" (RF-383), fica parado nele.
    - **Botão principal:** ao passar o mouse ou focar, uma faixa de luz passa e um halo acende (`.cta-glow`).
- **Alternativas descartadas:** trilha de três passos (pede um "leva 2 minutos" que precisaria ser medido); mural da comunidade (depende de uma prop com os últimos artigos e de volume que o site ainda não tem); holofote completo com botão magnético (sutil demais no toque).

### D97 — Barra de navegação no celular

- **Status:** Aprovada (29/11/2026).
- **Contexto:** o DESIGN prevê uma barra de navegação embaixo abaixo de 768 px, e as telas de celular da prancha a mostram; no site, o celular só tinha o menu ☰ e os botões do cabeçalho.
- **Decisão:**
    - **Visual:** a barra flutua acima da borda da tela, em pílula, com efeito de vidro (fundo translúcido com desfoque); sem suporte a desfoque no navegador, o fundo fica sólido.
    - **Itens, na ordem de uso:** Início (lista de artigos), Buscar, Escrever e, com conta, Avisos, Meus artigos, Favoritos, Configurações e, para a administradora, o painel; sem conta, Entrar. Ícone com rótulo; a página atual fica marcada (`aria-current`).
    - **"Mais":** cabem cinco lugares. Com mais destinos, os quatro primeiros ficam na barra e o quinto vira "Mais" (⋯), que abre o resto numa folha que sobe de baixo; numa página que está lá dentro, o "Mais" fica marcado. Sem conta, os quatro itens cabem e o "Mais" não aparece.
    - **Onde aparece:** nas páginas públicas (artigos, perfil, favoritos, avisos, meus artigos, configurações). Fica fora da busca (os filtros abrem embaixo), das políticas, das páginas de erro, da leitura (que tem as próprias ações), do editor, do painel, da landing e das telas de entrar e criar conta, como na prancha.
    - **Cabeçalho no celular:** com a barra, "Escrever" sai do cabeçalho; quem entrou fica com o sino e o avatar (sem a lupa e o ☰), e o visitante com a lupa e o ☰.
    - **Sem cobrir nada:** o fim da página ganha o espaço da barra, os toasts sobem acima dela, a rolagem até um campo focado deixa folga (`scroll-padding-bottom`) e a barra respeita a área do sistema no iPhone (`viewport-fit=cover` e `safe-area-inset-bottom`).
- **Alternativas descartadas:** "Escrever" como botão central em destaque (a prancha o trata como um item comum); barra colada na borda, como na prancha (trocada pela flutuante com vidro a pedido da dona do produto); esconder a barra ao rolar (a prancha não prevê, e a navegação some quando a pessoa procura por ela).

### D98 — Ações da leitura no celular

- **Status:** Aprovada (29/11/2026).
- **Contexto:** no celular, as ações do artigo ficavam numa linha no fim do texto, longe de quem está lendo; a prancha "Leitura" no celular as põe numa barra fixa embaixo.
- **Decisão:**
    - **Barra flutuante:** abaixo de 768 px, curtir, comentários, favoritar, compartilhar e "Mais ações" ficam numa barra que flutua embaixo, com o mesmo vidro da navegação (D97), sempre à mão durante a leitura. Os botões e contagens são os mesmos da barra lateral (D95); a linha entre a conversa e o guardar e espalhar fica em pé.
    - **Entre 768 px e 1280 px**, a linha no fim do texto continua; acima disso, a barra lateral.
    - **Componente comum:** o visual da pílula de vidro saiu da navegação para `FloatingBar` (`components/ui`), usado pelas duas barras; a classe `bottom-bar` mantém toasts, foco e o fim da página acima de qualquer uma delas.
- **Alternativas descartadas:** botões retangulares em linha, como na prancha (destoaria da navegação flutuante e da barra lateral); manter só a linha no fim do texto (some da vista durante a leitura).

### D99 — Datas e horas com SSR

- **Status:** Aprovada (29/11/2026).
- **Contexto:** as datas e horas das telas (`shortDate`, `time`, `relative`, `isToday`) eram formatadas no fuso de quem executa o código. Com SSR, o servidor e o navegador escreviam textos diferentes sempre que os fusos (ou o relógio) diferiam, e o React descartava o HTML do servidor ("Hydration failed"). Nos testes de navegador aparecia porque o Pest abre o navegador em UTC e o servidor de desenvolvimento rodava em -03; em produção, o servidor em UTC e quem lê no Brasil teriam o mesmo problema.
- **Decisão:**
    - **`useDates()`** (`lib/dates.ts`): as telas usam as datas por esse hook. Até o React assumir a página, o fuso é fixo, `America/Sao_Paulo`, igual no servidor e no navegador; logo depois, o fuso de quem lê. O "há 2 horas", que depende do relógio, mostra a data curta nesse primeiro instante. Formatos próprios com `Intl` usam o `timeZone` do hook.
    - **São Paulo** porque é onde está a maior parte do público: no HTML do servidor, a hora já sai certa para a maioria.
    - **Testes contra o build:** os testes ignoram o `public/hot`, então rodam contra `public/build`, como no CI, mesmo com o `npm run dev` ligado.
    - As datas de calendário (`formatDate`, `formatShortDate`) continuam em UTC, sem depender de fuso.
- **Alternativas descartadas:** UTC no primeiro instante (hora errada no HTML para quase todo o público); mostrar datas só depois de o React assumir (texto vazio no HTML do servidor); `suppressHydrationWarning` (esconde o aviso, mas deixa a hora do servidor na tela).

### D100 — Exclusão voluntária da conta

- **Status:** Aprovada (29/11/2026).
- **Contexto:** a fatia 22 entrega a exclusão da própria conta (RF-036 a RF-065, RF-277 a RF-284), com 20 dias de carência, cancelamento ao entrar e a exclusão definitiva.
- **Decisão:**
    - **Pedido** em Configurações › Privacidade e segurança, com senha e "Entendi…". O diálogo mostra a data em que a conta sai, quantos artigos seguem no ar e quantas versões em revisão voltam a rascunho (RF-062), e leva à lixeira. A conta sai da sessão e cai em "Pedido de exclusão recebido". A administradora não pede a exclusão por aqui: é a única conta do painel. Com penalidade ativa, o pedido é recusado (RF-050).
    - **Carência:** `users.deletion_requested_at`. A regra da D92 ganha duas variações: `excludeUnavailable` (penalizada **ou** em carência) para perfil, comentários e denúncias de perfil; `excludePendingDeletion` para as contagens de curtidas, que caem na carência e voltam no cancelamento (RF-041) — na suspensão elas contam (RF-212). Os artigos seguem a regra da penalidade só: na carência ficam no ar com o nome, sem link para o perfil (RF-040).
    - **Entrar na carência** leva a "Cancelar exclusão" e nada mais (middleware próprio, antes do de penalidade, para dar para cancelar e cair na suspensão se houver, RF-048). Entrar não reinicia o prazo.
    - **Exclusão definitiva** pela rotina de hora em hora: publicados ficam só com a versão em vigor e sem autor ("autor removido", sem edição); o resto dos artigos sai com as imagens; comentários (com respostas), curtidas e favoritos saem pela ação comum `RemoveUserInteractions`, a mesma do banimento; as denúncias feitas pela conta saem, as contra o perfil e os comentários são encerradas e as contra artigos que ficam continuam abertas (os artigos perdem o autor antes de a conta sair, então o encerramento não os alcança). Conta banida na carência segue a regra do banimento.
    - **E-mails** de pedido, cancelamento e conclusão, no layout e no mailer de sempre, sem decisão de provedor (P8-01).
    - **Telas sem mascote**, como pede o DESIGN §5.3 para exclusão de conta (as pranchas mostram um; vale a regra do DESIGN).
- **Fica para a fatia 23:** apagar os registros administrativos anonimizados depois de 12 meses (RF-059, RF-060). O log de auditoria é só de inclusão e guarda rótulos com o username; anonimizá-los na exclusão definitiva (RF-058) também fica para lá.
- **Alternativas descartadas:** excluir pelo `model:prune` (apaga direto no banco, sem os eventos que encerram denúncias e apagam imagens); deixar a administradora se excluir (o site ficaria sem moderação).

### D101 — Rotinas de retenção que faltavam

- **Status:** Aprovada (29/11/2026).
- **Contexto:** a fatia 23 cobre a tabela de retenção (REQUIREMENTS.md §2.23). Já tinham rotina e teste: carência da exclusão, contas banidas e nunca verificadas, lixeira, versões substituídas, imagens sem uso, notificações, tentativas de login e jobs com falha. Faltavam três prazos.
- **Decisão:**
    - **Denúncias encerradas** saem 12 meses depois da decisão (ou do encerramento), pelo `model:prune` diário. As abertas ficam até a decisão.
    - **Troca de e-mail** não confirmada em 24 horas é cancelada por uma rotina de hora em hora: o endereço novo deixa de ficar guardado (a tela já a tratava como vencida).
    - **Auditoria de conta excluída:** quando a conta sai, por qualquer caminho, o `@username` e o nome nos rótulos viram um identificador anônimo estável (`conta-` + 8 caracteres de um HMAC do id com a chave da aplicação) (RF-057, RF-058). Os registros sobre a própria conta ganham `subject_removed_at` e saem 12 meses depois (RF-292); os de artigos que ficam no ar continuam, com a autora anonimizada, como o próprio artigo. A auditoria só aceita inclusões pelo modelo (RF-291); a anonimização e a remoção são as exceções da tabela de retenção, então vão direto à tabela (`AnonymizeRemovedAccount` e `MassPrunable`).
    - **Saída da conta com eventos:** contas banidas e nunca verificadas saíam por uma limpeza direta no banco, sem os eventos de saída, e as denúncias contra o perfil delas ficavam abertas. O `User` passa de `MassPrunable` para `Prunable`: a limpeza diária apaga uma a uma, e todo caminho de saída encerra as denúncias e anonimiza a auditoria.
    - **Testes:** `tests/Feature/RetentionTest.php` cobre os prazos novos e aponta, no cabeçalho, o teste de cada prazo da tabela.
- **Fica de fora:** backups (fase de deploy) e visualizações individuais (depois do MVP).

### D102 — Pedido de dados pessoais (LGPD)

- **Status:** Aprovada (29/11/2026).
- **Contexto:** a fatia 24 entrega o pedido de titulares (RF-384 a RF-389), que a D73 deixou para depois da moderação, quando houvesse quem atendesse. As pranchas cobrem o formulário, os erros e o "Pedido recebido"; não cobrem o atendimento no painel nem a página depois da confirmação do e-mail.
- **Decisão:**
    - **Formulário** em `/privacidade/pedido`, sem login, nas páginas de políticas: os seis tipos, nome, e-mail (mesma regra do cadastro, que exige domínio completo), detalhes de até 2.000 caracteres e a declaração de titular. Erros com o resumo "Revise N campos" que leva a cada um. Ao lado, o que se resolve na hora (Configurações, exclusão de conta, prazos da Política de privacidade). Limite de 5 envios por hora por IP. O "Ficou com alguma dúvida?" das políticas passa a levar ao formulário, como na prancha.
    - **Protocolo** `LGPD-<ano>-<id com 4 dígitos>` e e-mail com link assinado válido por 24 horas. A página do pedido mostra o protocolo (com copiar) e as etapas; depois da confirmação, a mesma página mostra a análise com a data da resposta (15 dias).
    - **Atendimento no painel** em "Pedidos de dados", no padrão de "Contestações": só os confirmados, do mais antigo para o mais novo, com o prazo e o aviso de atraso; a resposta é um texto que vai por e-mail. A auditoria registra a resposta pelo protocolo e o tipo, sem nome nem e-mail de quem pediu. A cópia dos dados em arquivo, quando pedida, segue com a resposta escrita; gerá-la automaticamente fica para depois.
    - **Retenção** (nova na tabela §2.23): sem confirmação em 24 horas, o pedido sai; respondido, sai 12 meses depois da resposta, como as denúncias.
- **Alternativas descartadas:** exigir login (quem tem a conta suspensa ou perdeu o acesso não conseguiria pedir); manter só o e-mail de privacidade (sem protocolo nem prazo controlado).

### D103 — Páginas de erro e mensagens de validação

- **Status:** Aprovada (29/11/2026).
- **Contexto:** só a 404 tinha página própria; os outros erros caíam na página padrão do Laravel, que com `APP_DEBUG` ligado mostra o código. As mensagens de validação em português traduziam só 8 nomes de campo, e o resto saía cru ("O campo cover_alt é obrigatório").
- **Decisão:**
    - **403, 429 e 500** viram uma página do site (`errors/error`), no desenho da 404, com o mascote do DESIGN §5.3 ("dormindo" no 500; "pensativo" no 403 e "esperando" no 429, que o DESIGN não define). Em desenvolvimento, o 500 continua com os detalhes do Laravel; com `APP_DEBUG` desligado, nenhum detalhe aparece. Pedidos JSON e de imagens continuam com a resposta curta.
    - **419** (sessão expirada): volta para a página com um aviso, sem perder o lugar, como recomenda o Inertia.
    - **503** (manutenção): página simples em Blade, nos dois temas e sem JavaScript, porque a manutenção responde antes da sessão e do Inertia.
    - **Validação:** todo campo validado tem nome legível em português e inglês (`validation.attributes`), com um teste que falha quando um campo novo fica sem nome.
- **Alternativas descartadas:** página Inertia para o 503 (precisaria da sessão e dos dados compartilhados, que não existem nesse momento); página para o 419 (a pessoa perderia o que estava fazendo).

### D104 — Rodapé com o mascote que reage

- **Status:** Substituída pela D105 (30/11/2026).
- **Contexto:** o rodapé tinha logo, texto, três links de políticas e as listas de tema e idioma. Entre as ideias propostas, a escolhida foi "Mascote que reage", sem a troca de tema e idioma no rodapé e com mais movimento.
- **Decisão:**
    - **Rodapé** (`site-footer.tsx`, nas páginas públicas, na leitura e na apresentação): um balão com a fala do mascote, os links em três grupos (Ler: Artigos, Buscar; Escrever: Meus artigos ou Criar conta, Como funciona a revisão; Políticas: Termos, Privacidade, Pedido de dados) e "Começar a escrever". O mascote muda de pose (lendo, procurando, escrevendo, pensativo, comemorando) e o balão muda de fala com o link sob o mouse ou com o foco; ao sair do rodapé, volta ao descanso. "Começar a escrever" comemora com confete ao receber o mouse ou o foco. A navegação não espera a animação. Embaixo, a logo e o texto sobre o site.
    - **Acessibilidade:** o mascote é decorativo e o balão não é anunciado a cada troca (seria ruído para quem usa leitor de tela). O flutuar para com "Pausar animações", e o confete some nesse modo; "reduzir movimento" encurta tudo.
    - **Tema e idioma** saem do rodapé. No celular continuam ao alcance: no menu ☰ do cabeçalho do site, no cabeçalho da apresentação, no cabeçalho da leitura para visitante e, para quem entrou, em Configurações > Aparência. As listas `LanguageSelect` e `ThemeSelect`, sem outro uso, saem do código.
- **Alternativas descartadas:** balão como região `aria-live` (anunciaria uma frase a cada link percorrido); confete no clique (a página troca antes de a animação aparecer).

### D105 — Rodapé com a marca, os links e a linha da publicação

- **Status:** Aprovada (30/11/2026). Substitui a D104.
- **Contexto:** depois de ver o rodapé do mascote, a escolha passou a ser a junção de duas ideias da prancha de rodapés: a faixa com a marca e os links ("Rio de artigos") e a "Linha da publicação".
- **Decisão:**
    - **Em cima:** a logo com a tagline e os links numa linha: Artigos, Escrever (editor para quem entrou, cadastro para visitante), Termos, Conteúdo, Privacidade e Pedido de dados. No celular, os links quebram embaixo da logo.
    - **Embaixo:** a linha da publicação, uma lista em ordem com Rascunho, Revisão e Publicado e o que acontece em cada parada. Um documento viaja pela linha em ciclo de 6 s e cada parada acende na cor do seu selo (lavanda, amarelo e menta). As paradas ficam no começo, no meio e no fim da linha, também no celular (na prancha, a do meio saía do lugar).
    - **Movimento:** decorativo e contínuo, por isso para com "Pausar animações"; com "reduzir movimento", fica parado. O documento e a linha que cresce ficam fora do leitor de tela; a lista é lida normalmente.
    - **Tema e idioma** continuam fora do rodapé, como na D104. Sai o texto sobre o site, que o cabeçalho e a apresentação já contam.
- **Alternativas descartadas:** manter o mascote junto (o rodapé ficaria com três assuntos); a linha sem animação (a pessoa pediu os dois desenhos como estão).

### D106 — Provedor de e-mail: Resend, no plano gratuito

- **Status:** Aprovada (30/11/2026).
- **Contexto:** p8-01. Comparação pelos critérios da D71, com preços conferidos em novembro de 2026: Resend, Amazon SES, Cloudflare Email Service, Postmark e Mailgun. O volume esperado no começo é de centenas a poucos milhares de e-mails por mês (confirmação de conta, senha, decisões da revisão, penalidades, exclusão de conta e pedidos de dados). Foi pedido manter o MVP no gratuito.
- **Decisão:**
    - **Provedor:** Resend, no plano gratuito (3.000 e-mails por mês, até 100 por dia), com o domínio na região de São Paulo (`sa-east-1`). Driver nativo do Laravel (`MAIL_MAILER=resend`, pacote `resend/resend-php`, licença MIT).
    - **Sempre no gratuito durante o MVP:** nenhum plano pago, IP dedicado ou provedor reserva pago. Passar disso pede uma decisão nova.
    - **Sem provedor reserva:** a D71 previa o `failover` com um reserva e o `log` no fim. Não há reserva gratuito que valha (o SES só dá créditos de entrada), e cair no `log` jogaria o e-mail fora. Então o mailer é só o Resend: um envio que falha fica nos jobs com falha por 7 dias (D67) e volta com `queue:retry`, inclusive se o limite diário estourar.
    - **Avisos de bounce e reclamação:** o webhook `POST /webhooks/mail/resend` confere a assinatura (padrão Svix, até 5 minutos de diferença) e traduz bounce definitivo e reclamação para `EmailBounced` e `EmailComplained` (p6-17). Bounce temporário e os outros avisos são aceitos e ignorados.
    - **LGPD:** os e-mails saem de São Paulo, mas os registros de envio ficam nos Estados Unidos. A Política de privacidade nomeia o Resend como operador e diz onde ficam os registros.
    - **Domínio:** SPF, DKIM e DMARC no DNS antes do primeiro envio real (P8-12, passo a passo em `DEPLOY.md`).
- **Alternativas descartadas:** Amazon SES (dados no Brasil e mais barato por e-mail, mas sem plano gratuito, com conta limitada até a liberação e avisos pelo SNS); Cloudflare Email Service (em beta e exige o Workers Paid); Postmark e Mailgun (gratuito de 100 e-mails, por mês ou por dia, e sem envio do Brasil); Brevo (sem driver nativo do Laravel).
- **Riscos:** o limite de 100 por dia pode estourar num pico de cadastros; os e-mails desse dia saem no seguinte pelo `queue:retry`. A conta do Resend é um ponto único de falha do e-mail.

### D107 — Backup e restauração

- **Status:** Aprovada (30/11/2026).
- **Contexto:** p8-05, pela D55. Tudo no gratuito do MVP: o R2 da segunda conta do Cloudflare e o e-mail do Resend (D106) só para falhas.
- **Decisão:**
    - **Banco:** `spatie/laravel-backup` (licença MIT) copia só o banco, todo dia entre 1h e 3h em Brasília, num zip cifrado com AES-256 (`BACKUP_ARCHIVE_PASSWORD`), conferido depois de gravado. Ficam 7 cópias diárias e 4 semanais. O código vem do repositório e não entra no backup.
    - **Destino:** disco `r2-backups`, bucket privado de outra conta do Cloudflare, com credencial só dele (D55). Uma regra de bloqueio do R2 (bucket lock) no prefixo do banco impede apagar as cópias da última semana, mesmo com a credencial vazada. No desenvolvimento e nos testes, a pasta local `storage/app/backups`.
    - **Imagens:** `media:backup` copia o bucket de imagens para a pasta `imagens/` do bucket de backups: copia o que é novo ou mudou e mantém por 35 dias (a idade da cópia mais antiga do banco) o que sumiu da origem, para um banco restaurado achar as imagens que referencia. O prefixo das imagens fica fora do bloqueio, porque uma foto de perfil trocada sobrescreve a cópia.
    - **Restauração:** `backup:restore` baixa o backup (o mais recente ou o indicado), abre com a senha e importa pelo cliente do MariaDB, com a senha do banco num arquivo temporário. Restaurando o banco da aplicação, roda em seguida as mesmas rotinas de retenção do agendador (RF-375). O roteiro, com as imagens e a reaplicação dos pedidos de exclusão (RF-376), está no `DEPLOY.md`.
    - **Avisos:** e-mail só para backup que falhou, cópia atrasada (mais de um dia) ou limpeza que falhou. Um e-mail por dia de sucesso gastaria o limite gratuito (D106).
    - **Testes:** a suíte `tests/Backup` faz o dump de verdade, restaura e confere os dados e a retenção; como o dump sai por outra conexão, ela migra o banco a cada teste, como a da busca (D85). O CI instala o cliente do MariaDB.
- **Alternativas descartadas:** backup dos arquivos da aplicação (o código está no repositório e as imagens no R2); zip sem senha (o bucket guarda nome e e-mail das pessoas); restaurar à mão com `unzip` e `mariadb` (passos esquecidos, sobretudo a retenção depois); bloquear também as imagens (impediria atualizar a foto de perfil na cópia).
- **Riscos:** perder a `BACKUP_ARCHIVE_PASSWORD` torna os backups inúteis; por isso ela fica também fora do servidor. A restauração em produção só é testada depois do deploy (p8-05 em aberto até lá).

### D108 — Botões, mascotes e topos no celular

- **Status:** Aprovada (30/11/2026).
- **Contexto:** testando no celular, os mascotes variavam de 88 a 280 px de tela para tela, os botões de ação ora ocupavam a largura toda, ora eram pequenos e centralizados, e o topo da listagem de artigos, num cartão com margens, cortava a órbita do mascote.
- **Decisão:**
    - **Mascotes:** abaixo do `sm` (640 px), todo mascote de corpo inteiro tem 120 px, o tamanho do palco das telas de conta, qualquer que seja o do computador. A órbita usa a geometria do palco pequeno e as ondas passam a 150, 200 e 250 px. O rosto (abaixo de 96 px) é um ícone e não muda. No computador, nada muda.
    - **Botões de ação:** o componente `ActionRow` empilha os botões de uma tela ou estado vazio no celular, cada um com a largura toda e 48 px de altura, o principal primeiro; do `sm` em diante, ficam lado a lado no tamanho do texto. Usado nas aberturas da apresentação e da listagem, nos estados vazios (inclusive o `EmptyState` do painel), nas páginas de erro, em Meus artigos e na chamada final.
    - **Topos:** no celular, a abertura da listagem fica sem o cartão e sem o fundo pontilhado, como a da apresentação.
    - **Teste:** `ResponsiveTest` confere, no celular, que os mascotes à vista medem 120 px e que os botões de ação ocupam a largura toda.
- **Fora:** botões dentro de listas (ações de cada artigo em Meus artigos) e botões de formulário, que já seguiam a prancha.

### D109 — Cabeçalho da apresentação em barra flutuante

- **Status:** Aprovada (04/12/2026).
- **Contexto:** o protótipo "Navbar he4rt ink — redesign" (canvas de design) redesenhou o cabeçalho da apresentação: barra flutuante, a seção em leitura marcada e microanimações. No celular e no tablet, as seções não apareciam em lugar nenhum (só acima de 1180 px).
- **Decisão:**
    - **Barra:** flutuante, a 12 px do topo, translúcida (`surface` a 80% com desfoque), `rounded-inner`, borda lavanda leve. Links, ferramentas e "Entrar" ganham a pílula lavanda translúcida no hover e afundam um pouco ao clicar; os ícones de tema, idioma e pausa inclinam no hover; o idioma mostra o globo. Tudo com os tokens, nos dois temas, em vez dos hex do protótipo (que só tinha o escuro).
    - **Seção em leitura:** marcada pela rolagem (`useActiveSection`, com IntersectionObserver) com `aria-current="location"` e uma estrelinha lavanda que entra girando. Na abertura, nenhuma.
    - **"Escrever":** sobe 3 px sobre uma base sólida mais escura e a caneta inclina, no lugar do brilho `shadow-primary`. O sino balança no hover; o avatar ganha um anel lavanda.
    - **Menu (abaixo de 1180 px):** botão ☰ que abre um painel logo abaixo da barra, com as seções, ladrilhos de tema, idioma e pausa e, para visitante, "Entrar". "Ler artigos" saiu da barra e do menu. Como escurece a página, é um diálogo modal (Radix), como os outros menus e folhas que abrem por cima: prende o foco e fecha com Esc, ao tocar fora, ao escolher uma seção e ao alargar a janela, devolvendo o foco ao botão ☰.
    - **Movimento:** as animações novas (`star-pop`, `bell-ring`, `menu-drop`, `fade-in`) são curtas e disparadas por interação; o "reduzir movimento" as zera pelo bloco base. O `icon-swap` passa a `backwards`, para o hover poder inclinar o ícone depois que ele entra.
- **Diferenças do protótipo:** o foco segue o anel lavanda do DESIGN §2.8, e não o amarelo; as ferramentas ficam redondas (D74, D76); o botão de idioma não tem a setinha, porque alterna entre dois idiomas e não abre menu; o de animações continua com pausar e retomar, porque o lucide não tem o ícone de brilho riscado; no celular, o avatar fica na barra (com o menu da conta e "Sair"), em vez da linha "Sua conta" do painel.

### D110 — Barra flutuante em todos os cabeçalhos do site

- **Status:** Aprovada (04/12/2026).
- **Contexto:** depois da D109, o cabeçalho da apresentação ficou diferente dos das páginas públicas e da leitura.
- **Decisão:**
    - **Peças comuns:** a barra flutuante (`HeaderBar`), os estilos de links, ferramentas, "Escrever", sino e avatar (`header-bar.tsx`) e o menu do celular (`header-menu.tsx`: estado, botão ☰ e painel) saem do cabeçalho da apresentação e passam a ser usados pelos três cabeçalhos.
    - **Páginas públicas (e Configurações):** o cabeçalho passa a ficar preso ao topo, na barra flutuante. "Artigos", quando é a página atual, ganha a estrelinha no lugar do fundo `surface-selected` (revisa o DESIGN §8.2 nesse ponto; `aria-current="page"` continua). No celular, o menu lateral (`Sheet`) dá lugar ao painel que desce da barra, com "Artigos", tema, idioma e "Entrar". As regras da barra de baixo (D97) não mudam.
    - **Leitura:** a mesma barra, ainda discreta (volta aos artigos, sumário, busca, tema, idioma, sino e conta); a barra do quanto já foi lido fica na borda de baixo dela. O sumário no celular continua abrindo por baixo.
- **Fora:** o painel da administração, as telas de entrar e criar conta e o editor, que têm cabeçalhos com outra função (DESIGN §8.1).

### D111 — Editor com prévia lado a lado

- **Status:** Aprovada (04/12/2026).
- **Contexto:** a prancha "Editor · imersiva + prévia lado a lado" junta a escrita imersiva com a prévia ao lado. Até aqui, a prévia era outra página (D80), e a barra de formatação e os detalhes ocupavam o topo e uma coluna fixa.
- **Decisão:**
    - **Modos:** o cabeçalho do editor ganha o seletor "Escrever / Lado a lado / Prévia", lembrado entre as visitas. "Lado a lado" só existe a partir de 1280 px; abaixo disso, quem estava nele volta a escrever. No celular, o seletor vira um botão que alterna entre escrever e a prévia.
    - **Prévia vinda do servidor:** a prévia continua sendo o HTML do `ArticleRenderer` (D80), igual à página pública. Depois de cada salvamento automático, o editor pede `GET /articles/{id}/draft/preview`, que devolve em JSON o mesmo `ArticlePage` da página de prévia. Nada é montado no navegador. O custo é a prévia andar um pouco atrás da digitação (a pausa do salvamento mais a resposta) e só aparecer depois do primeiro salvamento (D82).
    - **Acompanha o cursor:** só para essa rota, o renderizador marca cada bloco de primeiro nível com a posição dele no documento (`data-block`). O editor sabe em que bloco está o cursor, e a prévia marca esse bloco com um fundo amarelo-claro e o traz à vista. Sem a marcação, o HTML é o mesmo, e a página pública não muda.
    - **Lado a lado, a prévia é uma coluna estreita:** capa, categoria, título, autoria, "Neste artigo" (o sumário, recolhido), o texto e as tags, na largura de computador ou de celular. Sozinha, a prévia é o próprio `ArticleView` da página pública.
    - **Barra de formatação flutuante:** fica embaixo do texto, numa pílula, com o tipo de bloco, negrito, itálico, código, link, lista, citação e imagem. Lista numerada, bloco de código, tabela, separador, alinhamento, cores, desfazer e refazer abrem em "Mais", por cima. No celular, a pílula fica presa à borda de baixo e rola de lado.
    - **Trilho de detalhes:** a coluna fixa com o que falta, os detalhes e as contagens dá lugar a um trilho à direita (Envio com "x/y", Categoria, Capa, Idioma, Tags e Abrir). Cada atalho abre o painel de detalhes, o mesmo de antes, e leva o foco ao campo. As contagens de caracteres e de imagens (RF-070, RF-078, RF-080) ficam nesse painel; o cabeçalho mostra só palavras e tempo de leitura. No celular, os detalhes continuam na folha de baixo.
    - **A página de prévia continua** (`/articles/{id}/preview`, RF-072): é para onde leva "Meus artigos" e de onde também se envia.
- **Revisa:** a D80 no ponto da prévia (agora também dentro do editor) e o DESIGN §7.4 (barra e detalhes).
- **Diferenças do protótipo:** as cores saem dos tokens, então o editor funciona também no tema claro; o seletor de modo é o `SegmentedControl` do design system; a linha do "Neste artigo" mostra o número de seções que o sumário tem.

### D112 — Capa em cima do título na leitura

- **Status:** Aprovada (04/12/2026).
- **Contexto:** com a D111, a prévia lado a lado mostra a capa em cima da categoria e do título. A prévia sozinha e a página pública, que usam o `ArticleView`, tinham a capa entre o cabeçalho e o texto, na largura da página. O mesmo artigo aparecia de dois jeitos.
- **Decisão:** o `ArticleView` mostra a capa em cima de tudo, na largura do texto, alinhada com o cabeçalho logo abaixo. O sumário continua como estava (D83): numa coluna presa ao lado do texto em telas largas e, abaixo disso, no botão da barra de leitura, que abre por baixo. Prévia e página pública continuam o mesmo componente (p4-06).
- **Revisa:** a D83 na posição e na largura da capa.

### D113 — Revisão com o topo da leitura, select do design system e ajustes da WCAG

- **Status:** Aprovada (04/12/2026).
- **Contexto:** a revisão da administração montava o próprio topo: o título vinha antes da capa e não mostrava quem escreveu. A prévia ao lado do editor também repetia o topo à mão. Com isso, quem modera não via o artigo como ele vai ao ar, como combinado na D112. Os 13 selects do app usavam a seta do navegador e três alturas diferentes. Alguns usavam `rounded-xl` em vez da pílula (D76) e outros a borda `border`, que não chega a 3:1 (WCAG 1.4.11).
- **Decisão:**
    - O topo do artigo (capa, categoria, tempo de leitura, título e autoria) e a lista de tags viram `ArticleHeader` e `ArticleTags`. A leitura, a prévia, a prévia ao lado e a revisão usam os mesmos componentes. A revisão troca o tempo de leitura pelos dados que já mostrava (idioma, minutos e palavras), usa `h2` e mostra as tags sem link.
    - Todos os selects passam a ser o `NativeSelect` (DESIGN §7.3). O controle continua nativo, pelo leitor de tela e pelo teclado do celular.
    - Ajustes da WCAG 2.2 AA:
        - O rótulo do botão de idioma no trilho do editor começa pelo texto visível (2.5.3).
        - A escolha entre computador e celular na prévia ao lado passa a ser o `SegmentedControl`, com rádios de verdade e o nome no `title` (4.1.2).
        - A rolagem da prévia e do sumário respeita `prefers-reduced-motion` (2.3.3).
        - O cursor do editor não fica escondido sob as barras fixas (2.4.11).
        - Uma falha da prévia é anunciada ao leitor de tela (4.1.3).
- **Revisa:** a D111 na prévia ao lado, que agora usa o mesmo topo da leitura.

### D114 — Troca de tema na barra do editor

- **Status:** Aprovada (04/12/2026).
- **Contexto:** o editor tem barra própria, sem o cabeçalho do site, e não tinha como trocar o tema. Isso também ajuda quem escreve a conferir na prévia como o artigo fica no outro tema.
- **Decisão:**
    - O botão de tema (`ThemeToggle`, o mesmo dos outros cabeçalhos) fica na barra de cima do editor, à direita, antes de "Enviar para revisão".
    - Não fica no trilho, que é a navegação dos detalhes do artigo e some abaixo de `lg`.
    - Para caber no celular, o selo "Rascunho", que no editor é sempre o mesmo, aparece só a partir de `lg`. Com isso, a barra cabe em 320 px (WCAG 1.4.10), o que antes não acontecia.

### D115 — Menu da conta como folha de papel

- **Status:** Aprovada (04/12/2026).
- **Contexto:** o menu da conta era o dropdown padrão, sem a cara do produto. O redesenho da navbar (canvas "Navbar he4rt ink — redesign", ideia 2) propôs uma folha de papel com a ponta dobrada.
- **Decisão:**
    - O conteúdo do menu é uma folha: a ponta de cima, à direita, é dobrada em lavanda e a folha fica levemente inclinada (só com `prefers-reduced-motion: no-preference`). As divisórias são tracejadas e a sombra fica embaixo.
    - No topo, o avatar com anel, o nome com marca-texto amarelo (a cor `amarelo` da paleta do editor, que já tem as duas variações de tema) e o e-mail.
    - Os itens têm 44 px de altura e ícones em lavanda, que balançam ao passar o mouse ou ao receber o foco.
    - A página atual fica marcada com fundo `surface-selected`, uma estrela e `aria-current="page"`. "Sair" vem em lavanda.
    - O avatar ganha um anel enquanto o menu está aberto.
    - A folha segue o tema com os tokens: creme (`bg`) no claro e `surface-elevated` no escuro. O protótipo deixava a folha sempre creme, mas isso exigiria cores fixas fora dos tokens (D60). A ponta dobrada usa o pastel lavanda, que é igual nos dois temas.

### D116 — Abertura da listagem com a vitrine de categorias

- **Status:** Aprovada (04/12/2026).
- **Contexto:** a abertura de `/artigos` era um cartão com o texto à esquerda e o mascote em órbita à direita. O redesenho da navbar (canvas "Navbar he4rt ink — redesign", "Hero · 2 · Vitrine de categorias") propôs o texto centralizado e as categorias como cartões em leque.
- **Decisão:**
    - O selo, o título com o marca-texto, o texto e as duas ações ficam centralizados, sem o cartão de fundo, sobre a grade de pontos.
    - Embaixo, o mascote `lendo` fica em cima de um leque com as seis primeiras categorias, em cartões pastel com o contorno `pastel-lavender-fg`. Mais perto do centro, o cartão fica mais alto e com outro giro.
    - Cada cartão é um link para os artigos da categoria e mantém a ordem e os filtros atuais, como os chips. Ao passar o mouse ou receber o foco, o cartão sobe e fica reto; com movimento reduzido, a troca não é animada.
    - As outras categorias continuam nos chips da listagem.
    - Abaixo de 1280 px, onde os seis não cabem, o leque rola de lado, com respiro em cima e embaixo para os cartões girados não serem cortados.
- **Revisa:** a abertura da listagem da D108 (o cartão e o mascote `apresentando` em órbita).

### D117 — Abertura da página inicial em faixas coladas

- **Status:** Aprovada (04/12/2026).
- **Contexto:** a abertura da página inicial tinha o título com palavras que se revezavam e o mascote `apresentando` em órbita. O redesenho da navbar (canvas "Navbar he4rt ink — redesign", "Hero da landing · 3 · Colagem de etiquetas") propôs um título fixo em faixas pastel coladas e uma colagem ao lado.
- **Decisão:**
    - O título é "Escreva / o que construiu. / A gente revisa, / a comunidade lê.", com as três últimas linhas em faixas lavanda, amarela e menta, levemente giradas e com um pedaço de fita. O título é texto de verdade, lido como uma frase só; as fitas são decorativas. As palavras que se revezavam (`.flip-words`) saem, e com elas o título só para leitores de tela.
    - Ao lado, a colagem: duas folhas de rascunho, o mascote `escrevendo`, o selo "Revisado", até três etiquetas com as primeiras categorias (nas cores delas) e o aviso "Rascunho salvo". É toda decorativa (`aria-hidden`); sem categorias, ficam só as outras peças.
    - Selo, textos e ações continuam os mesmos, assim como a faixa de categorias embaixo.
    - A colagem é medida em `em`, então encolhe inteira no celular e entre 1024 e 1280 px, onde fica ao lado do título. Por isso, nela, o mascote acompanha a cena em vez de ter os 120 px de sempre no celular (D108).
    - Cores só dos tokens (D60): faixas, folhas e etiquetas usam os pastéis e `brand-paper`, iguais nos dois temas; o contorno é `pastel-lavender-fg`.
    - As faixas rolantes (categorias e artigos) repetem o conteúdo dentro de cada metade até cobrir a largura da tela. Antes, com poucas categorias numa tela larga, sobrava um vazio antes de o ciclo recomeçar. O tempo do ciclo cresce com as repetições, para a velocidade não mudar, e as cópias ficam ocultas para leitores de tela, fora do foco e somem com movimento reduzido.
- **Revisa:** a abertura da página inicial com o mascote `apresentando` em órbita.

### D118 — Perfil personalizável: cor, capa e "Seu perfil"

- **Status:** Aprovada (05/12/2026).
- **Contexto:** a ideia é deixar os comentários mais vivos, com cada pessoa reconhecível pela própria cor, e reunir num lugar só tudo o que outras pessoas veem do perfil. Hoje a cor do avatar sem foto sai do nome (sem escolha), não existe capa, e nome, username, bio e foto ficam em Configurações › Perfil, sem prévia. O desenho está no canvas "Editor de artigos he4rt ink — 3 propostas", seção "Seu perfil — capa, foto, cor e bio num lugar só".
- **Decisão:**
    - **Cor (RF-390):**
        - A pessoa escolhe uma das 7 cores pastel do design system (D60: lavanda, lilás, menta, amarelo, rosa, azul e pêssego). Fica guardada no usuário, numa coluna que pode ficar vazia.
        - Vazia, vale a cor derivada do nome, como hoje. Assim, quem já tem conta não muda de cor sem escolher.
        - O servidor aceita só as 7 opções. Elas ficam num enum compartilhado, para contas não dependerem das categorias, que hoje têm o próprio enum.
        - Onde aparece:
            - o fundo do avatar sem foto e um anel em volta do avatar, com ou sem foto;
            - a capa padrão;
            - nos comentários, as linhas que ligam as respostas a quem abriu cada ramo.
        - Os dados públicos de um autor (nome, foto e cor) saem juntos em todos os lugares que mostram o avatar.
    - **Capa (RF-391):**
        - Opcional. JPG, PNG ou WebP até 10 MB, como a foto (D77).
        - O `ImageProcessor` (D52) corrige a orientação, recorta pelo centro em 3:1 (1500 × 500) e regrava em WebP sem metadados.
        - O arquivo ganha nome novo a cada troca (`covers/<uuid>.webp`, no disco de mídia, D53). A capa anterior só é apagada depois que a nova está salva, como na foto.
        - Sem capa, aparece a cor da pessoa com a grade de pontos. A capa é decorativa: nome e bio ficam sempre em texto fora dela.
    - **"Seu perfil" (RF-026):**
        - Configurações › Perfil passa a ter capa, foto, cor, nome, username e bio, com uma prévia ao lado (embaixo, no celular). A prévia mostra o topo do perfil e um comentário, e muda enquanto a pessoa edita; nada é publicado antes de salvar.
        - E-mail, senha e segurança continuam onde estão: não são personalização.
    - **Primeiro acesso (RF-392):**
        - Depois de confirmar o e-mail, a pessoa vê uma vez a etapa "Deixe o perfil com a sua cara", com cor, foto, capa e bio. Tem "Pular por agora" e não volta a aparecer.
        - É o mesmo formulário de "Seu perfil", sem nome e username, que já vieram do cadastro: as regras não se duplicam.
        - Não fica no cadastro, porque guardar imagens de conta não confirmada abre espaço para abuso de armazenamento (RF-023 apaga essas contas em 7 dias). Além disso, deixaria mais longo o passo em que mais gente desiste.
    - **Moderação (RF-035, RF-164, RF-178, RF-187, RF-253):**
        - A capa pode ser denunciada e redefinida para o padrão, como a foto.
        - A cor não é denunciável: só existem as opções da plataforma, todas com contraste conferido.
    - **Privacidade:**
        - A Política de privacidade lista o que o perfil mostra em público ("nome, username, bio, links e foto") e passa a incluir capa e cor.
        - A nova versão entra junto com a capa. Pela RF-013, cada pessoa aceita a versão nova no próximo login.
- **Alternativas descartadas:**
    - Cor livre (qualquer hex): o contraste com o texto não seria garantido e a cor viraria mais uma coisa a moderar.
    - Escolher a cor e a foto no formulário de cadastro: os motivos estão em "Primeiro acesso".
    - Capa obrigatória: a capa padrão já deixa todo perfil completo.
    - Proporção 4:1: discreta demais no celular, onde a capa fica baixa.
- **Impacto:**
    - Requisitos: RF-025, RF-026, RF-032, RF-033, RF-035, RF-164, RF-178, RF-187, RF-253 e RF-382 mudam, e entram RF-390 a RF-392.
    - `DESIGN.md` §6.2: o avatar passa a usar a cor escolhida e ganha o anel.
    - Entrega em partes:
        1. Cor: dados, avatar com anel e escolha na tela de perfil.
        2. Capa: envio, tratamento, remoção, denúncia, moderação e nova versão da Política de privacidade.
        3. "Seu perfil" com prévia ao vivo e a etapa do primeiro acesso.
        4. Comentários com as linhas coloridas.
- **Na entrega da capa:**
    - A capa aceita no mínimo 600 × 200 px: abaixo disso, o recorte de 1500 × 500 sai borrado no topo do perfil.
    - A Política de privacidade 1.1 (provisória, como a 1.0) cita capa e cor entre os dados públicos do perfil e diz que a capa sai do armazenamento na troca, na remoção e na exclusão da conta.
    - A exclusão definitiva da conta (RF-045) passou a apagar do disco a foto e a capa. Antes, a foto ficava no armazenamento depois que a conta saía.
- **Na entrega de "Seu perfil":**
    - A etapa do primeiro acesso fica em `/welcome/profile` e substitui a tela "E-mail confirmado" só para quem ainda não passou por ela. Quem confirma o e-mail de novo, ou já passou pela etapa, continua vendo a confirmação.
    - O usuário guarda quando passou pela etapa (`profile_onboarded_at`), salvando ou pulando. Contas já confirmadas antes desta entrega ficam marcadas pela migração e não veem a etapa.
    - As regras de bio e cor ficam num trait só (`ProfileValidationRules`), usado por "Seu perfil" e pela etapa. A etapa aceita apenas esses dois campos.
    - Foto e capa continuam sendo enviadas na hora e voltam para a tela de onde saíram: a etapa ou "Seu perfil".
    - Configurações › Perfil passa a se chamar "Seu perfil" no menu.
- **Na entrega dos comentários:**
    - A conversa segue a prancha "Comentários · 4 · Trilha colorida interligada". As respostas ficam dentro do comentário respondido, em vez de uma lista com recuo.
    - Quem tem respostas ganha um tronco na própria cor, que desce do avatar. Cada resposta se liga a ele por uma curva na cor de quem foi respondido, e o tronco termina na última resposta. Entre os comentários de primeiro nível, uma linha na cor de cada um leva ao próximo.
    - No tronco fica o botão de recolher o ramo. Recolhido, o ramo vira "Mostrar N respostas", com os avatares de quem respondeu, até três. Responder abre o ramo de novo.
    - O avatar dos comentários passa a 44 px, com o anel de 3 px.
    - No tema claro, o botão de recolher usa o tom escuro da cor (`-fg`), porque o pastel não tem contraste suficiente para um controle (1.4.11). No escuro fica o pastel, como na prancha.
    - A cor já vinha com o autor de cada comentário desde a entrega da cor, e o servidor não mudou. A regra "cor escolhida ou, sem escolha, a derivada do nome" fica numa função só (`toneOf`), usada pelo avatar e pela trilha.
    - A primeira versão desta entrega (PR #89) só coloria a borda do recuo e não seguia a prancha.
- **Fora desta decisão:** ordenar os comentários por "Mais relevantes" muda a RF-140 e terá decisão própria quando o critério for definido.

### D119 — Página do artigo com o cabeçalho em grade

- **Status:** Aprovada (06/12/2026).
- **Contexto:** na leitura, capa, título, autoria e texto ficavam todos na coluna de 680 px, um embaixo do outro, sem nada que separasse o topo do texto. O canvas "Editor de artigos he4rt ink — 3 propostas", na seção "Página do artigo — mais espaço e separação real", trouxe três caminhos: A (manchete larga), B (cabeçalho em grade) e C (índice em destaque). A escolhida foi a B.
- **Decisão:**
    - **Faixa do topo:** o topo do artigo fica numa faixa da largura da tela, com fundo próprio (`surface-band`: lavanda clara no tema claro e mais fundo que a página no escuro) e uma borda embaixo.
    - **Capa:** dentro da faixa, a capa ocupa a largura da página (1200 px), continua em cima do título (D112) e mantém o 16:9.
    - **Título e autoria:** abaixo da capa ficam categoria, tempo de leitura e datas, sobre o título, que vai a até 50 px. Quem escreveu fica num cartão ao lado do título (embaixo, no celular), com o nome e o @username. O cartão não diz "Autora" nem "Autor", porque a plataforma não sabe o gênero de ninguém.
    - **Corpo:** abaixo da faixa ficam três colunas em telas largas: a barra de ações, o texto e o sumário (288 px). Abaixo de 1280 px continua como antes: a barra de ações vai para a linha embaixo do texto ou flutua no celular, e o sumário vira o botão da barra de leitura.
    - **Largura do texto:** a coluna passa de 680 para 720 px (≈ 74 caracteres com 19 px). O token é o mesmo do editor e da prévia ao lado, então escrever e ler continuam com a mesma medida (D80).
    - **Títulos do texto:** cada `h2`, menos quando abre o texto, começa com uma linha em cima. O `h2` vai a 32 px e o `h3` a 24 px, também no editor.
    - A prévia usa o mesmo `ArticleView` e ganha o mesmo topo. A prévia ao lado do editor e a revisão da administração continuam com o topo empilhado do `ArticleHeader`, porque a coluna delas é estreita.
- **Alternativas descartadas:**
    - A (manchete larga): as ações numa linha embaixo do título repetem a barra lateral que já existe e empurram o texto para baixo.
    - C (índice em destaque): o quadro de cartões do sumário antes do texto ocupa muito espaço em artigos com muitas partes e tira o sumário do lado na hora em que mais se usa.
- **Revisa:** a D112 na largura da capa, que sai da largura do texto para a largura da página; a posição dela, em cima do título, não muda.

### D120 — Blocos de código destacados no tema escuro

- **Status:** Aprovada (06/12/2026).
- **Contexto:** os blocos de código usavam o painel `brand-ink` (`#292638`), que é a mesma cor do fundo da página no tema escuro. Sem borda, o código se misturava com o texto em volta. O canvas "Editor de artigos he4rt ink — 3 propostas" trouxe, na seção "Código no tema escuro — três jeitos de destacar", três caminhos: 1 (painel mais fundo), 2 (painel fundo e paleta mais viva) e 3 (janela de editor, com números de linha e destaque de linha). A escolhida foi a 1.
- **Decisão:**
    - O fundo dos blocos vira um token próprio, `--color-code-bg`: no claro continua `#292638`, que já se destaca sobre o papel; no escuro passa a `#1E1A2B`, o mesmo tom da faixa do topo da leitura (D119).
    - No escuro, o bloco ganha borda lavanda translúcida e sombra, e a barra com a linguagem e o "Copiar" fica um pouco mais clara que o código.
    - As cores do código continuam os pastéis do design system. Sobre o fundo mais escuro, o contraste delas só aumenta.
    - Vale para o editor, a prévia e a leitura, que usam o mesmo `.article-body` (D80).
- **Alternativas descartadas:**
    - 2 (paleta mais viva): cores próprias do código, fora da paleta do design system, para um problema que o fundo já resolve.
    - 3 (janela de editor): números de linha e destaque de linha pedem marcação nova no editor e no servidor.

### D121 — Proteção de conta: limites, senha na troca de e-mail e 2FA na moderação

- **Status:** Aprovada (06/12/2026).
- **Contexto:** a revisão de segurança achou quatro pontos na proteção de conta. O cadastro não tinha limite por rede, então um mesmo IP podia criar contas em série e disparar e-mails de verificação. A confirmação de senha, que libera as ações sensíveis, aceitava tentativas sem limite. A troca de e-mail só pedia a sessão aberta: quem pegasse uma sessão esquecida mudava o e-mail e, depois, a senha. E a moderação de comentários ficava fora do 2FA do painel (D84), mesmo sendo uma ação de administrador.
- **Decisão:**
    - O `ThrottleAuthByIp` passa a limitar o cadastro a 5 contas por hora por IP e a confirmação de senha a 6 tentativas por minuto. A resposta volta ao formulário com o erro no campo (`email` no cadastro, `password` na confirmação) e o tempo de espera em minutos.
    - A troca de e-mail pede a senha atual (`current_password`). Sem ela, ou com ela errada, nada muda e nenhum e-mail sai.
    - A moderação de comentário passa a usar o mesmo `EnsureTwoFactorConfirmed` do painel, além de `can:access-admin` e de um limite de 30 por minuto. Enquanto `auth.admin_two_factor` estiver desligado, nada muda para o administrador; quando ligar, a moderação pede o 2FA como o resto do painel.
- **Alternativas descartadas:**
    - Limite por e-mail no cadastro: o e-mail é novo a cada tentativa, então só o IP segura a série.
    - Pedir a senha só na confirmação do novo e-mail: o link vai para o endereço novo, que é justamente o de quem tomou a sessão.

### D122 — Endurecimento: CSP obrigatória, histórico criptografado, usuário compartilhado e código colorido

- **Status:** Aprovada (06/12/2026).
- **Contexto:** a revisão de segurança deixou quatro pontos de defesa em profundidade. A CSP estava só em modo de relatório (D93) e não bloqueava nada. O estado das páginas ficava aberto no histórico do navegador, e o botão voltar, depois de sair, ainda mostrava as telas da conta. Toda página levava o modelo `User` inteiro, então um campo novo chegava ao navegador sem ninguém decidir. E o HTML do `tempest/highlight` entrava no artigo sem conferência.
- **Decisão:**
    - A CSP passa a ser obrigatória (`Content-Security-Policy`), com as mesmas regras de antes. `CSP_REPORT_ONLY=true` volta ao modo só de relatório numa emergência, sem mudar o código.
    - O Inertia criptografa o histórico (`inertia.history.encrypt`, ligado por padrão). Sair da conta, pelo "Sair" ou pelo "Manter a exclusão e sair", manda a próxima página descartar o histórico (`Inertia::clearHistory()`).
    - `auth.user` sai do `SessionUser`, uma lista fechada: id, nome, username, e-mail, foto, cor, verificação do e-mail e se é administradora.
    - O bloco de código só usa o HTML da biblioteca quando a linguagem está na lista do editor e o resultado tem só `<span class="…">`. Fora disso, o código sai sem cor, só escapado. Um teste passa código hostil por todas as linguagens da lista.
- **Alternativas descartadas:**
    - Esconder campos com `#[Hidden]` no modelo: protege só o que alguém lembrou de esconder; a lista fechada protege por padrão.
    - Trocar a biblioteca de cor do código: ela escapa bem hoje; o filtro só garante que continue assim depois de uma atualização.

### D123 — Correções menores da revisão de segurança

- **Status:** Aprovada (06/12/2026).
- **Contexto:** a revisão de segurança deixou cinco pontos de risco baixo: memória, links de imagem, uma política que quebrava, arquivos apagados cedo demais e uma edição que escapava da regra de visibilidade.
- **Decisão:**
    - **Foto de perfil:** toda leitura de imagem do `ImageProcessor` passa por um só método, que reserva a memória da maior imagem aceita. A foto de perfil era a única que não reservava.
    - **Imagens privadas no R2:** rascunho, versão pendente e artigo fora do ar ganham uma URL assinada de 5 minutos, contados do pedido, e o redirecionamento sai com `no-store`. As públicas continuam com a janela de uma hora da D53, que aproveita o cache.
    - **Comentário em artigo na lixeira:** a política de apagar busca a autora do artigo mesmo na lixeira; quem não pode apagar recebe 403 em vez de erro 500.
    - **Arquivos das imagens:** saem só depois de o banco gravar (`DB::afterCommit`). Se a transação for desfeita, a imagem continua inteira.
    - **Editar comentário:** como comentar, curtir e denunciar, só vale com o artigo à vista do público (RF-352). Fora do ar, a edição é recusada com a mesma mensagem de quem tenta comentar.
- **Alternativas descartadas:**
    - Entregar as imagens privadas pela própria aplicação, sem URL assinada: cada imagem passaria pelo PHP, para um risco que o prazo curto já resolve.
    - Apagar os arquivos por uma tarefa na fila: o `afterCommit` resolve sem mais uma peça para acompanhar.

### D124 — Skill de UI/UX para revisar interfaces

- **Status:** Aprovada (07/12/2026).
- **Contexto:** a skill [UI UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) (licença MIT) reúne 141 regras de UX, acessibilidade e responsividade, guias por stack (React, Laravel, Tailwind) e checklists de entrega. Ela também gera design systems inteiros, com paleta, fontes e tokens próprios, o que conflita com o design system do he4rt ink (DESIGN.md, D80 a D120).
- **Decisão:**
    - Entra só a skill principal, `ui-ux-pro-max`, versão 2.15.0 (commit `10c9400`), em `.claude/skills/`, versionada no repositório: vale em toda sessão, local ou na nuvem, e para quem clonar o projeto. São 3,5 MB, sem os testes internos do script.
    - O script de busca usa só a biblioteca padrão do Python e não acessa a rede.
    - O `AGENTS.md` limita o uso: a skill revisa acessibilidade, interação e qualidade; paleta, fontes, estilo e tokens continuam no DESIGN.md. Fica proibido o modo que gera e grava design system (`--design-system`, `--persist`, `--force`).
    - Os arquivos ficam como vieram: o formatador e o lint ignoram `.claude/skills/`. Para atualizar, copia-se a pasta de novo de uma versão publicada e a versão é anotada aqui.
- **Alternativas descartadas:**
    - Instalar como plugin do Claude Code: vale só na máquina de quem instala e não chega às sessões na nuvem.
    - As outras seis skills do pacote (logo, marca, banners, slides, estilos e design system): geram material visual fora do design system, e algumas chamam serviços externos.

### D125 — Leitura no celular: alvos de toque, sumário e data

- **Status:** Aprovada (07/12/2026).
- **Contexto:** a revisão de UX da página do artigo achou três pontos no celular. As ações dos comentários (curtir, responder, "Mais ações", recolher a conversa), o avatar e o logo do cabeçalho têm de 30 a 40 px, abaixo dos 44 px de alvo de toque. O sumário só marcava um título quando ele encostava no cabeçalho, então a seção já em leitura no alto da tela ficava sem marca. E a linha "Publicado em … · Atualizado em …" quebrava no meio de uma data.
- **Decisão:**
    - **Alvo de toque:** a classe `touch-target` cria, só em tela de toque (`pointer: coarse`), uma área invisível de no mínimo 44×44 px em volta do controle, sem mudar o desenho nem o espaçamento. Vale para as ações do comentário, o avatar, o logo e as ferramentas do cabeçalho. O controle precisa estar posicionado.
    - **Sumário:** a linha que decide o título atual fica a um terço da altura da tela, nunca acima do cabeçalho (120 px).
    - **Data:** cada data é uma peça que não quebra. No celular, a atualização vai para a linha de baixo, sem o ponto separador.
- **Alternativas descartadas:**
    - Aumentar os botões para 44 px: os comentários ficariam mais altos e o desenho do D118 mudaria, por um ganho que a área invisível já entrega.
    - Marcar o sumário pelo `IntersectionObserver`: troca a conta simples de hoje por outra peça, sem resolver melhor o caso.

### D126 — Perfil público no celular: ações, denúncia e perfil vazio

- **Status:** Aprovada (08/12/2026).
- **Contexto:** a revisão de UX do perfil público achou seis pontos. Em telas de 320 px, a linha de ações não quebrava e o cartão cortava "Denunciar perfil" e "Editar perfil", que ficavam sem toque. Os botões tinham 32 px de altura, sem a área de toque da D125. "Denunciar perfil" aparecia com o mesmo peso de "Compartilhar", ao contrário da leitura, onde denunciar fica no "Mais ações". No celular, o cartão ocupava a primeira tela inteira. O perfil vazio da própria pessoa não oferecia um próximo passo. E, no tablet, as ações desciam para a coluna da foto.
- **Decisão:**
    - As ações quebram de linha e ganham a área de toque de 44 px (`touch-target`, D125).
    - Denunciar sai para um menu "Mais ações do perfil" (⋯), como na leitura. O `ReportButton` vira `ReportMenu`, usado só no perfil.
    - No celular, a foto tem 96 px, o nome 30 px, e a capa e os espaços encolhem. Do tablet para cima, fica como antes.
    - O cartão passa a ser uma grade: no tablet, as ações ficam alinhadas ao nome e à bio; no desktop, à direita, como antes.
    - Sem artigos, o próprio perfil mostra "Escrever um artigo", que leva ao editor.
- **Alternativas descartadas:**
    - Só o ícone para Compartilhar no celular: o texto deixa claro o que o botão faz, e com a quebra de linha ele cabe.
    - Esconder a foto ou a capa no celular: elas identificam a pessoa; menores, cumprem o papel sem ocupar a tela.

### D127 — Busca: folha de filtros, alvos de toque e busca sem resultado

- **Status:** Aprovada (08/12/2026).
- **Contexto:** a revisão de UX da busca achou oito pontos:
    - Na folha de filtros do celular, "Limpar tudo" e "Ver N resultados" ficavam no fim da lista. Em 320 px, era preciso rolar para fechar.
    - O "X" de fechar as folhas e os diálogos tinha 16 px.
    - Os "X" dos filtros ativos e das tags tinham 24 px; "Limpar tudo" e "+ Tag" também ficavam abaixo de 44 px.
    - Sem resultado, o aviso de termo curto aparecia mesmo sem termo curto.
    - Sem resultado e com vários filtros, a saída principal só tirava a categoria.
    - No celular, o título "Nenhum artigo encontrado" ficava abaixo da metade da tela.
    - O chip do autor mostrava só o nome, sem dizer que era o filtro de autor.
- **Decisão:**
    - Na folha do celular, os dois botões ficam presos embaixo.
    - O "X" de fechar das folhas e dos diálogos, os "X" dos chips, "Limpar tudo" e "+ Tag" ganham a área de toque de 44 px (`touch-target`, D125), sem mudar o desenho.
    - Sem resultado, o aviso de termo curto segue a mesma regra dos resultados: só aparece com termo curto.
    - A saída principal segue os filtros: com dois ou mais, "Limpar os filtros", mantendo o termo; só com a categoria, "Buscar em todas as categorias"; sem filtro, "Ver todos os artigos". Com vários filtros, a dica passa a ser "Tire alguns filtros para ampliar a busca".
    - No celular, o mascote do estado vazio perde o respiro em volta, e o título sobe 80 px.
    - O chip do autor diz "por amanda".
- **Fora desta decisão:** as sugestões durante a digitação continuam para depois do MVP (D59).
- **Alternativas descartadas:**
    - Esconder o mascote no celular: ele é o estado "Busca sem resultados" do `DESIGN.md`, já com 120 px no celular (D108).

### D128 — Configurações: celular, alterações não salvas e e-mail

- **Status:** Aprovada (08/12/2026).
- **Contexto:** a revisão de UX das configurações achou nove pontos. A foto usava a cor da sessão, não a escolhida na página. No celular, as abas cortavam "Segurança" e o controle de tema quebrava "Seguir o dispositivo" fora da pílula. "Adicionar capa", "Adicionar foto" e "Cancelar troca" tinham de 23 a 32 px. O botão de salvar ficava no fim de uma página longa, e sair dela descartava as mudanças sem aviso. A seção de e-mail pedia a senha atual mesmo sem troca, e repetia "E-mail" no título e no rótulo.
- **Decisão:**
    - **Cor:** a foto mostra a cor escolhida na hora, antes de salvar.
    - **Abas:** no celular, as três abas dividem a largura, com ícone em cima e rótulo curto ("Perfil", "Aparência", "Segurança"). O nome completo continua no `aria-label`.
    - **Controle segmentado:** a opção `stackOnMobile` divide a largura igualmente e põe o ícone sobre o texto no celular. Vale para tema e idioma.
    - **Alvos de toque:** os botões de capa e foto e o "Cancelar troca" ganham a `touch-target` (D125).
    - **Salvar:** com alterações no perfil, as ações viram uma barra fixa no pé da tela, acima da navegação do celular, com "Alterações não salvas".
    - **Aviso ao sair:** o hook `useUnsavedChanges` pede confirmação ao trocar de página pelo Inertia e ao fechar ou recarregar a aba. O envio do formulário não é interrompido.
    - **E-mail:** "Senha atual" só aparece quando o endereço muda, e o envio fica desativado até lá. O rótulo passa a "Endereço de e-mail".
- **Alternativas descartadas:**
    - Salvar automaticamente: nome de usuário e e-mail têm validação e efeitos que pedem um ato explícito.
    - Abas com rolagem horizontal: escondem a terceira aba e não mostram que há mais.

### D129 — Avisos (toasts) com fundo sólido

- **Status:** Aprovada (08/12/2026).
- **Contexto:** a auditoria dos estados da interface achou os avisos do canto da tela transparentes, como o de "artigo enviado". O `Toaster` passava `var(--popover)`, `var(--popover-foreground)` e `var(--border)` ao Sonner. Essas variáveis não existem: os tokens do tema usam o prefixo `--color-`. O navegador descartava as três, e o aviso ficava sem fundo, sem borda e com o texto herdado da página. Nenhum outro estado tem esse problema. As barras de vidro (D97) e as faixas tingidas dos alertas no tema escuro são transparentes de propósito e ficam sobre superfícies sólidas.
- **Decisão:**
    - **Tokens:** o aviso usa `--color-popover`, `--color-popover-foreground` e `--color-border`, nos dois temas.
    - **Forma:** cantos `--radius-lg` e a sombra `shadow-lg`, para o aviso se destacar do conteúdo embaixo.
    - **Tipo:** o ícone leva a cor do tipo (sucesso, erro, atenção, informação). O fundo continua o da superfície, sem as cores fortes do `richColors`.
- **Alternativas descartadas:**
    - `richColors` do Sonner: traz uma paleta própria, fora dos tokens (D1).
    - Declarar `--popover` e `--border` no CSS: duplicaria tokens com dois nomes.

### D130 — Entrar e telas de conta: papel quadriculado, colagem e cartão com fita

- **Status:** Aprovada (08/12/2026).
- **Contexto:** a prancha "Login · 4 · Colagem de etiquetas" foi escolhida para entrar e criar conta. No layout antigo, o mascote ocupava metade da tela num painel separado. Não havia caminho visível de volta ao início, e a troca de tema só existia nas configurações. Senha errada aparecia como erro do campo de e-mail, e o login pausado só desativava o botão.
- **Decisão:**
    - **Fundo:** todas as telas do `AuthLayout` usam o papel quadriculado (`.grid-paper`), nos dois temas.
    - **Topo:** o logo leva ao início, e um botão "← Voltar ao início" ("← Início" no celular) fica ao lado. À direita, um grupo "Preferências da tela" com tema e "Pausar animações".
    - **Entrar e criar conta (`panel`):** a colagem (uma linha pequena, três etiquetas e o mascote) e o cartão formam um grupo centralizado. No celular, a colagem vira uma faixa curta acima do cartão. A colagem repete o que o cartão diz e fica `aria-hidden`.
    - **Telas curtas (`card`):** só o papel e a fita no cartão, sem colagem.
    - **Etiquetas:** coladas uma a uma, 90 ms entre elas, com um leve quique. Ficam paradas com "Pausar animações" e com movimento reduzido.
    - **Links:** sem sublinhado nem tracejado. "Esqueci a senha" usa o marca-texto (`.mark-link`, tokens `--color-mark*`). "Criar conta" e os links dos avisos viram pílulas.
    - **Credenciais erradas:** o servidor devolve o erro na chave `credentials` (`AttemptToAuthenticateWithCredentialsError`), não no campo de e-mail. A tela mostra um aviso único, "E-mail ou senha não conferem", com "Crie uma nova". Os dois campos ficam inválidos e ligados ao aviso por `aria-describedby`. A resposta é a mesma para e-mail sem conta.
    - **Login pausado:** o aviso ganha "Redefinir a senha". O botão mostra a contagem ("Entrar em 0:45"), mas o nome acessível continua "Entrar".
- **Alternativas descartadas:**
    - Erro só no e-mail: sugere que o endereço está errado e esconde que a senha pode ser o problema.
    - Mensagens separadas por campo: revelariam se o e-mail tem conta.
    - Colagem no celular em tela cheia, antes do formulário: empurra o campo de e-mail para baixo da dobra.
- **Fica para depois:** o cadastro em três passos (conta, e-mail, perfil), com o indicador discreto e a troca animada entre passos, numa decisão própria.

### D131 — Cadastro em três passos

- **Status:** Aprovada (08/12/2026).
- **Contexto:** criar conta, confirmar o e-mail e montar o perfil eram três telas com caras diferentes. O cadastro usava o painel do mascote, a confirmação usava um cartão e o perfil usava o layout público. Nada dizia em que ponto do caminho a pessoa estava. A prévia do perfil (versão compacta) punha o nome ao lado da foto, sobre a capa, o que o perfil de verdade não faz.
- **Decisão:**
    - **Mesmo layout:** os três passos usam o `AuthLayout` em `panel` (D130), com papel, colagem e cartão com fita. O layout continua montado entre eles, então só o conteúdo troca.
    - **Passos:** 1. Sua conta (`auth/register`), 2. Confirmar e-mail (`auth/verify-email`), 3. Seu perfil, opcional (`onboarding/profile`).
    - **Indicador discreto:** no topo do cartão, três pontos e "Passo N de 3 · Nome". O ponto atual se alonga, com transição de 600 ms. Para o leitor de tela, a lista diz o que foi concluído e marca `aria-current="step"`.
    - **Troca de passo:** as etiquetas novas se colam uma a uma (D130), o conteúdo do cartão sobe com a entrada escalonada e o mascote muda junto. O foco vai para o título do passo novo, que aponta o "Passo N de 3" por `aria-describedby`. Com movimento reduzido ou "Pausar animações", a troca é imediata.
    - **Colagens:** passo 1, "rascunho, / revisão / e publicação." (mascote escrevendo); passo 2, "confirma / o e-mail / e escreve." (esperando); passo 3, "sua cor, / sua foto / e sua bio." (comemorando).
    - **Prévia do perfil:** a etapa 3 usa a versão completa, igual ao perfil: capa, foto sobre a borda da capa e, abaixo, nome, @username e bio.
    - **Links:** sem sublinhado (D130). "Termos de uso" e "Política de privacidade" usam o marca-texto; "Entrar" e "Sair e entrar com outra conta" viram pílula e marca-texto. O "Voltar ao início" da confirmação sai do cartão, porque o topo do layout já o tem.
- **Alternativas descartadas:**
    - Barra de progresso com os nomes dos três passos: ocupa uma linha a mais no celular e repete o título do cartão.
    - Animar a altura do cartão entre passos: o conteúdo de cada passo tem altura bem diferente, e o salto ficava mais visível que a troca.

### D132 — Barra de baixo do celular: Escrever no centro e "Você"

- **Status:** Aprovada (08/12/2026).
- **Contexto:** com conta, a barra tinha seis destinos para cinco lugares. O quinto virava "Mais", que escondia a conta numa lista sem nome nem foto. Escrever, a ação principal do site, tinha o mesmo peso de Buscar. Os rótulos tinham 11 px.
- **Decisão:**
    - **Escrever:** fica no centro, num botão redondo e elevado, na cor principal. Um anel da cor do fundo da página o separa da barra (prancha "Bottom nav", ideia B).
    - **"Você":** com conta, a foto da pessoa substitui o "Mais" (ideia D). Abre uma folha com nome e @username no topo, Meus artigos, Favoritos, Configurações e o painel (para a administradora), mais o tema e "Sair". O botão fica marcado nas páginas que estão na folha.
    - **Ordem:** com conta, Início, Buscar, Escrever, Avisos e Você. Sem conta, Início, Buscar, Escrever (leva ao cadastro) e Entrar.
    - **Rótulos:** 12 px.
    - **Espaço:** o botão elevado passa da barra, então a página reserva mais espaço embaixo (`bottom-bar-raised` e o `pb` do `PublicLayout`). Os toasts e o foco ficam acima dele.
- **Alternativas descartadas:**
    - Manter o "Mais": esconde a conta sem dizer de quem é, e "Sair" e o tema ficavam fora da barra.
    - Recorte na barra em volta do botão: o vidro (D97) com recorte exige máscara SVG e quebra sem suporte a `backdrop-filter`. O anel na cor do fundo dá o mesmo efeito.
- **Fica para depois:** sem conta, a barra tem quatro itens, e o Escrever fica em terceiro, não no centro exato.

### D133 — Telas de conta: um só mascote e sem rolagem à toa

- **Status:** Aprovada (08/12/2026).
- **Contexto:** o layout das telas de conta (D130) desenhava dois mascotes, um para o computador e outro para o celular, com a mesma `key`. Na troca de "Entrar" para "Criar conta" o layout continua montado, e o React deixava o mascote da tela anterior na página: dois mascotes empilhados. A coluna da colagem, com o mascote de 200 px embaixo das etiquetas, ficava mais alta que o cartão de entrar e criava rolagem em telas de 720 px. No celular, a tela de entrar passava 5 px da altura.
- **Decisão:**
    - **Um mascote:** um só elemento com `key` pela pose. O tamanho do celular vem do próprio componente (D108), e entre o celular e o computador ele fica com 120 px.
    - **Coluna mais baixa:** mascote de 160 px no computador, etiquetas de 52 px e espaços menores. O `main` usa `py-6` no computador, e o rodapé tem menos espaço embaixo.
    - **Cartão:** espaço de 16 px entre os blocos e menos espaço em cima e embaixo.
    - **Foco no título:** o `h1` que recebe o foco na troca de passo (D131) não mostra o anel, porque não é um controle.
    - **Criar conta sem texto de apoio:** sai o "Leva um minuto…", que repetia o "Passo 1 de 3" (D131) e empurrava o formulário para baixo.
- **Resultado:** entrar cabe sem rolagem em 1280×720, 1440×900, 1880×946 e 390×844, e criar conta cabe em 1880×946. Em telas mais baixas, a rolagem é só a do formulário de cadastro (cinco campos e dois aceites).
- **Alternativas descartadas:** chaves diferentes nos dois mascotes. Resolve o bug, mas mantém duas imagens na página quando uma basta.

### D134 — Seu perfil (passo 3) numa tela só

- **Status:** Aprovada (08/12/2026), ideia A da prancha "Seu perfil (passo 3) numa tela só".
- **Contexto:** o passo 3 do cadastro (D131) juntou a prévia do perfil, as cores, o seletor completo de foto, a capa grande em 3:1 e a bio. O cartão passava de 1500 px. A colagem ficava centralizada na altura dele, e as etiquetas e o mascote desciam para o meio da página.
- **Decisão:**
    - **Prévia no lugar da colagem:** no computador, a prévia do perfil fica ao lado do cartão, com o mascote comemorando em cima. As etiquetas saem, porque a prévia já é a imagem da tela.
    - **Coluna da página:** a colagem do `AuthLayout` passa a ser opcional. Sem ela, a coluna ao lado do cartão fica para a página, que a preenche com `AuthAside` (um portal). A coluna é decorativa (`aria-hidden`) e só aparece no computador.
    - **Foto e capa:** no computador, dois blocos pequenos (miniatura, "Enviar" ou "Trocar", e "Remover"). No celular e no tablet, a prévia fica no cartão, com "Adicionar capa" e o botão da câmera em cima dela.
    - **Envio:** a lógica de enviar e remover foto e capa sai dos dois campos de Configurações para `useProfileImage`. A página tem um `input` de arquivo para cada imagem, aberto pelo bloco ou pelo botão sobre a prévia.
    - **Cartão:** título e uma frase de apoio ("Tudo aqui é opcional…", só a partir de `sm`), cores sem a explicação visível (fica para o leitor de tela), grupos sem número e bio em duas linhas.
- **Resultado:** cabe sem rolagem em 1440×900 e 1880×946. No celular (390×844), o cartão termina em 824 px; só os links de termos e privacidade ficam abaixo. Em 1280×720, a página rola 140 px.
- **Alternativas descartadas:** manter a colagem e pôr uma prévia mini no cartão (ideia B da prancha). Também cabia, mas a prévia ficava pequena e a capa só aparecia na miniatura.

### D135 — Apresentação mais curta

- **Status:** Aprovada (08/12/2026), proposta da prancha "Landing mais curta — atual × proposta".
- **Contexto:** a auditoria de UX da apresentação (D74) mediu 7958 px no computador e 11310 px no celular. As seções tinham até 128 px de respiro em cima e embaixo, os passos de "Como funciona" se empilhavam um abaixo do outro com um mascote em cada, e o mascote aparecia oito vezes. No celular, a ilustração da abertura ocupava uma tela, o comando de exemplo era cortado, a aba "Para quem escreve" quebrava linha e os três artigos recentes ficavam empilhados. O convite para escrever tinha três nomes, e o caminho Rascunho → Revisão → Publicado aparecia três vezes.
- **Decisão:**
    - **Respiro:** as seções passam de `clamp(72px, 10vw, 128px)` para `clamp(48px, 6vw, 80px)`.
    - **Como funciona:** os três passos ficam lado a lado a partir de `lg` e em coluna antes disso. Saem os mascotes dos passos e a pilha presa à rolagem (`.stack-card`, `--covered`) da D74. Fica o "pop" de entrada.
    - **Mascote:** só na abertura, na jornada de "Para quem" e na chamada final. Sai do cartão de revisão e das perguntas.
    - **Abertura no celular:** a ilustração usa `clamp(8.5px, 2.2vw, 16px)` como base e cai de cerca de 550 px para cerca de 320 px.
    - **Recursos:** o comando quebra linha em vez de rolar. "Ler não pede conta" mostra um trecho de artigo no lugar das linhas com varredura de luz, que pareciam carregamento (sai o `.skeleton-sweep`).
    - **Para quem:** as abas não quebram linha e usam letra um pouco menor no celular.
    - **Artigos recentes no celular:** com menos artigos que o marquee pede, viram uma faixa de deslizar com cartões de 280 px.
    - **Chamada final:** o botão diz "Começar a escrever", como na abertura e no cabeçalho (sai `landing.final.cta`). No exemplo, o selo de status fica só em Rascunho e Revisão; ao publicar, o carimbo toma o lugar dele, no canto do cartão, sem cobrir as linhas.
    - **Rodapé:** a apresentação esconde a linha da publicação (D105) com `withTrack={false}`, porque "Como funciona" já mostra o caminho. As outras páginas continuam com ela. Os links do rodapé passam a ter 44 px de altura para o toque.
    - **Entradas presas à rolagem sem transparência:** o `.reveal` das seções e o "pop" dos passos passam a só subir (e crescer), sem opacidade nem desfoque. Com a página mais curta, o título de "Como funciona" parava cortado na borda de baixo da tela, meio transparente, e o axe media contraste de 1,6:1. Uma entrada presa à rolagem fica parada no ponto em que a pessoa parou de rolar, então o texto tem de ser legível em qualquer ponto dela. As entradas por tempo (`animate-rise`) continuam com o esmaecer.
- **Resultado:** 6681 px no computador (−16%) e 9015 px no celular (−20%), sem rolagem lateral.

### D136 — Página de artigos com os artigos na primeira tela

- **Status:** Aprovada (08/12/2026), proposta da prancha "Página de artigos — atual × proposta".
- **Contexto:** na auditoria de UX da listagem (`/artigos`), o primeiro artigo começava em 1172 px no computador e em 1326 px no celular, abaixo da primeira tela. A abertura (D116) tinha título, dois botões, o mascote e um leque com seis categorias, que os chips logo abaixo repetiam. No celular, os chips quebravam em quatro linhas e cada cartão sem capa reservava um bloco de cor de 190 px. O caminho Rascunho → Revisão → Publicado aparecia no bloco "Publicar aqui" e na trilha do rodapé. Sem artigos, o convite para escrever aparecia três vezes, com três mascotes.
- **Decisão:**
    - **Abertura curta:** saem o leque, o mascote e o botão "Explorar artigos". Ficam o título (menor), a frase e um botão "Começar a escrever", o mesmo nome da apresentação (D135). O selo "Feito pela comunidade He4rt" deixa de ser link.
    - **Categorias:** só nos chips. No celular, os chips ficam numa linha que desliza.
    - **Ordenar:** no celular, o rótulo "Ordenar por" fica só para o leitor de tela (vale também para a busca); a ordem e os filtros cabem numa linha.
    - **Cartão sem capa (`ArticleCard`):** no celular, uma faixa de 8 px na cor da categoria no lugar do bloco 16:9. No tema escuro, a partir de `sm`, o bloco fica com metade da opacidade para não ofuscar. Vale em todas as listas de cartões.
    - **Publicar aqui:** sem o mascote e com menos respiro. O `PublicLayout` esconde a trilha do rodapé na listagem (`withTrack`, D135).
    - **Sem artigos no site:** fica só o convite do estado vazio; saem o bloco "Publicar aqui" e o botão da abertura.
- **Resultado:** o primeiro artigo começa em 599 px no computador e em 621 px no celular. A página cai de 3680 para 2829 px no computador, de 7550 para 5321 px no celular e, sem artigos, de 2327 para 970 px.

### D137 — Leitura com o texto na primeira tela e o sumário como guia

- **Status:** Aprovada (08/12/2026), proposta da prancha "Leitura — atual × proposta".
- **Contexto:** na auditoria de UX da leitura, a capa em 16:9 na largura da página empurrava o título para 891 px e o começo do texto para 1134 px no computador, abaixo da primeira tela. O sumário só aparecia a partir de 1280 px. No celular, a barra de ações flutuante cobria o texto durante toda a leitura, o fim do artigo tinha o mascote de corpo inteiro, e o código mais largo que a coluna era cortado sem sinal de que rolava. O rodapé repetia a trilha Rascunho → Revisão → Publicado.
- **Decisão:**
    - **Capa (`ArticleHeader`, arranjo `band`):** a partir de `sm`, faixa de 4:1 com no máximo 300 px de altura, e a faixa do topo fica com menos respiro. No celular, a capa continua 16:9. Vale para a leitura e para as prévias, que mostram o artigo como vai ao ar.
    - **Sumário ao lado do texto a partir de `lg` (1024 px):** a coluna tem 232 px até `xl` e 288 px depois. O botão do sumário no cabeçalho e a folha de baixo passam a existir só abaixo de `lg`.
    - **Faixa da seção em leitura, abaixo de `lg`:** presa sob o cabeçalho, mostra o título atual, o quanto já foi lido e a posição ("2 de 4"). Aparece depois do primeiro título do texto. Tocando, abre a lista das seções com a atual marcada; fecha ao escolher, com Esc ou com um toque fora. A conta da seção atual é a mesma do sumário (`useActiveHeading`, D125). Com a faixa, a folga da rolagem para âncoras sobe para 9,5rem abaixo de `lg`.
    - **Barra de ações do celular:** desce para fora da tela ao rolar para baixo e volta ao rolar para cima ou perto do topo (`useHideOnScroll`, `FloatingBar` com `retracted`). Com o foco do teclado dentro dela, a barra volta.
    - **Código mais largo que a coluna:** esmaece na borda direita e deixa de esmaecer no fim da rolagem. A animação é presa à rolagem do próprio bloco; sem nada para rolar, ou sem suporte a `animation-timeline`, o bloco fica como antes. É máscara, não opacidade, então não muda o contraste que o axe mede (D135).
    - **"Você chegou ao fim":** sem o mascote no celular; no computador, o mascote fica com 96 px, o menor tamanho de corpo inteiro.
    - **Rodapé da leitura:** sem a trilha da publicação (`withTrack={false}`, D135).
- **Fica para depois:** alvos de 40 px nos botões dos comentários e levar tema e idioma do cabeçalho para o menu no celular.
- **Resultado:** no computador (1440 × 900 e 1280 × 720), o título começa em 496 px e o texto em 719 px, dentro da primeira tela. Em 1024 px, o sumário já fica ao lado do texto.

### D138 — Busca com mais resultados por tela e um começo sem termo

- **Status:** Aprovada (14/12/2026), proposta da prancha "Busca — atual × proposta".
- **Contexto:** a segunda auditoria de UX da busca (a primeira foi a D127) olhou a primeira tela e quem chega sem termo:
    - No celular, cada resultado era um cartão de cerca de 530 px, com a capa 16:9: cabia um por tela, e nove somavam 4760 px.
    - O termo buscado não aparecia marcado nos resultados.
    - Quem tocava em "Buscar" na barra do celular caía em `/busca` sem termo, que repetia a listagem ("42 artigos"), com o campo sem foco.
    - Os filtros ativos quebravam em várias linhas e o aviso de termo curto ocupava 140 px antes do primeiro resultado.
    - Sem resultado, a faixa "Buscando 'filas'" repetia o campo logo acima.
    - O mascote e a frase "Busca em título, conteúdo…" apareciam no topo de toda busca, e o rodapé repetia a trilha da publicação, que a listagem e a leitura já tinham tirado (D136, D137).
- **Decisão:**
    - **Linha compacta no celular (`ArticleCard` com `compact`):** categoria, título, resumo de duas linhas e quem escreveu com a data numa linha só, com a capa numa miniatura de 72 px à direita. Sem capa, a miniatura fica na cor da categoria. A partir de `sm`, os cartões continuam. Vale para os resultados e para os mais recentes do "sem resultado".
    - **Termo marcado (`Highlight`):** as palavras da busca, com duas letras ou mais, ficam marcadas no título e no resumo, em amarelo pastel com o texto na cor própria do tom.
    - **Busca sem termo nem filtro:** título "Buscar artigos", campo com o foco no celular e atalhos "Explore por categoria" (com a cor de cada uma, que `SearchOptions` passa a mandar) e "Tags mais usadas" (as 8 primeiras). Os chips deslizam numa linha no celular. Abaixo, a contagem com a ordem e os filtros, e os artigos.
    - **Topo dos resultados:** saem o mascote e a frase fixa. O mascote fica só no "sem resultado", como no `DESIGN.md`.
    - **Filtros ativos:** numa linha que desliza no celular, com folga para a área de toque dos "X" (vale também na listagem). O aviso de termo curto vira uma linha, sem caixa.
    - **Sem resultado:** sai a faixa "Buscando…" (saem `search.searching`, `search.searching_in` e `search.scope`). O botão dos filtros fica junto das saídas, e o painel abre logo abaixo.
    - **Painel de filtros:** as 6 tags mais usadas aparecem como chips antes do "+ Tag". "Popularidade" só aparece na ordem "Mais curtidos", a única em que as curtidas contam.
    - **Rodapé:** o `PublicLayout` também esconde a trilha da publicação na busca (`withTrack`, D135).
- **Fica para depois:** as sugestões durante a digitação (D59) e o trecho do texto em que o termo aparece, que dependem do servidor.
- **Resultado:** no celular, a página com 9 resultados cai de 4760 para 2458 px, com dois resultados inteiros e o começo do terceiro na primeira tela (antes, um). Sem resultado, o título sobe de 411 para 315 px e a página cai de 2510 para 1595 px.
