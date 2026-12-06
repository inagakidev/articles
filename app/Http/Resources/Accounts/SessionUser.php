<?php

namespace App\Http\Resources\Accounts;

use App\Models\User;

/**
 * A pessoa logada, como vai para toda página (D122): só o que o cabeçalho,
 * o menu da conta e os formulários usam. Campo novo no modelo não chega ao
 * navegador sem passar por aqui.
 */
class SessionUser
{
    /** @return array<string, mixed> */
    public static function from(User $user): array
    {
        return [
            'id' => $user->id,
            'name' => $user->name,
            'username' => $user->username,
            'email' => $user->email,
            'avatar' => $user->avatar,
            'avatar_color' => $user->avatar_color?->value,
            'email_verified_at' => $user->email_verified_at?->toIso8601String(),
            'is_admin' => $user->is_admin,
        ];
    }
}
