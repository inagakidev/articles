<?php

namespace App\Http\Responses;

use Illuminate\Http\RedirectResponse;
use Laravel\Fortify\Contracts\VerifyEmailResponse;

/**
 * Depois de confirmar o e-mail: na primeira vez, a etapa "Deixe o perfil com
 * a sua cara" (RF-392); depois dela, a tela "E-mail confirmado".
 */
class EmailVerifiedResponse implements VerifyEmailResponse
{
    public function toResponse($request): RedirectResponse
    {
        return redirect()->route($request->user()?->needsProfileOnboarding()
            ? 'onboarding.profile'
            : 'verification.confirmed');
    }
}
