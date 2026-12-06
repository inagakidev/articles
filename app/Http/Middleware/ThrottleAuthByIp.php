<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Auth\Events\Lockout;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Symfony\Component\HttpFoundation\Response;

/**
 * Limite por IP, somado ao limite por e-mail do Fortify: barra quem tenta
 * muitos e-mails diferentes a partir do mesmo endereço (D68, D69). O
 * cadastro e a confirmação de senha, que o Fortify não limita, entram aqui
 * também (D121).
 */
class ThrottleAuthByIp
{
    /** Rota => [tentativas, janela em segundos]. */
    private const LIMITS = [
        // Entrar: 20 envios por minuto, certos ou errados.
        'login.store' => [20, 60],
        // Pedir link de senha: 10 por hora, para qualquer e-mail.
        'password.email' => [10, 3600],
        // Criar conta: 5 por hora. Cada cadastro manda um e-mail, e a cota
        // diária do provedor é pequena (D106, D121).
        'register.store' => [5, 3600],
        // Confirmar a senha: 6 por minuto, para quem tem a sessão não
        // adivinhar a senha sem limite (D121).
        'password.confirm.store' => [6, 60],
    ];

    /** Onde o aviso aparece e com qual texto, fora do login. */
    private const MESSAGES = [
        'password.email' => ['email', 'account.forgot.too_many'],
        'register.store' => ['email', 'account.register.too_many'],
        'password.confirm.store' => ['password', 'account.confirm_password.too_many'],
    ];

    public function handle(Request $request, Closure $next): Response
    {
        $route = $request->route()?->getName();

        if (! $request->isMethod('post') || ! isset(self::LIMITS[$route])) {
            return $next($request);
        }

        [$max, $window] = self::LIMITS[$route];
        $key = "auth-ip:{$route}:{$request->ip()}";

        if (RateLimiter::tooManyAttempts($key, $max)) {
            return $this->tooMany($request, $route, RateLimiter::availableIn($key));
        }

        RateLimiter::hit($key, $window);

        return $next($request);
    }

    private function tooMany(Request $request, string $route, int $seconds): Response
    {
        if ($route === 'login.store') {
            // Mesmo caminho do bloqueio por e-mail: evento de segurança e aviso na tela.
            event(new Lockout($request));

            return back()->with('retryAfter', max(1, $seconds));
        }

        [$field, $message] = self::MESSAGES[$route];

        return back()->withErrors([
            $field => __($message, ['minutes' => max(1, (int) ceil($seconds / 60))]),
        ]);
    }
}
