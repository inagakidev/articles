<?php

namespace App\Http\Requests\Settings;

use App\Http\Requests\Articles\ArticleImageRequest;
use App\Rules\MaxImagePixels;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rules\File;

/** Capa do perfil: JPG, PNG ou WebP até 10 MB, como a foto (RF-391, D77). */
class CoverUpdateRequest extends FormRequest
{
    /** @return array<string, ValidationRule|array<mixed>|string> */
    public function rules(): array
    {
        return [
            'cover' => [
                'required',
                File::types(['jpg', 'jpeg', 'png', 'webp'])->max(AvatarUpdateRequest::MAX_KB),
                // Menor que isso, o recorte 3:1 sai borrado no topo do perfil
                'dimensions:min_width=600,min_height=200',
                new MaxImagePixels(ArticleImageRequest::MAX_PIXELS),
            ],
        ];
    }
}
