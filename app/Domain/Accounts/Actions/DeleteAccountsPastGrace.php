<?php

namespace App\Domain\Accounts\Actions;

use App\Models\User;

/**
 * Rotina do agendador: contas cuja carência acabou saem de vez (RF-045).
 * Conta banida na carência segue a regra do banimento (retida até o fim da
 * contestação, RF-049, RF-226), não esta.
 */
class DeleteAccountsPastGrace
{
    public function __construct(private readonly CompleteAccountDeletion $complete) {}

    public function handle(): void
    {
        User::query()
            ->whereNotNull('deletion_requested_at')
            ->where('deletion_requested_at', '<=', now()->subDays(User::DELETION_GRACE_DAYS))
            ->whereNull('banned_at')
            ->each(fn (User $user) => $this->complete->handle($user));
    }
}
