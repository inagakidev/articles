<?php

namespace App\Http\Controllers\Settings;

use App\Domain\Accounts\Actions\RemoveCover;
use App\Domain\Accounts\Actions\UpdateCover;
use App\Http\Controllers\Controller;
use App\Http\Requests\Settings\CoverUpdateRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;

/** Trocar ou tirar a capa do perfil (RF-391). */
class CoverController extends Controller
{
    public function store(CoverUpdateRequest $request, UpdateCover $update): RedirectResponse
    {
        $update->handle($request->user(), $request->file('cover'));

        Inertia::flash('toast', ['type' => 'success', 'message' => __('settings.cover.saved')]);

        // De volta a quem enviou: "Seu perfil" ou a etapa do primeiro acesso
        return back(fallback: route('profile.edit'));
    }

    public function destroy(Request $request, RemoveCover $remove): RedirectResponse
    {
        $remove->handle($request->user());

        Inertia::flash('toast', ['type' => 'success', 'message' => __('settings.cover.removed')]);

        return back(fallback: route('profile.edit'));
    }
}
