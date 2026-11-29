<?php

namespace App\Notifications\Privacy;

use App\Models\DataRequest;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/** A resposta ao pedido, com o que foi feito ou os dados (RF-388). */
class DataRequestAnswered extends Notification implements ShouldQueue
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
        return (new MailMessage)
            ->subject(__('mail.data_request.answered.subject', ['protocol' => $this->request->protocol]))
            ->greeting(__('mail.data_request.answered.greeting', ['name' => $this->request->name]))
            ->line(__('mail.data_request.answered.intro', ['protocol' => $this->request->protocol]))
            ->line((string) $this->request->answer);
    }
}
