<?php

namespace App\Domain\Accounts\Actions;

use App\Models\User;

/**
 * Fecha a etapa "Deixe o perfil com a sua cara" (RF-392): guarda a cor e a
 * bio escolhidas, quando houver, e marca a etapa como vista. Pular também
 * fecha a etapa; tudo continua editável em "Seu perfil".
 *
 * @phpstan-type Appearance array{bio?: string|null, avatar_color?: string|null}
 */
class CompleteProfileOnboarding
{
    /** @param  Appearance  $appearance */
    public function handle(User $user, array $appearance = []): void
    {
        $user->fill(array_intersect_key($appearance, array_flip(['bio', 'avatar_color'])));
        $user->forceFill(['profile_onboarded_at' => $user->profile_onboarded_at ?? now()])->save();
    }
}
