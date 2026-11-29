<?php

namespace App\Domain\Privacy\Exceptions;

use RuntimeException;

class DataRequestRefused extends RuntimeException
{
    /** Só o pedido confirmado e ainda sem resposta pode ser respondido. */
    public static function notInReview(): self
    {
        return new self('privacy.requests.not_in_review');
    }
}
