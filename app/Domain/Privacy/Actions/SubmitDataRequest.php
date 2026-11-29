<?php

namespace App\Domain\Privacy\Actions;

use App\Domain\Privacy\Enums\DataRequestStatus;
use App\Domain\Privacy\Enums\DataRequestType;
use App\Models\DataRequest;
use App\Notifications\Privacy\ConfirmDataRequest;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;

/**
 * Recebe o pedido (RF-384, RF-385), dá o número de protocolo (RF-387) e
 * manda o link para confirmar o e-mail, válido por 24 horas (RF-386).
 */
class SubmitDataRequest
{
    /** @param  array{type: string, name: string, email: string, details?: string|null}  $data */
    public function handle(array $data, string $locale): DataRequest
    {
        $request = DB::transaction(function () use ($data, $locale) {
            $request = DataRequest::query()->create([
                'type' => DataRequestType::from($data['type']),
                'name' => $data['name'],
                'email' => mb_strtolower($data['email']),
                'details' => $data['details'] ?? null,
                'locale' => $locale,
                'status' => DataRequestStatus::AwaitingConfirmation,
            ]);
            $request->forceFill(['protocol' => sprintf('LGPD-%d-%04d', $request->created_at->year, $request->id)])->save();

            return $request;
        });

        Notification::route('mail', $request->email)
            ->notify((new ConfirmDataRequest($request))->locale($locale));

        return $request;
    }
}
