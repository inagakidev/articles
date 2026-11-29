<?php

namespace App\Notifications\Accounts;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/**
 * A conta saiu de vez (RF-202). Vai para o endereço guardado antes da
 * exclusão, já que a conta não existe mais.
 */
class AccountDeleted extends Notification implements ShouldQueue
{
    use Queueable;

    public int $tries = 3;

    /** @var list<int> Segundos de espera antes de cada nova tentativa. */
    public array $backoff = [60, 300];

    public function __construct()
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
            ->subject(__('mail.account_deletion.completed.subject'))
            ->line(__('mail.account_deletion.completed.intro'))
            ->line(__('mail.account_deletion.completed.articles'))
            ->line(__('mail.account_deletion.completed.again'));
    }
}
