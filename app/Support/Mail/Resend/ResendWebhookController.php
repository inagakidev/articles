<?php

namespace App\Support\Mail\Resend;

use App\Support\Mail\Events\EmailBounced;
use App\Support\Mail\Events\EmailComplained;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

/**
 * Adaptador do Resend para os avisos de entrega (D71, D106): traduz o
 * bounce definitivo e a reclamação para os eventos próprios da aplicação,
 * que não sabem qual provedor avisou. O resto (entregue, aberto, bounce
 * temporário) é aceito e ignorado, para o Resend não reenviar.
 */
class ResendWebhookController
{
    public function __invoke(Request $request): Response
    {
        $signature = new ResendSignature(config('services.resend.webhook_secret'));

        if (! $signature->isValid($request)) {
            return response('', 401);
        }

        $type = $request->json('type');
        $recipients = array_filter((array) $request->json('data.to', []), 'is_string');

        $event = match (true) {
            $type === 'email.bounced' && $request->json('data.bounce.type') === 'Permanent' => EmailBounced::class,
            $type === 'email.complained' => EmailComplained::class,
            default => null,
        };

        if ($event !== null) {
            foreach ($recipients as $email) {
                $event::dispatch(mb_strtolower($email));
            }
        }

        return response('', 204);
    }
}
