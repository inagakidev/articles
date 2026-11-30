<?php

namespace App\Rules;

use Closure;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Http\UploadedFile;

/**
 * Limite de pixels da imagem enviada: um arquivo pequeno pode virar uma
 * imagem enorme ao ser aberto (bomba de descompressão) e derrubar o
 * processamento. Lê só o cabeçalho, sem abrir a imagem.
 */
class MaxImagePixels implements ValidationRule
{
    public function __construct(private readonly int $max) {}

    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        $size = $value instanceof UploadedFile ? @getimagesize($value->getRealPath()) : false;

        if ($size === false || $this->max < $size[0] * $size[1]) {
            $fail(__('editor.image.too_many_pixels', ['max' => $this->max / 1_000_000]));
        }
    }
}
