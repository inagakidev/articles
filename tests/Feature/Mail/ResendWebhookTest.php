<?php

use App\Models\User;
use Illuminate\Mail\Transport\ResendTransport;

/*
 * Avisos de entrega do Resend (D106): só os assinados com o segredo do
 * webhook valem; bounce definitivo e reclamação param os e-mails para o
 * endereço (p6-17); o resto é aceito e ignorado.
 */

const RESEND_SECRET = 'whsec_MfKQ9r8GKYqrTwjUPD8ILPZIo2LaLaSw';

beforeEach(function () {
    config(['services.resend.webhook_secret' => RESEND_SECRET]);
});

/** Envia o aviso como o Resend envia, assinado com o segredo dado. */
function resendWebhook(array $payload, string $secret = RESEND_SECRET, ?int $timestamp = null)
{
    $body = json_encode($payload);
    $id = 'msg_2KWPBgLlAfxdpx2AI54pPJ85f4W';
    $timestamp ??= now()->getTimestamp();
    $key = base64_decode(substr($secret, strlen('whsec_')));
    $signature = base64_encode(hash_hmac('sha256', "{$id}.{$timestamp}.{$body}", $key, true));

    return test()->call('POST', route('webhooks.mail.resend'), [], [], [], [
        'CONTENT_TYPE' => 'application/json',
        'HTTP_SVIX_ID' => $id,
        'HTTP_SVIX_TIMESTAMP' => (string) $timestamp,
        'HTTP_SVIX_SIGNATURE' => "v1,outra-chave-antiga v1,{$signature}",
    ], $body);
}

function bounce(string $email, string $type = 'Permanent'): array
{
    return ['type' => 'email.bounced', 'data' => ['to' => [$email], 'bounce' => ['type' => $type, 'subType' => 'General']]];
}

test('bounce definitivo para os e-mails da conta, sem CSRF nem sessão', function () {
    $user = User::factory()->create(['email' => 'lia@exemplo.dev']);

    resendWebhook(bounce('Lia@Exemplo.dev'))->assertNoContent();

    expect($user->fresh()->email_suppressed_reason)->toBe('bounce');
});

test('reclamação também para os e-mails', function () {
    $user = User::factory()->create(['email' => 'lia@exemplo.dev']);

    resendWebhook(['type' => 'email.complained', 'data' => ['to' => ['lia@exemplo.dev']]])->assertNoContent();

    expect($user->fresh()->email_suppressed_reason)->toBe('complaint');
});

test('bounce temporário e outros avisos são aceitos e ignorados', function () {
    $user = User::factory()->create(['email' => 'lia@exemplo.dev']);

    resendWebhook(bounce('lia@exemplo.dev', 'Temporary'))->assertNoContent();
    resendWebhook(['type' => 'email.delivered', 'data' => ['to' => ['lia@exemplo.dev']]])->assertNoContent();

    expect($user->fresh()->email_suppressed_at)->toBeNull();
});

test('aviso sem assinatura válida, antigo ou sem segredo configurado é recusado', function () {
    $user = User::factory()->create(['email' => 'lia@exemplo.dev']);

    resendWebhook(bounce('lia@exemplo.dev'), 'whsec_'.base64_encode('outro-segredo'))->assertUnauthorized();
    resendWebhook(bounce('lia@exemplo.dev'), timestamp: now()->subMinutes(10)->getTimestamp())->assertUnauthorized();
    $this->postJson(route('webhooks.mail.resend'), bounce('lia@exemplo.dev'))->assertUnauthorized();

    config(['services.resend.webhook_secret' => null]);
    resendWebhook(bounce('lia@exemplo.dev'))->assertUnauthorized();

    expect($user->fresh()->email_suppressed_at)->toBeNull();
});

test('o mailer do Resend existe e usa a chave da configuração', function () {
    config(['mail.default' => 'resend', 'services.resend.key' => 're_teste']);

    expect(app('mail.manager')->mailer('resend')->getSymfonyTransport())
        ->toBeInstanceOf(ResendTransport::class);
});
