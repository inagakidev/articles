<?php

use App\Domain\Articles\Enums\ArticleState;
use App\Domain\Audit\Enums\AuditAction;
use App\Domain\Shared\Enums\PastelColor;
use App\Models\Article;
use App\Models\AuditLog;
use App\Models\Comment;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

/*
 * Comentários (RF-138 a RF-147, RF-355 a RF-361, D88).
 */

beforeEach(function () {
    $this->article = Article::factory()->published()->create();
});

test('visitante lê os comentários, sem formulário (RF-140, RF-141)', function () {
    $comment = Comment::factory()->for($this->article)->create(['body' => 'Ótimo artigo.']);

    $this->get(route('articles.show', $this->article->slug))
        ->assertInertia(fn (Assert $page) => $page
            ->where('comments.total', 1)
            ->where('comments.canComment', false)
            ->where('comments.items.0.body', 'Ótimo artigo.')
            ->where('comments.items.0.author.username', $comment->author->username)
            ->where('comments.items.0.can.reply', false)
            ->missing('comments.items.0.author.email'));
});

test('o autor do comentário vem com a cor do perfil, ou nula (RF-390)', function () {
    $colored = User::factory()->create(['avatar_color' => PastelColor::Pink]);
    Comment::factory()->for($this->article)->for($colored, 'author')->create(['created_at' => now()->subMinute()]);
    Comment::factory()->for($this->article)->create();

    $this->get(route('articles.show', $this->article->slug))
        ->assertInertia(fn (Assert $page) => $page
            ->where('comments.items.0.author.color', 'pink')
            ->where('comments.items.1.author.color', null));
});

test('conta confirmada comenta e responde; a árvore volta montada', function () {
    $user = User::factory()->create();

    $this->actingAs($user)->post(route('comments.store', $this->article), ['body' => 'Primeiro!'])->assertRedirect();
    $parent = Comment::query()->sole();
    $this->travel(31)->seconds();
    $this->actingAs($user)->post(route('comments.store', $this->article), ['body' => 'Resposta', 'parent_id' => $parent->id]);

    $this->actingAs($user)->get(route('articles.show', $this->article->slug))
        ->assertInertia(fn (Assert $page) => $page
            ->where('comments.total', 2)
            ->where('comments.canComment', true)
            ->where('comments.items.0.own', true)
            ->where('comments.items.0.replies.0.body', 'Resposta')
            ->where('comments.items.0.replies.0.depth', 2));
});

test('conta sem confirmar não comenta', function () {
    $this->actingAs(User::factory()->unverified()->create())
        ->post(route('comments.store', $this->article), ['body' => 'Oi'])
        ->assertRedirect(route('verification.notice'));

    expect(Comment::query()->count())->toBe(0);
});

test('respostas vão até 3 níveis (RF-138)', function () {
    $first = Comment::factory()->for($this->article)->create();
    $second = Comment::factory()->replyTo($first)->create();
    $third = Comment::factory()->replyTo($second)->create();

    $this->actingAs(User::factory()->create())
        ->post(route('comments.store', $this->article), ['body' => 'Fundo demais', 'parent_id' => $third->id])
        ->assertSessionHasErrors('body');

    expect(Comment::query()->count())->toBe(3);
});

test('um comentário a cada 30 segundos e até 2.000 caracteres (RF-139)', function () {
    $user = User::factory()->create();

    $this->actingAs($user)->post(route('comments.store', $this->article), ['body' => 'Um']);
    $this->actingAs($user)->post(route('comments.store', $this->article), ['body' => 'Dois'])
        ->assertSessionHasErrors('body');
    $this->travel(31)->seconds();
    $this->actingAs($user)->post(route('comments.store', $this->article), ['body' => str_repeat('a', 2001)])
        ->assertSessionHasErrors('body');

    expect(Comment::query()->count())->toBe(1);
});

test('artigo fora do ar não recebe comentários', function () {
    $this->article->delete();

    $this->actingAs(User::factory()->create())
        ->post(route('comments.store', $this->article->id), ['body' => 'Oi'])
        ->assertNotFound();
});

test('quem escreveu edita, e o comentário fica marcado como editado (RF-143)', function () {
    $comment = Comment::factory()->for($this->article)->create();

    $this->actingAs(User::factory()->create())
        ->put(route('comments.update', $comment), ['body' => 'Outro texto'])
        ->assertForbidden();
    $this->actingAs($comment->author)
        ->put(route('comments.update', $comment), ['body' => 'Corrigido'])
        ->assertRedirect();

    expect($comment->fresh())->body->toBe('Corrigido')->edited_at->not->toBeNull();
});

test('com o artigo fora do ar, o comentário não muda mais (D123)', function () {
    $comment = Comment::factory()->for($this->article)->create(['body' => 'Original']);
    $this->article->forceFill(['state' => ArticleState::Unpublished])->save();

    $this->actingAs($comment->author)
        ->put(route('comments.update', $comment), ['body' => 'Mudado depois'])
        ->assertSessionHasErrors('body');

    expect($comment->fresh())->body->toBe('Original')->edited_at->toBeNull();
});

