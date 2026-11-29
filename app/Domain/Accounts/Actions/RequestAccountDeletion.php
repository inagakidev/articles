<?php

namespace App\Domain\Accounts\Actions;

use App\Domain\Accounts\Exceptions\AccountDeletionRefused;
use App\Domain\Articles\Actions\WithdrawPending;
use App\Models\Article;
use App\Models\User;
use App\Notifications\Accounts\AccountDeletionRequested;
use Illuminate\Support\Facades\DB;

/**
 * Pedido de exclusão da própria conta (RF-036 a RF-044): abre os 20 dias de
 * carência, em que a conta fica indisponível, e tira da fila as versões em
 * revisão, que voltam a rascunho (RF-062). O e-mail confirma o pedido
 * (RF-202).
 */
class RequestAccountDeletion
{
    public function __construct(private readonly WithdrawPending $withdraw) {}

    public function handle(User $user): void
    {
        if ($user->is_admin) {
            throw AccountDeletionRefused::administrator();
        }

        if ($user->isPenalized()) {
            throw AccountDeletionRefused::penalized();
        }

        if ($user->isPendingDeletion()) {
            throw AccountDeletionRefused::alreadyRequested();
        }

        DB::transaction(function () use ($user) {
            $user->forceFill(['deletion_requested_at' => now()])->save();

            Article::query()->where('user_id', $user->id)->withTrashed()->get()
                ->each(fn (Article $article) => $this->withdraw->handle($article, WithdrawPending::KEEP_DRAFT));

            $user->notify(new AccountDeletionRequested($user->deletionDueAt() ?? now()));
        });
    }
}
