<?php

use App\Domain\Articles\Enums\ArticleState;
use App\Domain\Articles\Enums\VersionStatus;
use App\Domain\Moderation\Actions\SuspendUser;
use App\Domain\Reports\Enums\ReportStatus;
use App\Models\Appeal;
use App\Models\Article;
use App\Models\ArticleVersion;
use App\Models\Category;
use App\Models\Comment;
use App\Models\DataRequest;
use App\Models\Favorite;
use App\Models\Penalty;
use App\Models\Report;
use App\Models\User;
use Illuminate\Support\Facades\URL;

/*
 * Fluxos de ponta a ponta (p7-03), pelas telas, com quem faz cada passo.
 * A troca de pessoa no meio do fluxo é `actingAs` antes de abrir a próxima
 * tela. A exclusão de conta, do pedido ao cancelamento, já roda assim em
 * `Accessibility/AccountTest.php`; a busca por texto, que depende do FULLTEXT
 * fora da transação, em `tests/Search`.
 */

/** Rascunho completo, pronto para enviar. */
function journeyDraft(User $author, string $title): Article
{
    $article = Article::factory()->for($author, 'author')->create();
    ArticleVersion::factory()->for($article)->create([
        'title' => $title,
        'category_id' => Category::query()->value('id'),
    ]);

    return $article;
}

/** A administradora aprova a versão pendente pela tela de revisão. */
function journeyApprove(ArticleVersion $version): void
{
    test()->actingAs(User::factory()->admin()->create());

    visit('/admin/versions/'.$version->id)->withLocale('pt-BR')
        ->click('Aprovar')
        ->click('Aprovar e publicar')
        ->assertDontSee('Aprovar e publicar');

    expect($version->fresh()->status)->toBe(VersionStatus::Approved);
}

it('visitante cria a conta, confirma o e-mail, escreve e envia o primeiro artigo; aprovado, ele vai ao ar', function () {
    $category = Category::query()->firstOrFail();

    $page = visit('/register')->withLocale('pt-BR')
        ->type('name', 'Lia Martins')
        ->type('username', 'lia-martins')
        ->type('email', 'lia@exemplo.dev')
        ->type('password', 'senha-forte-123')
        ->type('password_confirmation', 'senha-forte-123')
        ->click('#age_confirmed')
        ->click('#policies_accepted')
        ->click('[data-test="register-user-button"]')
        ->assertPathIs('/email/verify')
        ->assertSee('lia@exemplo.dev');

    $user = User::query()->where('email', 'lia@exemplo.dev')->sole();
    $page->navigate(URL::temporarySignedRoute('verification.verify', now()->addHour(), [
        'id' => $user->id, 'hash' => sha1($user->email),
    ]))
        // Conta nova passa pela etapa opcional do primeiro acesso (RF-392)
        ->assertPathIs('/welcome/profile')
        ->assertSee('Deixe o perfil com a sua cara')
        ->click('Pular por agora')
        ->assertPathIs('/');

    $page->navigate('/write')
        ->type('#title', 'Filas no Laravel, do zero')
        ->type('.ProseMirror', 'Um job sai da fila quando o worker o pega.')
        // A categoria fica no painel de detalhes, aberto pelo trilho (D111)
        ->click('nav[aria-label="Detalhes do artigo"] button:has-text("Categoria")')
        ->select('#category', (string) $category->id)
        ->assertSee('Pronto para enviar')
        ->click('Enviar para revisão')
        ->assertPathIs('/my-articles')
        ->assertSee('foi enviado para revisão');

    $article = Article::query()->sole();
    journeyApprove($article->versions()->where('status', VersionStatus::Pending)->sole());

    visit('/artigos')->withLocale('pt-BR')->assertSee('Filas no Laravel, do zero');
    visit('/@lia-martins')->withLocale('pt-BR')->assertSee('Filas no Laravel, do zero');
    expect($article->fresh()->state)->toBe(ArticleState::Published);
});