test('apagar leva as respostas junto, mesmo de outras pessoas (RF-146)', function () {
    $comment = Comment::factory()->for($this->article)->create();
    $reply = Comment::factory()->replyTo($comment)->create();
    Comment::factory()->replyTo($reply)->create();

    $this->actingAs($comment->author)->delete(route('comments.destroy', $comment))->assertRedirect();

    expect(Comment::query()->count())->toBe(0);
});

test('a autora do artigo apaga comentários no artigo dela (RF-144)', function () {
    $comment = Comment::factory()->for($this->article)->create();

    $this->actingAs(User::factory()->create())->delete(route('comments.destroy', $comment))->assertForbidden();
    $this->actingAs($this->article->author)->delete(route('comments.destroy', $comment))->assertRedirect();

    expect(Comment::query()->count())->toBe(0);
});

test('com o artigo na lixeira, apagar comentário de outra pessoa dá 403, não erro (D123)', function () {
    $comment = Comment::factory()->for($this->article)->create();
    $this->article->delete();

    $this->actingAs(User::factory()->create())->delete(route('comments.destroy', $comment))->assertForbidden();
    $this->actingAs($this->article->author)->delete(route('comments.destroy', $comment))->assertRedirect();

    expect(Comment::query()->count())->toBe(0);
});

test('a administradora apaga como moderação, com item e justificativa na auditoria (RF-145)', function () {
    $admin = User::factory()->admin()->create();
    $comment = Comment::factory()->for($this->article)->create();

    $this->actingAs($admin)
        ->delete(route('comments.moderate', $comment), [])
        ->assertSessionHasErrors(['policy_item', 'reason']);
    $this->actingAs($admin)
        ->delete(route('comments.moderate', $comment), ['policy_item' => '2.1', 'reason' => 'Ataque pessoal à autora.'])
        ->assertRedirect();

    expect(Comment::query()->count())->toBe(0);
    $log = AuditLog::query()->sole();
    expect($log->action)->toBe(AuditAction::CommentDeleted)
        ->and($log->policy_item)->toBe('2.1')
        ->and($log->subject_label)->toContain('@'.$comment->author->username);

    $this->actingAs(User::factory()->create())
        ->delete(route('comments.moderate', Comment::factory()->for($this->article)->create()), ['policy_item' => '2.1', 'reason' => 'Ataque pessoal à autora.'])
        ->assertForbidden();
});

test('com o 2FA ligado, a moderação de comentário pede o 2FA como o painel (D121)', function () {
    config(['auth.admin_two_factor' => true]);
    $admin = User::factory()->admin()->create();
    $comment = Comment::factory()->for($this->article)->create();

    $this->actingAs($admin)
        ->delete(route('comments.moderate', $comment), ['policy_item' => '2.1', 'reason' => 'Ataque pessoal à autora.'])
        ->assertRedirect(route('admin.two-factor.show'));

    expect($comment->fresh())->not->toBeNull()
        ->and(AuditLog::query()->count())->toBe(0);
});

test('apagar a conta apaga os comentários dela (RF-361)', function () {
    $comment = Comment::factory()->for($this->article)->create();

    $comment->author->delete();

    expect(Comment::query()->count())->toBe(0);
});

test('a conversa vem em páginas de 5, com as respostas de cada comentário (D88)', function () {
    $roots = collect(range(1, 6))->map(fn (int $minute) => Comment::factory()
        ->for($this->article)
        ->create(['body' => "Comentário {$minute}", 'created_at' => now()->subHour()->addMinutes($minute)]));
    Comment::factory()->replyTo(Comment::factory()->replyTo($roots[0])->create())->create(['body' => 'Terceiro nível']);
    Comment::factory()->replyTo($roots[5])->create(['body' => 'Resposta da página 2']);

    $this->get(route('articles.show', $this->article->slug))
        ->assertInertia(fn (Assert $page) => $page
            ->where('comments.total', 9)
            ->has('comments.items', 5)
            ->where('comments.page', 1)
            ->where('comments.lastPage', 2)
            ->where('comments.items.0.replies.0.replies.0.body', 'Terceiro nível'));

    $this->get(route('articles.show', [$this->article->slug, 'comentarios' => 2]))
        ->assertInertia(fn (Assert $page) => $page
            ->has('comments.items', 1)
            ->where('comments.items.0.body', 'Comentário 6')
            ->where('comments.items.0.replies.0.body', 'Resposta da página 2'));

    // Página que não existe mostra a mais próxima
    $this->get(route('articles.show', [$this->article->slug, 'comentarios' => 999]))
        ->assertInertia(fn (Assert $page) => $page->where('comments.page', 2)->has('comments.items', 1));
});

test('comentário novo abre a página dele; resposta volta para onde estava', function () {
    Comment::factory()->for($this->article)->count(5)->create(['created_at' => now()->subHour()]);
    $user = User::factory()->create();

    $this->actingAs($user)
        ->post(route('comments.store', $this->article), ['body' => 'Sexto'])
        ->assertRedirect(route('articles.show', [$this->article->slug, 'comentarios' => 2]));

    $this->travel(31)->seconds();
    $this->actingAs($user)
        ->from(route('articles.show', [$this->article->slug, 'comentarios' => 2]))
        ->post(route('comments.store', $this->article), ['body' => 'Resposta', 'parent_id' => Comment::query()->value('id')])
        ->assertRedirect(route('articles.show', [$this->article->slug, 'comentarios' => 2]));
});
