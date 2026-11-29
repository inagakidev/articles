<?php

namespace App\Domain\Privacy\Actions;

use App\Domain\Privacy\Enums\DataRequestStatus;
use App\Models\DataRequest;

/**
 * O link do e-mail foi aberto: o pedido entra em análise e o prazo de 15
 * dias começa (RF-386, RF-388). Abrir de novo não muda nada.
 */
class ConfirmDataRequestEmail
{
    public function handle(DataRequest $request): void
    {
        if ($request->status !== DataRequestStatus::AwaitingConfirmation) {
            return;
        }

        $request->forceFill([
            'status' => DataRequestStatus::InReview,
            'confirmed_at' => now(),
        ])->save();
    }
}
