<?php

namespace App\Http\Requests\Accounts;

use App\Concerns\ProfileValidationRules;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

/**
 * Etapa do primeiro acesso (RF-392): a cor e a bio, com as mesmas regras de
 * "Seu perfil". Nome e username já vieram do cadastro; foto e capa têm o
 * próprio envio.
 */
class ProfileOnboardingRequest extends FormRequest
{
    use ProfileValidationRules;

    protected function prepareForValidation(): void
    {
        $this->merge([
            'bio' => is_string($this->input('bio')) ? trim($this->input('bio')) : null,
        ]);
    }

    /** @return array<string, ValidationRule|array<mixed>|string> */
    public function rules(): array
    {
        return [
            'bio' => $this->bioRules(),
            'avatar_color' => $this->avatarColorRules(),
        ];
    }
}
