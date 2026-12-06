<?php

use App\Domain\Accounts\Enums\SecurityEventType;
use App\Models\SecurityEvent;
use App\Models\User;
use App\Notifications\ResetPassword;
use App\Notifications\VerifyEmail;
use Illuminate\Support\Facades\Notification;

test('o login pausa depois de 20 envios do mesmo IP, mesmo com e-mails diferentes', function () {
    foreach (range(1, 20) as $i) {
        $this->post(route('login.store'), ['email' => "pessoa{$i}@exemplo.dev", 'password' => 'x']);
    }

    $user = User::factory()->create();

    $this->from(route('login'))
        ->post(route('login.store'), ['email' => $user->email, 'password' => 'password'])
        ->assertRedirect(route('login'))
        ->assertSessionHas('retryAfter', fn (int $seconds) => $seconds > 0);

    $this->assertGuest();
    expect(SecurityEvent::where('type', SecurityEventType::LoginBlocked)->where('email', $user->email)->exists())
        ->toBeTrue();
});

test('o limite de login de um IP não afeta outro IP', function () {
    foreach (range(1, 21) as $i) {
        $this->post(route('login.store'), ['email' => "pessoa{$i}@exemplo.dev", 'password' => 'x']);
    }

    $user = User::factory()->create();

    $this->withServerVariables(['REMOTE_ADDR' => '10.0.0.2'])
        ->post(route('login.store'), ['email' => $user->email, 'password' => 'password']);

    $this->assertAuthenticatedAs($user);
});

test('pedidos de link param depois de 10 por hora do mesmo IP', function () {
    Notification::fake();
    $users = User::factory()->count(11)->create();

    foreach ($users->take(10) as $user) {
        $this->post(route('password.email'), ['email' => $user->email]);
    }

    $this->from(route('password.request'))
        ->post(route('password.email'), ['email' => $users->last()->email])
        ->assertSessionHasErrors('email')
        ->assertSessionMissing('sentTo');

    Notification::assertSentTimes(ResetPassword::class, 10);
    Notification::assertNotSentTo($users->last(), ResetPassword::class);
});

test('cadastros param depois de 5 por hora do mesmo IP, sem mandar e-mail (D121)', function () {
    Notification::fake();

    foreach (range(1, 5) as $i) {
        $this->post(route('register.store'), [
            'name' => "Pessoa {$i}",
            'username' => "pessoa-{$i}",
            'email' => "pessoa{$i}@exemplo.dev",
            'password' => 'password',
            'password_confirmation' => 'password',
            'age_confirmed' => '1',
            'policies_accepted' => '1',
        ]);
        auth()->logout();
    }

    $this->from(route('register'))
        ->post(route('register.store'), [
            'name' => 'Pessoa 6',
            'username' => 'pessoa-6',
            'email' => 'pessoa6@exemplo.dev',
            'password' => 'password',
            'password_confirmation' => 'password',
            'age_confirmed' => '1',
            'policies_accepted' => '1',
        ])
        ->assertRedirect(route('register'))
        ->assertSessionHasErrors('email');

    $this->assertGuest();
    expect(User::query()->where('email', 'pessoa6@exemplo.dev')->exists())->toBeFalse();
    Notification::assertSentTimes(VerifyEmail::class, 5);
});

test('confirmar a senha para depois de 6 tentativas por minuto (D121)', function () {
    $user = User::factory()->create();

    foreach (range(1, 6) as $i) {
        $this->actingAs($user)->post(route('password.confirm.store'), ['password' => "errada{$i}"]);
    }

    $this->actingAs($user)
        ->from(route('password.confirm'))
        ->post(route('password.confirm.store'), ['password' => 'password'])
        ->assertRedirect(route('password.confirm'))
        ->assertSessionHasErrors('password')
        ->assertSessionMissing('auth.password_confirmed_at');
});
