<?php

use App\Domain\Articles\Enums\VersionStatus;
use App\Domain\Audit\Actions\RecordAudit;
use App\Domain\Audit\Enums\AuditAction;
use App\Domain\Moderation\Actions\SuspendUser;
use App\Models\Appeal;
use App\Models\Article;
use App\Models\ArticleVersion;
use App\Models\Comment;
use App\Models\DataRequest;
use App\Models\Favorite;
use App\Models\Penalty;
use App\Models\Report;
use App\Models\User;
use Illuminate\Support\Facades\DB;

/*
 * Listagens sem N+1 (p7-09): o número de consultas de cada página não
 * cresce com a quantidade de itens. A proteção do Laravel contra carga
 * preguiçosa só vale para registros vindos em grupo; aqui a página é
 * aberta com 2 e com 6 itens, e as contagens têm de ser iguais.
 */

/** Consultas feitas para abrir a página. */
function queriesFor(string $url): int
{
    DB::flushQueryLog();
    DB::enableQueryLog();
    test()->get($url)->assertOk();
    $count = count(DB::getQueryLog());
    DB::disableQueryLog();

    return $count;
}

/**
 * @param  Closure(int): (Closure(): string)  $seed  Cria N itens e devolve como chegar à página
 */
function expectNoNPlusOne(Closure $seed): void
{
    $few = queriesFor($seed(2)());
    $many = queriesFor($seed(6)());

    expect($many)->toBe($few, "a página fez {$few} consultas com 2 itens e {$many} com 6");
}

test('listagem de artigos', function () {
    expectNoNPlusOne(function (int $n) {
        Article::factory()->published()->count($n)->create();

        return fn () => '/artigos';
    });
});

test('perfil com artigos', function () {
    $author = User::factory()->create(['username' => 'autora']);

    expectNoNPlusOne(function (int $n) use ($author) {
        Article::factory()->for($author, 'author')->published()->count($n)->create();

        return fn () => '/@autora';
    });
});

test('leitura com comentários, respostas e curtidas', function () {
    $article = Article::factory()->published()->create();

    expectNoNPlusOne(function (int $n) use ($article) {
        Comment::query()->where('article_id', $article->id)->delete();
        foreach (range(1, $n) as $i) {
            $comment = Comment::factory()->for($article)->create();
            Comment::factory()->replyTo($comment)->create();
            DB::table('comment_likes')->insert(['comment_id' => $comment->id, 'user_id' => User::factory()->create()->id, 'created_at' => now()]);
        }

        return fn () => '/artigos/'.$article->slug;
    });
});

test('leitura com comentários, vista por quem participa', function () {
    $article = Article::factory()->published()->create();
    $this->actingAs(User::factory()->create());

    expectNoNPlusOne(function (int $n) use ($article) {
        Comment::query()->where('article_id', $article->id)->delete();
        Comment::factory()->for($article)->count($n)->create();

        return fn () => '/artigos/'.$article->slug;
    });
});

test('favoritos', function () {
    $user = User::factory()->create();
    $this->actingAs($user);

    expectNoNPlusOne(function (int $n) use ($user) {
        foreach (Article::factory()->published()->count($n)->create() as $article) {
            Favorite::query()->create(['article_id' => $article->id, 'user_id' => $user->id]);
        }

        return fn () => '/favoritos';
    });
});

test('notificações', function () {
    $author = User::factory()->create();

    expectNoNPlusOne(function (int $n) use ($author) {
        $article = Article::factory()->for($author, 'author')->published()->create();
        foreach (range(1, $n) as $i) {
            $this->actingAs(User::factory()->create())->post(route('comments.store', $article), ['body' => "Comentário {$i}"]);
        }
        $this->actingAs($author);

        return fn () => '/notificacoes';
    });
});

test('meus artigos', function () {
    $user = User::factory()->create();
    $this->actingAs($user);

    expectNoNPlusOne(function (int $n) use ($user) {
        foreach (range(1, $n) as $i) {
            $article = Article::factory()->for($user, 'author')->published()->create();
            ArticleVersion::factory()->for($article)->create(['status' => VersionStatus::Pending, 'submitted_at' => now()]);
        }

        return fn () => '/my-articles';
    });
});

test('painel: fila de aprovação', function () {
    $this->actingAs(User::factory()->admin()->create());

    expectNoNPlusOne(function (int $n) {
        foreach (range(1, $n) as $i) {
            ArticleVersion::factory()->for(Article::factory())->create(['status' => VersionStatus::Pending, 'submitted_at' => now()->subHours($i)]);
        }

        return fn () => '/admin/queue';
    });
});

test('painel: denúncias', function () {
    $this->actingAs(User::factory()->admin()->create());

    expectNoNPlusOne(function (int $n) {
        foreach (range(1, $n) as $i) {
            $article = Article::factory()->published()->create();
            $comment = Comment::factory()->for($article)->create();
            foreach (['article' => $article->id, 'comment' => $comment->id, 'profile' => $article->user_id] as $target => $id) {
                Report::query()->create(['reporter_id' => User::factory()->create()->id, 'target' => $target, 'target_id' => $id, 'reason' => 'spam']);
            }
        }

        return fn () => '/admin/reports';
    });
});

test('painel: usuários', function () {
    $this->actingAs(User::factory()->admin()->create());

    expectNoNPlusOne(function (int $n) {
        User::factory()->count($n)->create();

        return fn () => '/admin/users';
    });
});

test('painel: contestações', function () {
    $admin = User::factory()->admin()->create();
    $this->actingAs($admin);

    expectNoNPlusOne(function (int $n) use ($admin) {
        foreach (range(1, $n) as $i) {
            $user = User::factory()->create();
            app(SuspendUser::class)->handle($user, $admin, 7, '2.1', 'Spam.');
            Appeal::query()->create(['penalty_id' => Penalty::query()->where('user_id', $user->id)->value('id'), 'user_id' => $user->id, 'justification' => 'Não foi spam.']);
        }

        return fn () => '/admin/appeals';
    });
});

test('painel: pedidos de dados', function () {
    $this->actingAs(User::factory()->admin()->create());

    expectNoNPlusOne(function (int $n) {
        foreach (range(1, $n) as $i) {
            DataRequest::query()->create([
                'protocol' => "LGPD-2026-{$n}{$i}", 'type' => 'access', 'name' => 'Lia', 'email' => "lia{$i}@exemplo.dev",
                'locale' => 'pt_BR', 'status' => 'in_review', 'confirmed_at' => now(),
            ]);
        }

        return fn () => '/admin/data-requests';
    });
});

test('painel: auditoria', function () {
    $admin = User::factory()->admin()->create();
    $this->actingAs($admin);

    expectNoNPlusOne(function (int $n) use ($admin) {
        foreach (range(1, $n) as $i) {
            app(RecordAudit::class)->handle($admin, AuditAction::TagBlocked, "#tag{$n}{$i}", policyItem: '1.2', reason: 'Spam.');
        }

        return fn () => '/admin/audit';
    });
});