it('artigo rejeitado com justificativa, corrigido e reenviado; na segunda vez é aprovado', function () {
    $author = User::factory()->create();
    $article = journeyDraft($author, 'Cache sem segredo');
    $this->actingAs($author);
    visit("/articles/{$article->id}/edit")->withLocale('pt-BR')
        ->click('Enviar para revisão')
        ->assertPathIs('/my-articles');

    // A administradora rejeita com o item e a justificativa
    $this->actingAs(User::factory()->admin()->create());
    $pending = $article->versions()->where('status', VersionStatus::Pending)->sole();
    visit('/admin/versions/'.$pending->id)->withLocale('pt-BR')
        ->click('Rejeitar')
        ->select('#revisao-item', '4.2')
        ->type('#revisao-reason', 'Faltam as fontes dos números de desempenho.')
        ->click('Rejeitar versão')
        ->assertDontSee('Rejeitar versão');

    // Quem escreveu vê o motivo, corrige e reenvia
    $this->actingAs($author);
    visit('/my-articles')->withLocale('pt-BR')
        ->assertSee('Faltam as fontes dos números de desempenho.');
    visit("/articles/{$article->id}/edit")->withLocale('pt-BR')
        ->type('#title', 'Cache sem segredo, com fontes')
        ->assertSee('Salvo às')
        ->click('Enviar para revisão')
        ->assertPathIs('/my-articles');

    journeyApprove($article->versions()->where('status', VersionStatus::Pending)->sole());
    visit('/artigos')->withLocale('pt-BR')->assertSee('Cache sem segredo, com fontes');
});

it('leitora comenta, curte e favorita; a autora recebe os avisos', function () {
    $author = User::factory()->create();
    $article = Article::factory()->for($author, 'author')->published()->create();
    $reader = User::factory()->create(['name' => 'Rafa Moreira']);

    $this->actingAs($reader);
    $page = visit('/artigos/'.$article->slug)->withLocale('pt-BR');
    $page->script("document.documentElement.classList.add('motion-paused')");
    $page->click('#novo-comentario')
        ->type('#novo-comentario', 'Explicação muito clara, obrigada!')
        ->keys('#novo-comentario', ['Control+Enter'])
        ->assertSee('Explicação muito clara, obrigada!')
        // Espera a conversa assentar (o texto também aparece no campo enquanto
        // o comentário ainda está sendo enviado) antes de curtir
        ->assertPresent('li.comment-new')
        ->assertMissing('li.comment-new')
        ->click('button[aria-label^="Curtir,"]:visible')
        ->assertPresent('button[aria-label^="Curtir,"][aria-pressed="true"]')
        ->click('button[aria-label^="Favoritar"]:visible')
        ->assertPresent('button[aria-label^="Favoritar"][aria-pressed="true"]');

    expect(Comment::query()->where('user_id', $reader->id)->count())->toBe(1)
        ->and($article->likes()->count())->toBe(1)
        ->and(Favorite::query()->where('user_id', $reader->id)->count())->toBe(1);

    visit('/favoritos')->withLocale('pt-BR')->assertSee($article->currentVersion->title);

    $this->actingAs($author);
    visit('/notificacoes')->withLocale('pt-BR')
        ->assertSee('Rafa Moreira')
        ->assertSee('1 pessoa curtiu');
});

