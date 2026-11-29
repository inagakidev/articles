<?php

namespace App\Http\Requests\Admin;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

/** A resposta ao pedido de dados, que vai por e-mail (RF-388). */
class DataRequestAnswerRequest extends FormRequest
{
    /** @return array<string, ValidationRule|array<mixed>|string> */
    public function rules(): array
    {
        return [
            'answer' => ['required', 'string', 'max:5000'],
        ];
    }
}
