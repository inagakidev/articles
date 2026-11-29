<?php

namespace App\Domain\Accounts\Actions;

use App\Models\User;

/**
 * Rotina do agendador: troca de e-mail não confirmada em 24 horas é
 * cancelada (RF-030, §2.23). A tela já a trata como vencida; aqui o endereço
 * novo deixa de ficar guardado.
 */
class ExpireEmailChanges
{
    public function handle(): int
    {
        return User::query()
            ->whereNotNull('pending_email')
            ->where('pending_email_expires_at', '<=', now())
            ->update(['pending_email' => null, 'pending_email_expires_at' => null]);
    }
}
