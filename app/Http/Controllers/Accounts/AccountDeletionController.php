<?php

namespace App\Http\Controllers\Accounts;

use App\Domain\Accounts\Actions\CancelAccountDeletion;
use App\Domain\Accounts\Actions\RequestAccountDeletion;
use App\Domain\Accounts\Exceptions\AccountDeletionRefused;
use App\Http\Controllers\Controller;
use App\Http\Requests\Accounts\AccountDeletionRequest;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Exclusão voluntária da conta (pranchas "Excluir conta", "Exclusão
 * solicitada" e "Cancelar exclusão", RF-036 a RF-046).
 */
class AccountDeletionController extends Controller
{
    /** Pede a exclusão e sai da conta, que fica indisponível na carência. */
    public function store(AccountDeletionRequest $request, RequestAccountDeletion $requestDeletion): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();

        try {
            $requestDeletion->handle($user);
        } catch (AccountDeletionRefused $refused) {
            Inertia::flash('toast', ['type' => 'error', 'message' => __($refused->getMessage())]);

            return back();
        }

        $this->signOut($request);
        // Depois de sair: a página seguinte mostra a data e o e-mail uma vez
        $request->session()->flash('deletion', [
            'dueAt' => $user->deletionDueAt()?->toIso8601String(),
            'email' => $user->email,
        ]);

        return redirect()->route('account.deletion.requested');
    }

    /** "Pedido de exclusão recebido": só logo depois do pedido. */
    public function requested(Request $request): Response|RedirectResponse
    {
        $deletion = $request->session()->get('deletion');

        if (! is_array($deletion)) {
            return redirect()->route('home');
        }

        return Inertia::render('account/deletion-requested', $deletion);
    }

    /** Quem entra na carência só vê esta tela até decidir (RF-042, RF-043). */
    public function pending(Request $request): Response|RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();
        $dueAt = $user->deletionDueAt();

        if ($dueAt === null) {
            return redirect()->route('home');
        }

        return Inertia::render('account/deletion-pending', [
            'dueAt' => $dueAt->toIso8601String(),
            'daysLeft' => max(1, (int) ceil(now()->diffInDays($dueAt))),
        ]);
    }

    public function cancel(Request $request, CancelAccountDeletion $cancel): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();
        $cancel->handle($user);

        Inertia::flash('toast', ['type' => 'success', 'message' => __('account.deletion.cancelled')]);

        return redirect()->intended(route('home'));
    }

    /** "Manter a exclusão e sair": o prazo segue igual (RF-044). */
    public function keep(Request $request): RedirectResponse
    {
        $this->signOut($request);

        return redirect()->route('home');
    }

    private function signOut(Request $request): void
    {
        Auth::guard('web')->logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();
        // Como no "Sair": o histórico da conta não volta pelo navegador (D122)
        Inertia::clearHistory();
    }
}
