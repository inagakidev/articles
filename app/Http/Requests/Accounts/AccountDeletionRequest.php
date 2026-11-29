<?php

namespace App\Http\Requests\Accounts;

use App\Concerns\PasswordValidationRules;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

/** Pedido de exclusão: a senha e a confirmação de que não há volta depois do prazo. */
class AccountDeletionRequest extends FormRequest
{
    use PasswordValidationRules;

    /** @return array<string, ValidationRule|array<mixed>|string> */
    public function rules(): array
    {
        return [
            'password' => $this->currentPasswordRules(),
            'understood' => ['accepted'],
        ];
    }
}
