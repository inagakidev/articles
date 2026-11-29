<?php

namespace App\Notifications\Privacy;

use App\Models\DataRequest;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;
use Illuminate\Support\Facades\URL;

/** O link para confirmar o e-mail do pedido, válido por 24 horas (RF-386). */
class ConfirmDataRequest extends Notification implements ShouldQueue
{
    use Queueable;

    public int $tries = 3;

    /** @var list<int> Segundos de espera antes de cada nova tentativa. */
    public array $backoff = [60, 300];

    public function __construct(public readonly DataRequest $request)
    {
        $this->afterCommit();
    }

    /** @return list<string> */
    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $url = URL::temporarySignedRoute(
            'privacy.request.confirm',
            $this->request->created_at->copy()->addHours(DataRequest::CONFIRMATION_HOURS),
            ['dataRequest' => $this->request->id],
        );

        return (new MailMessage)
            ->subject(__('mail.data_request.confirm.subject', ['protocol' => $this->request->protocol]))
            ->line(__('mail.data_request.confirm.intro', ['protocol' => $this->request->protocol]))
            ->action(__('mail.data_request.confirm.action'), $url)
            ->line(__('mail.data_request.confirm.expires'))
            ->line(__('mail.data_request.confirm.not_you'));
    }
}
