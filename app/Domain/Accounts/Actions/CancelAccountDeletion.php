<?php

namespace App\Domain\Accounts\Actions;

use App\Models\User;
use App\Notifications\Accounts\AccountDeletionCancelled;

/**
 * Cancela a exclusão na carência (RF-046): perfil, comentários e curtidas
 * voltam a aparecer, e os artigos e rascunhos continuam onde estavam.
 * Penalidades aplicadas nesse meio-tempo continuam valendo (RF-048).
 */
class CancelAccountDeletion
{
    public function handle(User $user): void
    {
        if (! $user->isPendingDeletion()) {
            return;
        }

        $user->forceFill(['deletion_requested_at' => null])->save();
        $user->notify(new AccountDeletionCancelled);
    }
}
