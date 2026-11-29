<?php

namespace App\Http\Requests\Privacy;

use App\Domain\Privacy\Enums\DataRequestType;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/** O pedido do titular (RF-385): tipo, nome, e-mail, detalhes e a declaração. */
class DataRequestRequest extends FormRequest
{
    /** @return array<string, ValidationRule|array<mixed>|string> */
    public function rules(): array
    {
        return [
            'type' => ['required', Rule::enum(DataRequestType::class)],
            'name' => ['required', 'string', 'max:120'],
            // Como no cadastro: o filtro exige domínio completo ("lia@gmail" não passa)
            'email' => ['required', 'string', 'email:rfc,filter', 'max:254'],
            'details' => ['nullable', 'string', 'max:2000'],
            'holder' => ['accepted'],
        ];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return [
            'type.required' => __('privacy.request.errors.type'),
            'email.email' => __('privacy.request.errors.email'),
            'holder.accepted' => __('privacy.request.errors.holder'),
        ];
    }
}
