<?php

namespace App\Actions\Fortify;

use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Laravel\Fortify\Actions\AttemptToAuthenticate;

/**
 * O passo de autenticação do Fortify, com o erro de credenciais na chave
 * `credentials` em vez do campo de e-mail (D130). A tela de entrar mostra
 * um aviso único e marca os dois campos: o erro não é só do e-mail, e não
 * dizer qual dos dois falhou evita revelar se o endereço tem conta.
 */
class AttemptToAuthenticateWithCredentialsError extends AttemptToAuthenticate
{
    /**
     * @param  Request  $request
     *
     * @throws ValidationException
     */
    protected function throwFailedAuthenticationException($request)
    {
        $this->limiter->increment($request);

        throw ValidationException::withMessages([
            'credentials' => [__('account.login.failed.title')],
        ]);
    }
}
