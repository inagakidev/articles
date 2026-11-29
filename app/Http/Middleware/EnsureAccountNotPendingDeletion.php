<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Conta na carência da exclusão fica indisponível: quem entra só vê a tela
 * de cancelar, até confirmar ou sair (RF-038, RF-042, RF-043).
 */
class EnsureAccountNotPendingDeletion
{
    private const ALLOWED = [
        'account.deletion.pending',
        'account.deletion.cancel',
        'account.deletion.keep',
        'logout',
        'locale.update',
        'policies.*',
    ];

    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if ($user === null || ! $user->isPendingDeletion() || $request->routeIs(...self::ALLOWED)) {
            return $next($request);
        }

        return redirect()->route('account.deletion.pending');
    }
}
