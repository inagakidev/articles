<?php

namespace App\Http\Controllers\Accounts;

use App\Domain\Accounts\Actions\CompleteProfileOnboarding;
use App\Domain\Shared\Enums\PastelColor;
use App\Http\Controllers\Controller;
use App\Http\Requests\Accounts\ProfileOnboardingRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/**
 * "Deixe o perfil com a sua cara" (RF-392): aparece uma vez, depois de
 * confirmar o e-mail. Salvar ou pular fecha a etapa e leva à página inicial.
 */
class ProfileOnboardingController extends Controller
{
    public function show(Request $request): Response|RedirectResponse
    {
        $user = $request->user();

        if (! $user->needsProfileOnboarding()) {
            return to_route('home');
        }

        return Inertia::render('onboarding/profile', [
            'profile' => [
                'name' => $user->name,
                'username' => $user->username,
                'bio' => $user->bio,
                'avatar' => $user->avatar,
                'color' => $user->avatar_color?->value,
                'cover' => $user->cover,
            ],
            'colors' => array_column(PastelColor::cases(), 'value'),
            'bioMax' => ProfileOnboardingRequest::BIO_MAX,
        ]);
    }

    public function update(ProfileOnboardingRequest $request, CompleteProfileOnboarding $complete): RedirectResponse
    {
        $complete->handle($request->user(), $request->validated());

        Inertia::flash('toast', ['type' => 'success', 'message' => __('onboarding.profile.saved')]);

        return to_route('home');
    }

    public function skip(Request $request, CompleteProfileOnboarding $complete): RedirectResponse
    {
        $complete->handle($request->user());

        return to_route('home');
    }
}
