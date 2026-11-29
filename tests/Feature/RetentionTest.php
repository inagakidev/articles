<?php

use App\Domain\Accounts\Actions\ExpireEmailChanges;
use App\Domain\Audit\Actions\AnonymizeRemovedAccount;
use App\Domain\Audit\Actions\RecordAudit;
use App\Domain\Audit\Enums\AuditAction;
use App\Domain\Moderation\Rules\AuditLabel;
use App\Domain\Moderation\Rules\PenaltyLabel;
use App\Models\Article;
use App\Models\AuditLog;
use App\Models\Report;
use App\Models\User;

/*
 * Retenção de dados (REQUIREMENTS.md §2.23, p6-14): cada prazo da tabela tem
 * uma rotina testada. Os prazos que já tinham teste no arquivo do assunto:
 *
 * | Dado                                  | Teste                                               |
 * | ------------------------------------- | --------------------------------------------------- |
 * | Conta em carência de exclusão         | Accounts/AccountDeletionTest ("ao fim da carência") |
 * | Conta de usuário banido               | Moderation/PenaltyRulesTest                         |
 * | Conta nunca verificada                | Accounts/VerificationFlowTest                       |
 * | Artigo na lixeira                     | Articles/TrashTest, Moderation/PenaltyRulesTest     |
 * | Versões substituídas                  | Articles/VersionRetentionTest                       |
 * | Imagem sem versão que a use           | Articles/ArticleImagesTest                          |
 * | Notificações                          | Notifications/NotificationsTest                     |
 * | Tentativas suspeitas de login         | Auth/LoginLockoutTest                               |
 * | Jobs com falha                        | ScheduleTest                                        |
 *
 * Aqui ficam os que entraram com a fatia 23: troca de e-mail, denúncias
 * encerradas e a auditoria de conta excluída (D101).
 */

test('troca de e-mail não confirmada em 24 horas é cancelada', function () {
    $pending = User::factory()->create([
        'pending_email' => 'nova@exemplo.dev',
        'pending_email_expires_at' => now()->addHours(24),
    ]);

    expect(app(ExpireEmailChanges::class)->handle())->toBe(0);

    $this->travel(24)->hours();

    expect(app(ExpireEmailChanges::class)->handle())->toBe(1)
        ->and($pending->fresh()->pending_email)->toBeNull()
        ->and($pending->fresh()->pending_email_expires_at)->toBeNull();
});

test('denúncias encerradas saem 12 meses depois da decisão; abertas ficam', function () {
    $reporter = User::factory()->create();
    $target = User::factory()->create();
    $report = fn (array $data) => Report::query()->create([
        'reporter_id' => $reporter->id, 'target' => 'profile', 'target_id' => $target->id, 'reason' => 'spam', ...$data,
    ]);

    $decided = $report(['status' => 'dismissed', 'open' => null, 'decided_at' => now()]);
    $open = $report(['reporter_id' => User::factory()->create()->id]);

    $this->travelTo(now()->addMonths(12)->subDay());
    $this->artisan('model:prune', ['--model' => [Report::class]]);
    expect(Report::query()->find($decided->id))->not->toBeNull();

    $this->travel(2)->days();
    $this->artisan('model:prune', ['--model' => [Report::class]]);

    expect(Report::query()->find($decided->id))->toBeNull()
        ->and(Report::query()->find($open->id))->not->toBeNull();
});

test('na saída da conta, a auditoria a anonimiza e apaga os registros dela 12 meses depois', function () {
    $admin = User::factory()->admin()->create();
    $user = User::factory()->create(['username' => 'rafa', 'name' => 'Rafa Moreira']);
    $other = User::factory()->create(['username' => 'rafael', 'name' => 'Rafael Lima']);
    $article = Article::factory()->for($user, 'author')->published()->create();
    $audit = app(RecordAudit::class);

    $audit->handle($admin, AuditAction::UserSuspended, PenaltyLabel::user($user), $user, '2.1', 'Spam.');
    $audit->handle($admin, AuditAction::ArticleUnpublished, AuditLabel::article($article, 'Filas no Laravel'), $article, '4.2', 'Sem fontes.');
    // Outra conta com username parecido não é tocada
    $audit->handle($admin, AuditAction::UserSuspended, PenaltyLabel::user($other), $other, '2.1', 'Spam.');

    $user->delete();
    $anonymous = AnonymizeRemovedAccount::label($user);

    [$own, $aboutArticle, $untouched] = AuditLog::query()->orderBy('id')->get()->all();

    expect($own->subject_label)->toBe("@{$anonymous} — {$anonymous}")
        ->and($own->subject_removed_at)->not->toBeNull()
        ->and($aboutArticle->subject_label)->toBe("“Filas no Laravel” de @{$anonymous}")
        ->and($aboutArticle->subject_removed_at)->toBeNull()
        ->and($untouched->subject_label)->toBe('@rafael — Rafael Lima');

    $this->travelTo(now()->addMonths(12)->addDay());
    $this->artisan('model:prune', ['--model' => [AuditLog::class]]);

    expect(AuditLog::query()->pluck('id')->all())->toBe([$aboutArticle->id, $untouched->id]);
});

test('conta que sai pela limpeza diária também encerra denúncias e anonimiza a auditoria', function () {
    $user = User::factory()->unverified()->create(['username' => 'sumiu']);
    $user->forceFill(['created_at' => now()->subDays(8)])->save();
    $report = Report::query()->create([
        'reporter_id' => User::factory()->create()->id, 'target' => 'profile', 'target_id' => $user->id, 'reason' => 'spam',
    ]);
    app(RecordAudit::class)->handle(User::factory()->admin()->create(), AuditAction::UserSuspended, PenaltyLabel::user($user), $user, '2.1', 'Spam.');

    $this->artisan('model:prune', ['--model' => [User::class]]);

    expect(User::query()->find($user->id))->toBeNull()
        ->and($report->fresh()->status->value)->not->toBe('open')
        ->and(AuditLog::query()->sole()->subject_label)->not->toContain('@sumiu');
});
