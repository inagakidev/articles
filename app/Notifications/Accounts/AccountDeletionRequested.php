<?php

namespace App\Notifications\Accounts;

use Carbon\CarbonInterface;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/**
 * Confirma o pedido de exclusão, com a data em que a conta sai e como
 * cancelar (RF-202, 6.10).
 */
class AccountDeletionRequested extends Notification implements ShouldQueue
{
    use Queueable;

    public int $tries = 3;

    /** @var list<int> Segundos de espera antes de cada nova tentativa. */
    public array $backoff = [60, 300];

    public function __construct(public readonly CarbonInterface $dueAt)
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
            ->subject(__('mail.account_deletion.requested.subject'))
            ->line(__('mail.account_deletion.requested.intro', ['date' => $this->date()]))
            ->line(__('mail.account_deletion.requested.cancel'))
            ->action(__('mail.account_deletion.requested.action'), route('login'));
    }

    /** "8 de dezembro de 2026", no fuso do público, como nas telas (D99). */
    private function date(): string
    {
        return $this->dueAt->copy()->setTimezone('America/Sao_Paulo')->locale(app()->getLocale())->isoFormat('LL');
    }
}
