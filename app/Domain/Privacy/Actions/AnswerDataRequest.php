<?php

namespace App\Domain\Privacy\Actions;

use App\Domain\Audit\Actions\RecordAudit;
use App\Domain\Audit\Enums\AuditAction;
use App\Domain\Privacy\Enums\DataRequestStatus;
use App\Domain\Privacy\Exceptions\DataRequestRefused;
use App\Models\DataRequest;
use App\Models\User;
use App\Notifications\Privacy\DataRequestAnswered;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;

/**
 * A administradora responde o pedido: a resposta vai por e-mail e a
 * decisão fica na auditoria, sem o nome nem o e-mail de quem pediu
 * (RF-388, RF-058).
 */
class AnswerDataRequest
{
    public function __construct(private readonly RecordAudit $audit) {}

    public function handle(DataRequest $request, User $admin, string $answer): void
    {
        if ($request->status !== DataRequestStatus::InReview) {
            throw DataRequestRefused::notInReview();
        }

        DB::transaction(function () use ($request, $admin, $answer) {
            $request->forceFill([
                'status' => DataRequestStatus::Answered,
                'answer' => $answer,
                'answered_by_id' => $admin->id,
                'answered_at' => now(),
            ])->save();

            $this->audit->handle($admin, AuditAction::DataRequestAnswered, (string) $request->protocol, $request, details: [
                'type' => $request->type->value,
            ]);
        });

        Notification::route('mail', $request->email)
            ->notify((new DataRequestAnswered($request))->locale($request->locale));
    }
}
