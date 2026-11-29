<?php

use App\Models\Article;
use App\Models\Comment;
use App\Models\CommentLike;
use App\Models\Favorite;
use App\Models\User;
use App\Notifications\Articles\VersionRejected;

/*
 * Quem lê e participa: comentários e curtidas, favoritos e notificações.
 *
 * Cada tela passa pelo axe e falha com qualquer violação "critical" ou
 * "serious" (D63). Antes da análise, a página espera as animações de entrada
 * terminarem (ANIMATIONS_DONE, em tests/Pest.php): no meio delas o texto
 * ainda está transparente e o axe mediria um contraste falso.
 */

it('não tem problemas de acessibilidade nos comentários e curtidas', function (string $mode) {
    $reader = User::factory()->create(['name' => 'Lia Martins']);
    $article = Article::factory()->published()->create();
    $first = Comment::factory()->for($article)->create(['body' => 'O afterCommit me salvou.']);
    $reply = Comment::factory()->replyTo($first)->create(['user_id' => $article->user_id, 'body' => 'Esse é o cenário!']);
    Comment::factory()->replyTo($reply)->create(['user_id' => $reader->id, 'body' => 'Uso no job também.']);
    CommentLike::query()->insert(['comment_id' => $first->id, 'user_id' => $reader->id, 'created_at' => now()]);
    // Mais de uma página de conversa, para aparecer a paginação
    Comment::factory()->for($article)->count(5)->create(['created_at' => now()->addMinute()]);

    if ($mode !== 'visitante') {
        $this->actingAs($reader);
    }

    $page = visit('/artigos/'.$article->slug);
    $page = match ($mode) {
        'escuro' => $page->inDarkMode(),
        'celular' => $page->on()->mobile(),
        default => $page,
    };

    $page->assertSee('Uso no job também.')->assertVisible('#comentarios nav')->assertScript(ANIMATIONS_DONE)->assertNoAccessibilityIssues();
})->with(['claro', 'escuro', 'celular', 'visitante']);

it('não tem problemas de acessibilidade nos favoritos', function (string $mode) {
    $user = User::factory()->create();
    $this->actingAs($user);

    if ($mode !== 'vazio') {
        foreach (Article::factory()->published()->count(2)->create() as $article) {
            Favorite::query()->create(['article_id' => $article->id, 'user_id' => $user->id]);
        }
        $gone = Article::factory()->published()->create();
        Favorite::query()->create(['article_id' => $gone->id, 'user_id' => $user->id]);
        $gone->delete();
    }

    $page = visit('/favoritos')->withLocale('pt-BR');
    $page = match ($mode) {
        'escuro' => $page->inDarkMode(),
        'celular' => $page->on()->mobile(),
        default => $page,
    };

    $page->assertSee($mode === 'vazio' ? 'Nada salvo ainda' : 'Este artigo não está mais disponível')
        ->assertScript(ANIMATIONS_DONE)
        ->assertNoAccessibilityIssues();
})->with(['claro', 'escuro', 'celular', 'vazio']);

it('não tem problemas de acessibilidade nas notificações', function (string $mode) {
    $author = User::factory()->create();
    $this->actingAs($author);

    if ($mode !== 'vazio') {
        $article = Article::factory()->for($author, 'author')->published()->create();
        $author->notify(new VersionRejected('Zustand ou Context', 'Texto copiado.', '4.2', false));
        $author->notifications()->update(['read_at' => now(), 'updated_at' => now()->subDays(3)]);
        $this->actingAs(User::factory()->create(['name' => 'Caio Lima']))
            ->post(route('comments.store', $article), ['body' => 'O foco volta certinho para o botão?']);
        $this->actingAs(User::factory()->create())->post(route('likes.article.store', $article));
        $this->actingAs($author);
    }

    $page = visit('/notificacoes')->withLocale('pt-BR');
    $page = match ($mode) {
        'escuro' => $page->inDarkMode(),
        'celular' => $page->on()->mobile(),
        default => $page,
    };

    $page->assertSee($mode === 'vazio' ? 'Tudo tranquilo por aqui' : 'Caio Lima comentou')
        ->assertScript(ANIMATIONS_DONE)
        ->assertNoAccessibilityIssues();

    if ($mode === 'claro') {
        $page->click('button[aria-label^="Notificações"]')
            ->assertSee('Ver todas as notificações')
            ->assertScript(ANIMATIONS_DONE)
            ->assertNoAccessibilityIssues();
    }
})->with(['claro', 'escuro', 'celular', 'vazio']);
