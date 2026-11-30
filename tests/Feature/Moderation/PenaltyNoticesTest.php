<?php

use App\Domain\Moderation\Actions\BanUser;
use App\Domain\Moderation\Actions\EndExpiredSuspensions;
use App\Domain\Moderation\Actions\SubmitAppeal;
use App\Domain\Moderation\Actions\SuspendUser;
use App\Domain\Moderation\Enums\AppealStatus;
use App\Models\Appeal;
use App\Models\Article;
use App\Models\Penalty;
use App\Models\User;
use App\Notifications\Moderation\AccountBanned;
use App\Notifications\Moderation\AccountReactivated;
use App\Notifications\Moderation\AccountSuspended;
use App\Notifications\Moderation\AppealResult;
use Illuminate\Support\Facades\Notification;

/*
 * Avisos e efeitos das penalidades que faltavam cobrir: o que vai no e-mail
 * (fluxos 6.7 a 6.9), a conta suspensa fora do site (RF-206, RF-317) e a
 * decisão da contestação pelo painel.
 */

beforeEach(function () {
    $this->admin = User::factory()->admin()->create();
    $this->user = User::factory()->create();
});

/** O e-mail de uma notificação, em texto, como a pessoa recebe. */
function mailText(object $notification, User $user): string
{
    return (string) $notification->toMail($user)->render();
}

test('a suspensão avisa por e-mail com motivo, data de fim e link de contestação (6.7)', function () {
    Notification::fake();
    $this->travelTo(now()->setDate(2026, 12, 1)->setTime(12, 0));

    app(SuspendUser::class)->handle($this->user, $this->admin, 7, '2.1', 'Conteúdo usado para propaganda.');

    Notification::assertSentTo($this->user, AccountSuspended::class, function (AccountSuspended $notice, array $channels) {
        $text = mailText($notice, $this->user);

        return $channels === ['mail', 'database']
            && str_contains($text, 'Conteúdo usado para propaganda.')
            && str_contains($text, '2.1')
            && str_contains($text, '8 de dezembro de 2026')
            && str_contains($text, '/contestar/'.$notice->penalty->id);
    });
});

test('o banimento avisa por e-mail com motivo e link de contestação (6.8)', function () {
    Notification::fake();

    app(BanUser::class)->handle($this->user, $this->admin, '3.2', 'Uso repetido de conteúdo proibido.');

    Notification::assertSentTo($this->user, AccountBanned::class, function (AccountBanned $notice) {
        $text = mailText($notice, $this->user);

        return str_contains($text, 'Uso repetido de conteúdo proibido.')
            && str_contains($text, '/contestar/'.$notice->penalty->id);
    });
});

test('no fim do prazo, a conta volta sozinha e a pessoa recebe e-mail (RF-217)', function () {
    app(SuspendUser::class)->handle($this->user, $this->admin, 7, '2.1', 'Conteúdo usado para propaganda.');
    Notification::fake();

    $this->travel(8)->days();
    app(EndExpiredSuspensions::class)->handle();

    expect($this->user->fresh()->isSuspended())->toBeFalse();
    Notification::assertSentTo($this->user, AccountReactivated::class);
});

test('conta suspensa não escreve, não envia, não comenta: tudo leva ao aviso (RF-206, RF-317)', function () {
    $article = Article::factory()->for($this->user, 'author')->create();
    $published = Article::factory()->published()->create();
    app(SuspendUser::class)->handle($this->user, $this->admin, 7, '2.1', 'Conteúdo usado para propaganda.');
    $this->actingAs($this->user->fresh());

    $this->get(route('articles.create'))->assertRedirect(route('penalty.suspended'));
    $this->post(route('articles.submission.store', $article))->assertRedirect(route('penalty.suspended'));
    $this->post(route('comments.store', $published), ['body' => 'Oi'])->assertRedirect(route('penalty.suspended'));
    $this->get(route('profile.edit'))->assertRedirect(route('penalty.suspended'));

    // A página do aviso e as políticas continuam abertas
    $this->get(route('penalty.suspended'))->assertOk();
    $this->get(route('policies.terms'))->assertOk();
});

test('contestação rejeitada pelo painel: a penalidade continua e a pessoa recebe e-mail e aviso com a justificativa (6.9)', function () {
    app(SuspendUser::class)->handle($this->user, $this->admin, 7, '2.1', 'Conteúdo usado para propaganda.');
    $penalty = Penalty::query()->sole();
    app(SubmitAppeal::class)->handle($penalty, $this->user, 'Os links eram da documentação oficial do projeto.');
    $appeal = Appeal::query()->sole();
    Notification::fake();

    $this->actingAs($this->admin)
        ->post(route('admin.appeals.decide', $appeal), [
            'accepted' => false,
            'reason' => 'Os links levavam a uma loja, não à documentação.',
        ])
        ->assertRedirect();

    expect($appeal->fresh()->status)->toBe(AppealStatus::Rejected)
        ->and($this->user->fresh()->isSuspended())->toBeTrue();
    Notification::assertSentTo($this->user, AppealResult::class, function (AppealResult $notice, array $channels) {
        return $channels === ['mail', 'database']
            && ! $notice->accepted
            && str_contains(mailText($notice, $this->user), 'Os links levavam a uma loja, não à documentação.');
    });
});

test('a decisão da contestação exige justificativa e é só da administradora', function () {
    app(SuspendUser::class)->handle($this->user, $this->admin, 7, '2.1', 'Conteúdo usado para propaganda.');
    app(SubmitAppeal::class)->handle(Penalty::query()->sole(), $this->user, 'Os links eram da documentação oficial do projeto.');
    $appeal = Appeal::query()->sole();

    $this->actingAs($this->admin)
        ->post(route('admin.appeals.decide', $appeal), ['accepted' => true, 'reason' => 'curta'])
        ->assertSessionHasErrors('reason');

    $this->actingAs(User::factory()->create())
        ->post(route('admin.appeals.decide', $appeal), ['accepted' => true, 'reason' => 'Uma justificativa longa o bastante.'])
        ->assertForbidden();

    expect($appeal->fresh()->status)->toBe(AppealStatus::Open);
});

test('contestação aceita no banimento: conta e perfil voltam, os conteúdos não (6.9)', function () {
    Article::factory()->for($this->user, 'author')->published()->create();
    app(BanUser::class)->handle($this->user, $this->admin, '3.2', 'Uso repetido de conteúdo proibido.');
    app(SubmitAppeal::class)->handle(Penalty::query()->sole(), $this->user, 'A conta foi invadida e eu já troquei a senha.');

    $this->actingAs($this->admin)->post(route('admin.appeals.decide', Appeal::query()->sole()), [
        'accepted' => true,
        'reason' => 'Ficou comprovado o acesso indevido à conta.',
    ]);

    $user = $this->user->fresh();
    expect($user->isBanned())->toBeFalse()
        ->and(Article::query()->where('user_id', $user->id)->count())->toBe(0);
    $this->get(route('profiles.show', $user->username))->assertOk();
});
