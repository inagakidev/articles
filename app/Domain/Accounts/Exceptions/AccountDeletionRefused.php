<?php

namespace App\Domain\Accounts\Exceptions;

use RuntimeException;

class AccountDeletionRefused extends RuntimeException
{
    /** A administradora é a única conta do painel; sair deixaria o site sem moderação. */
    public static function administrator(): self
    {
        return new self('account.deletion.refused.admin');
    }

    /** Quem está suspensa só pede a exclusão depois que a suspensão termina (RF-050). */
    public static function penalized(): self
    {
        return new self('account.deletion.refused.penalized');
    }

    public static function alreadyRequested(): self
    {
        return new self('account.deletion.refused.requested');
    }
}
