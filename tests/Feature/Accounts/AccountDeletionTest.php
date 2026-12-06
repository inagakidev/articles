<?php

use App\Domain\Accounts\Actions\DeleteAccountsPastGrace;
use App\Domain\Accounts\Actions\RequestAccountDeletion;
use App\Domain\Accounts\Exceptions\AccountDeletionRefused;
use App\Domain\Articles\Enums\VersionStatus;
use App\Domain\Moderation\Actions\SuspendUser;
use App\Models\Article;
use App\Models\ArticleVersion;
use App\Models\Comment;
use App\Models\Favorite;
use App\Models\Report;
use App\Models\User;
use App\Notifications\Accounts\AccountDeleted;
use App\Notifications\Accounts\AccountDeletionCancelled;
use App\Notifications\Accounts\AccountDeletionRequested;
use Illuminate\Notifications\AnonymousNotifiable;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Storage;
use Illuminate\Testing\TestResponse;
use Inertia\Testing\AssertableInertia as Assert;

/*
 * Exclusão voluntária da conta (RF-036 a RF-065, RF-277 a RF-284): o pedido,
 * os 20 dias de carência, o cancelamento e a exclusão definitiva.
 */

beforeEach(function () {
    Notification::fake();
    $this->user = User::factory()->create(['name' => 'Lia Martins', 'username' => 'lia-martins']);
});

function requestDeletion(User $user, array $data = []): TestResponse
{
    return test()->actingAs($user)->post(route('account.deletion.store'), [
        'password' => 'password',
        'understood' => '1',
        ...$data,
    ]);
}

test('o pedido abre a carência, tira as versões da fila, avisa por e-mail e sai da conta', function () {
    $article = Article::factory()->for($this->user, 'author')->create();
    $pending = ArticleVersion::factory()->for($article)->create(['status' => VersionStatus::Pending, 'submitted_at' => now()]);

    requestDeletion($this->user)->assertRedirect(route('account.deletion.requested'));

    $user = $this->user->fresh();
    expect($user->isPendingDeletion())->toBeTrue()
        ->and($user->deletionDueAt()->toDateString())->toBe(now()->addDays(20)->toDateString())
        ->and($pending->fresh()->status)->toBe(VersionStatus::Draft);
    $this->assertGuest();
    Notification::assertSentTo($user, AccountDeletionRequested::class);

    // A página seguinte mostra a data e o e-mail, uma vez
    $this->get(route('account.deletion.requested'))->assertInertia(fn (Assert $page) => $page
        ->component('account/deletion-requested')
        ->where('email', $user->email));
    $this->get(route('account.deletion.requested'))->assertRedirect(route('home'));
});

test('o pedido exige a senha certa e a confirmação', function () {
    requestDeletion($this->user, ['password' => 'errada'])->assertSessionHasErrors('password');
    requestDeletion($this->user, ['understood' => null])->assertSessionHasErrors('understood');

    expect($this->user->fresh()->isPendingDeletion())->toBeFalse();
});

test('a administradora e quem está suspensa não pedem a exclusão', function () {
    $admin = User::factory()->admin()->create();

    expect(fn () => app(RequestAccountDeletion::class)->handle($admin))
        ->toThrow(AccountDeletionRefused::class);

    app(SuspendUser::class)->handle($this->user, $admin, 7, '2.1', 'Spam.');

    expect(fn () => app(RequestAccountDeletion::class)->handle($this->user->fresh()))
        ->toThrow(AccountDeletionRefused::class);
});

test('na carência, perfil, comentários e curtidas somem; os artigos ficam, sem link para o perfil', function () {
    $article = Article::factory()->published()->create();
    $own = Article::factory()->for($this->user, 'author')->published()->create();
    Comment::factory()->for($article)->create(['user_id' => $this->user->id, 'body' => 'Comentário da Lia']);
    DB::table('article_likes')->insert(['article_id' => $article->id, 'user_id' => $this->user->id, 'created_at' => now()]);

    app(RequestAccountDeletion::class)->handle($this->user);
    auth()->logout();

    $this->get(route('profiles.show', 'lia-martins'))->assertNotFound();
    $this->get(route('articles.show', $article->slug))->assertInertia(fn (Assert $page) => $page
        ->where('likes.count', 0)
        ->where('comments.total', 0));
    $this->get(route('articles.show', $own->slug))->assertInertia(fn (Assert $page) => $page
        ->where('article.author.name', 'Lia Martins')
        ->where('article.author.username', null));
});

test('quem entra na carência só vê a tela de cancelar', function () {
    app(RequestAccountDeletion::class)->handle($this->user);

    $this->actingAs($this->user->fresh())->get(route('articles.index'))
        ->assertRedirect(route('account.deletion.pending'));
    $this->get(route('account.deletion.pending'))->assertInertia(fn (Assert $page) => $page
        ->component('account/deletion-pending')
        ->where('daysLeft', 20));
});

test('cancelar devolve a conta, avisa por e-mail e mantém a penalidade da carência', function () {
    $article = Article::factory()->published()->create();
    DB::table('article_likes')->insert(['article_id' => $article->id, 'user_id' => $this->user->id, 'created_at' => now()]);
    app(RequestAccountDeletion::class)->handle($this->user);
    app(SuspendUser::class)->handle($this->user->fresh(), User::factory()->admin()->create(), 7, '2.1', 'Spam.');

    $this->actingAs($this->user->fresh())->post(route('account.deletion.cancel'))
        ->assertRedirect(route('home'));

    $user = $this->user->fresh();
    expect($user->isPendingDeletion())->toBeFalse()
        ->and($user->isSuspended())->toBeTrue();
    Notification::assertSentTo($user, AccountDeletionCancelled::class);

    auth()->logout();
    $this->get(route('articles.show', $article->slug))->assertInertia(fn (Assert $page) => $page
        ->where('likes.count', 1));
});