it('denúncia analisada: procedente despublica o artigo e quem denunciou recebe o aviso', function () {
    $article = Article::factory()->published()->create();
    $title = $article->currentVersion->title;
    $reporter = User::factory()->create();

    $this->actingAs($reporter);
    $page = visit('/artigos/'.$article->slug)->withLocale('pt-BR');
    $page->script("document.documentElement.classList.add('motion-paused')");
    $page->click('button[aria-label="Mais ações"]:visible')
        ->click('Denunciar artigo')
        ->click('Spam')
        ->click('[role="dialog"] button[type="submit"]')
        ->assertMissing('[role="dialog"]');

    expect(Report::query()->sole()->status)->toBe(ReportStatus::Open);

    $this->actingAs(User::factory()->admin()->create());
    $prefix = "#denuncia-article-{$article->id}";
    visit('/admin/reports/article/'.$article->id)->withLocale('pt-BR')
        ->click('input[value="unpublish_article"]')
        ->select("{$prefix}-item", '4.2')
        ->type("{$prefix}-reason", 'Divulgação de produto sem conteúdo técnico.')
        ->click('main form button[type="submit"]')
        ->assertDontSee('Divulgação de produto sem conteúdo técnico.');

    expect($article->fresh()->state)->toBe(ArticleState::Unpublished)
        ->and(Report::query()->sole()->status)->not->toBe(ReportStatus::Open);
    visit('/artigos')->assertDontSee($title);

    $this->actingAs($reporter);
    visit('/notificacoes')->withLocale('pt-BR')->assertSee('denúncia');
});

it('suspensão contestada pelo link e aceita: a conta volta na hora', function () {
    $admin = User::factory()->admin()->create();
    $user = User::factory()->create();
    app(SuspendUser::class)->handle($user, $admin, 7, '2.1', 'Conteúdo usado para propaganda.');
    $penalty = Penalty::query()->sole();

    // Quem foi suspensa tenta entrar no site e cai no aviso; contesta pelo link
    $this->actingAs($user->fresh());
    visit('/artigos')->withLocale('pt-BR')->assertPathIs('/conta/suspensa');
    visit(URL::temporarySignedRoute('penalty.appeal', $penalty->appeal_deadline_at, ['penalty' => $penalty->id]))
        ->withLocale('pt-BR')
        ->type('#contestacao', 'Os links eram da documentação oficial do projeto, não propaganda.')
        ->click('Enviar contestação')
        ->assertSee('Esta penalidade já foi contestada');

    // A administradora aceita
    $appeal = Appeal::query()->sole();
    $this->actingAs($admin);
    visit('/admin/appeals')->withLocale('pt-BR')
        ->click("[aria-labelledby=\"contestacao-{$appeal->id}\"] input[name=\"accepted\"][value=\"1\"]")
        ->type("#contestacao-{$appeal->id}-justificativa", 'Os links eram mesmo da documentação.')
        ->click("[aria-labelledby=\"contestacao-{$appeal->id}\"] button[type=\"submit\"]")
        ->assertDontSee('Os links eram mesmo da documentação.');

    expect($user->fresh()->isSuspended())->toBeFalse();
    $this->actingAs($user->fresh());
    visit('/artigos')->withLocale('pt-BR')->assertPathIs('/artigos');
});

it('pedido de dados: enviado sem login, confirmado pelo e-mail e respondido pelo painel', function () {
    $page = visit('/privacidade/pedido')->withLocale('pt-BR')
        ->click('#pedido-tipo-access')
        ->type('#pedido-nome', 'Lia Martins')
        ->type('#pedido-email', 'lia@exemplo.dev')
        ->click('#pedido-titular')
        ->press('Enviar pedido')
        ->assertSee('Número do pedido');

    $dataRequest = DataRequest::query()->sole();
    $page->navigate(URL::temporarySignedRoute('privacy.request.confirm', now()->addDay(), ['dataRequest' => $dataRequest->id]))
        ->assertSee($dataRequest->protocol)
        ->assertSee('Análise');

    $this->actingAs(User::factory()->admin()->create());
    visit('/admin/data-requests')->withLocale('pt-BR')
        ->assertSee($dataRequest->protocol)
        ->type("#pedido-{$dataRequest->id}-resposta", 'Enviamos em anexo a cópia dos dados de login guardados.')
        ->click("[aria-labelledby=\"pedido-{$dataRequest->id}\"] button[type=\"submit\"]")
        ->assertSee('Resposta enviada.');

    expect($dataRequest->fresh()->answered_at)->not->toBeNull();
});
