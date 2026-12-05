<?php

namespace App\Concerns;

use App\Domain\Accounts\Rules\Username;
use App\Domain\Shared\Enums\PastelColor;
use App\Models\User;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Enum;
use Illuminate\Validation\Rules\Unique;

trait ProfileValidationRules
{
    /** Bio curta, como a da prancha (cabe em três linhas no perfil). */
    public const BIO_MAX = 300;

    /**
     * Get the validation rules used to validate user profiles.
     *
     * @return array<string, array<int, Unique|ValidationRule|array<mixed>|string>>
     */
    protected function profileRules(?int $userId = null): array
    {
        return [
            'name' => $this->nameRules(),
            'username' => $this->usernameRules($userId),
            'email' => $this->emailRules($userId),
        ];
    }

    /**
     * Formato, palavras reservadas e disponibilidade (RF-027 a RF-029).
     *
     * @return array<int, Unique|ValidationRule|array<mixed>|string>
     */
    protected function usernameRules(?int $userId = null): array
    {
        return [
            'required',
            'string',
            new Username,
            $userId === null
                ? Rule::unique(User::class)
                : Rule::unique(User::class)->ignore($userId),
        ];
    }

    /**
     * Bio opcional (RF-026).
     *
     * @return list<string>
     */
    protected function bioRules(): array
    {
        return ['nullable', 'string', 'max:'.self::BIO_MAX];
    }

    /**
     * Só as cores da plataforma; vazia volta para a cor derivada do nome
     * (RF-390).
     *
     * @return list<string|ValidationRule|Enum>
     */
    protected function avatarColorRules(): array
    {
        return ['nullable', Rule::enum(PastelColor::class)];
    }

    /**
     * Get the validation rules used to validate user names.
     *
     * @return array<int, Unique|ValidationRule|array<mixed>|string>
     */
    protected function nameRules(): array
    {
        return ['required', 'string', 'max:255'];
    }

    /**
     * Get the validation rules used to validate user emails.
     *
     * @return array<int, Unique|ValidationRule|array<mixed>|string>
     */
    protected function emailRules(?int $userId = null): array
    {
        return [
            'required',
            'string',
            // RFC e o filtro do PHP: o filtro exige domínio completo, então
            // "lia@gmail" é recusado e "lia@gmail.com" passa.
            'email:rfc,filter',
            'max:255',
            $userId === null
                ? Rule::unique(User::class)
                : Rule::unique(User::class)->ignore($userId),
        ];
    }
}