test('manter a exclusão sai da conta sem reiniciar o prazo', function () {
    app(RequestAccountDeletion::class)->handle($this->user);
    $requestedAt = $this->user->fresh()->deletion_requested_at;

    $this->travel(3)->days();
    $this->actingAs($this->user->fresh())->post(route('account.deletion.keep'))
        ->assertRedirect(route('home'));

    $this->assertGuest();
    expect($this->user->fresh()->deletion_requested_at->equalTo($requestedAt))->toBeTrue();

    // Como no "Sair", a próxima página descarta o histórico da conta (D122)
    expect($this->get(route('home'))->inertiaPage())->toHaveKey('clearHistory', true);
});

test('ao fim da carência, a conta sai: publicados ficam anônimos, o resto é apagado', function () {
    $other = User::factory()->create();
    $published = Article::factory()->for($this->user, 'author')->published()->create();
    $oldVersion = ArticleVersion::factory()->for($published)->create(['status' => VersionStatus::Rejected]);
    $draft = Article::factory()->for($this->user, 'author')->create();
    ArticleVersion::factory()->for($draft)->create();
    $trashed = Article::factory()->for($this->user, 'author')->published()->create();
    $trashed->delete();

    // Comentário dela com resposta de outra pessoa, que sai junto (RF-278)
    $elsewhere = Article::factory()->published()->create();
    $comment = Comment::factory()->for($elsewhere)->create(['user_id' => $this->user->id]);
    $reply = Comment::factory()->replyTo($comment)->create(['user_id' => $other->id]);
    DB::table('article_likes')->insert(['article_id' => $elsewhere->id, 'user_id' => $this->user->id, 'created_at' => now()]);
    Favorite::query()->create(['article_id' => $elsewhere->id, 'user_id' => $this->user->id]);

    // Denúncias: contra o artigo que fica, contra o perfil e feitas por ela
    $onArticle = Report::query()->create(['reporter_id' => $other->id, 'target' => 'article', 'target_id' => $published->id, 'reason' => 'spam']);
    $onProfile = Report::query()->create(['reporter_id' => $other->id, 'target' => 'profile', 'target_id' => $this->user->id, 'reason' => 'spam']);
    $byHer = Report::query()->create(['reporter_id' => $this->user->id, 'target' => 'article', 'target_id' => $elsewhere->id, 'reason' => 'spam']);

    app(RequestAccountDeletion::class)->handle($this->user);
    $email = $this->user->email;

    // Ainda na carência: nada sai
    $this->travel(19)->days();
    app(DeleteAccountsPastGrace::class)->handle();
    expect(User::query()->find($this->user->id))->not->toBeNull();

    $this->travel(1)->days();
    app(DeleteAccountsPastGrace::class)->handle();

    expect(User::query()->find($this->user->id))->toBeNull()
        ->and($published->fresh()->user_id)->toBeNull()
        ->and(ArticleVersion::query()->where('article_id', $published->id)->pluck('id')->all())->toBe([$published->current_version_id])
        ->and(ArticleVersion::query()->find($oldVersion->id))->toBeNull()
        ->and(Article::withTrashed()->find($draft->id))->toBeNull()
        ->and(Article::withTrashed()->find($trashed->id))->toBeNull()
        ->and(Comment::query()->whereKey([$comment->id, $reply->id])->count())->toBe(0)
        ->and(DB::table('article_likes')->where('article_id', $elsewhere->id)->count())->toBe(0)
        ->and(Favorite::query()->where('article_id', $elsewhere->id)->count())->toBe(0)
        ->and($onArticle->fresh()->status->value)->toBe('open')
        ->and($onProfile->fresh()?->status->value)->not->toBe('open')
        ->and(Report::query()->find($byHer->id))->toBeNull();

    Notification::assertSentOnDemand(AccountDeleted::class, fn ($notification, $channels, AnonymousNotifiable $notifiable) => $notifiable->routes['mail'] === $email);

    // O artigo segue no ar, como de autor removido (RF-051)
    $this->get(route('articles.show', $published->slug))->assertInertia(fn (Assert $page) => $page
        ->where('article.author.username', null)
        ->where('article.author.name', __('article.removed_author')));
});

test('ao fim da carência, a foto e a capa do perfil saem do disco', function () {
    Storage::fake('media');
    Storage::disk('media')->put('avatars/11111111-1111-1111-1111-111111111111.webp', 'foto');
    Storage::disk('media')->put('covers/22222222-2222-2222-2222-222222222222.webp', 'capa');
    $this->user->forceFill([
        'avatar_path' => 'avatars/11111111-1111-1111-1111-111111111111.webp',
        'cover_path' => 'covers/22222222-2222-2222-2222-222222222222.webp',
    ])->save();

    app(RequestAccountDeletion::class)->handle($this->user);
    $this->travel(20)->days();
    app(DeleteAccountsPastGrace::class)->handle();

    expect(User::query()->find($this->user->id))->toBeNull();
    Storage::disk('media')->assertMissing('avatars/11111111-1111-1111-1111-111111111111.webp');
    Storage::disk('media')->assertMissing('covers/22222222-2222-2222-2222-222222222222.webp');
});

test('conta banida na carência segue a regra do banimento, não a da exclusão', function () {
    app(RequestAccountDeletion::class)->handle($this->user);
    $this->user->forceFill(['banned_at' => now()])->save();

    $this->travel(21)->days();
    app(DeleteAccountsPastGrace::class)->handle();

    expect(User::query()->find($this->user->id))->not->toBeNull();
});
