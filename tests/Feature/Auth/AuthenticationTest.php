<?php

use App\Models\User;
use Illuminate\Support\Facades\Auth;
use Laravel\Fortify\Features;

test('exibe a tela de entrar', function () {
    $response = $this->get(route('login'));

    $response->assertOk();
});

test('usuários entram pela tela de entrar', function () {
    $user = User::factory()->create();

    $response = $this->post(route('login.store'), [
        'email' => $user->email,
        'password' => 'password',
    ]);

    $this->assertAuthenticated();
    // A sessão dura enquanto há uso, sem cookie de "lembrar de mim" (D73).
    $response->assertCookieMissing(Auth::guard()->getRecallerName());
    $response->assertRedirect(route('dashboard', absolute: false));
});

test('a sessão cai depois de 14 dias sem uso', function () {
    expect(config('session.lifetime'))->toBe(14 * 24 * 60)
        ->and(config('session.expire_on_close'))->toBeFalse();
});

test('usuários com 2FA ativado vão para o desafio de 2FA', function () {
    config(['auth.admin_two_factor' => true]);
    $this->skipUnlessFortifyHas(Features::twoFactorAuthentication());

    Features::twoFactorAuthentication([
        'confirm' => true,
        'confirmPassword' => true,
    ]);

    $user = User::factory()->withTwoFactor()->create();

    $response = $this->post(route('login'), [
        'email' => $user->email,
        'password' => 'password',
    ]);

    $response->assertRedirect(route('two-factor.login'));
    $response->assertSessionHas('login.id', $user->id);
    $this->assertGuest();
});

test('não entra com senha inválida', function () {
    $user = User::factory()->create();

    $this->post(route('login.store'), [
        'email' => $user->email,
        'password' => 'wrong-password',
    ]);

    $this->assertGuest();
});

test('credenciais erradas voltam num erro único, sem dizer qual campo falhou (D130)', function () {
    $user = User::factory()->create();

    $this->from(route('login'))
        ->post(route('login.store'), ['email' => $user->email, 'password' => 'wrong-password'])
        ->assertRedirect(route('login'))
        ->assertSessionHasErrors(['credentials' => __('account.login.failed.title')])
        ->assertSessionDoesntHaveErrors(['email', 'password']);

    // E-mail sem conta recebe a mesma resposta
    $this->from(route('login'))
        ->post(route('login.store'), ['email' => 'ninguem@exemplo.dev', 'password' => 'password'])
        ->assertSessionHasErrors('credentials')
        ->assertSessionDoesntHaveErrors('email');

    $this->assertGuest();
});

test('usuários saem da conta', function () {
    $user = User::factory()->create();

    $response = $this->actingAs($user)->post(route('logout'));

    $response->assertRedirect(route('home'));

    $this->assertGuest();
});

test('as páginas vão criptografadas para o histórico, e sair manda descartá-lo (D122)', function () {
    $user = User::factory()->create();

    $page = $this->actingAs($user)->get(route('home'))->inertiaPage();

    expect($page)->toHaveKey('encryptHistory', true)
        ->and($page)->not->toHaveKey('clearHistory');

    $this->post(route('logout'))->assertRedirect(route('home'));

    expect($this->get(route('home'))->inertiaPage())->toHaveKey('clearHistory', true)
        // Só a primeira página depois de sair
        ->and($this->get(route('home'))->inertiaPage())->not->toHaveKey('clearHistory');
});

test('quem já entrou e abre o login ou o cadastro volta para o início', function (string $route) {
    $this->actingAs(User::factory()->unverified()->create())
        ->get(route($route))
        ->assertRedirect(route('home'));
})->with(['login', 'register']);
