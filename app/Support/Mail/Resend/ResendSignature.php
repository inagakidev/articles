<?php

namespace App\Support\Mail\Resend;

use Illuminate\Http\Request;

/**
 * Confere que o aviso veio do Resend (D106). O Resend assina pelo padrão
 * Svix: HMAC-SHA256 de "{id}.{timestamp}.{corpo}" com o segredo do webhook
 * (`whsec_` + base64), em `svix-signature` como "v1,<assinatura>", podendo
 * trazer mais de uma separada por espaço. Aviso com mais de 5 minutos é
 * recusado, para que uma cópia capturada não sirva depois.
 */
class ResendSignature
{
    private const TOLERANCE_SECONDS = 300;

    public function __construct(private readonly ?string $secret) {}

    public function isValid(Request $request): bool
    {
        $id = (string) $request->header('svix-id');
        $timestamp = (string) $request->header('svix-timestamp');
        $signatures = (string) $request->header('svix-signature');

        if ($this->secret === null || $this->secret === '' || $id === '' || $signatures === '' || ! ctype_digit($timestamp)) {
            return false;
        }

        if (abs(now()->getTimestamp() - (int) $timestamp) > self::TOLERANCE_SECONDS) {
            return false;
        }

        $key = base64_decode(str_replace('whsec_', '', $this->secret), true);

        if ($key === false) {
            return false;
        }

        $expected = base64_encode(hash_hmac('sha256', "{$id}.{$timestamp}.{$request->getContent()}", $key, true));

        foreach (explode(' ', $signatures) as $signature) {
            [$version, $value] = array_pad(explode(',', $signature, 2), 2, '');

            if ($version === 'v1' && hash_equals($expected, $value)) {
                return true;
            }
        }

        return false;
    }
}
