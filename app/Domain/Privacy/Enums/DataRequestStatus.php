<?php

namespace App\Domain\Privacy\Enums;

/** As etapas do pedido (RF-387): recebido, confirmado e em análise, respondido. */
enum DataRequestStatus: string
{
    /** Recebido; esperando a pessoa abrir o link do e-mail (até 24 horas). */
    case AwaitingConfirmation = 'awaiting_confirmation';

    /** E-mail confirmado: a análise começa e o prazo de 15 dias corre. */
    case InReview = 'in_review';

    case Answered = 'answered';
}
