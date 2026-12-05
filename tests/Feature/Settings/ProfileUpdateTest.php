<?php

use App\Domain\Shared\Enums\PastelColor;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

/*
 * "Conta e perfil": nome, username, bio e cor do perfil público (RF-025 a
 * RF-029, RF-390).
 */

test('mostra o perfil público para editar', function () {
    $user = User::factory()->create(['bio' => 'Escrevo sobre filas.']);

    $this->actingAs($user)
        ->get(route('profile.edit'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('settings/profile')
            ->where('profile.name', $user->name)
            ->where('profile.username', $user->username)
            ->where('profile.bio', 'Escrevo sobre filas.')
            ->where('profile.avatar', null)
            ->where('profile.color', null)
            ->where('colors', ['lavender', 'lilac', 'mint', 'yellow', 'pink', 'blue', 'peach'])
            ->where('bioMax', 300),
        );
});

test('atualiza nome, username (em minúsculas) e bio', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->patch(route('profile.update'), [
            'name' => 'Lia Martins',
            'username' => 'Lia-Martins',
            'bio' => '  Front-end e acessibilidade.  ',
        ])
        ->assertSessionHasNoErrors()
        ->assertRedirect(route('profile.edit'));

    $user->refresh();

    expect($user->name)->toBe('Lia Martins')
        ->and($user->username)->toBe('lia-martins')
        ->and($user->bio)->toBe('Front-end e acessibilidade.');
});

test('o e-mail não muda por aqui: tem o próprio fluxo com confirmação', function () {
    $user = User::factory()->create(['email' => 'lia@exemplo.dev']);

    $this->actingAs($user)->patch(route('profile.update'), [
        'name' => $user->name,
        'username' => $user->username,
        'email' => 'outro@exemplo.dev',
    ]);

    expect($user->fresh()->email)->toBe('lia@exemplo.dev');
});

test('recusa username em uso, reservado ou fora do formato', function (string $username) {
    User::factory()->create(['username' => 'ocupado']);
    $user = User::factory()->create();

    $this->actingAs($user)
        ->patch(route('profile.update'), ['name' => 'Lia', 'username' => $username])
        ->assertSessionHasErrors('username');
})->with(['ocupado', 'admin', 'li', '1lia', 'lia martins']);

test('manter o próprio username não conta como em uso', function () {
    $user = User::factory()->create(['username' => 'lia']);

    $this->actingAs($user)
        ->patch(route('profile.update'), ['name' => 'Lia', 'username' => 'lia'])
        ->assertSessionHasNoErrors();
});

test('bio tem até 300 caracteres e pode ficar vazia', function () {
    $user = User::factory()->create(['bio' => 'Antes']);

    $this->actingAs($user)
        ->patch(route('profile.update'), ['name' => 'Lia', 'username' => $user->username, 'bio' => str_repeat('a', 301)])
        ->assertSessionHasErrors('bio');

    $this->actingAs($user)
        ->patch(route('profile.update'), ['name' => 'Lia', 'username' => $user->username, 'bio' => ''])
        ->assertSessionHasNoErrors();

    expect($user->fresh()->bio)->toBeNull();
});

test('conta sem confirmar também edita o perfil (RF-297)', function () {
    $user = User::factory()->unverified()->create();

    $this->actingAs($user)->get(route('profile.edit'))->assertOk();
});

test('a exclusão imediata do kit não existe mais: a exclusão tem carência (fatia 22)', function () {
    $user = User::factory()->create();

    $this->actingAs($user)->delete('/settings/profile', ['password' => 'password']);

    expect($user->fresh())->not->toBeNull();
});

test('escolhe a cor do perfil entre os pastéis', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->patch(route('profile.update'), ['name' => 'Lia', 'username' => $user->username, 'avatar_color' => 'mint'])
        ->assertSessionHasNoErrors();

    expect($user->fresh()->avatar_color)->toBe(PastelColor::Mint);

    $this->get(route('profile.edit'))
        ->assertInertia(fn (Assert $page) => $page->where('profile.color', 'mint'));
});

test('"automática" volta para a cor derivada do nome', function () {
    $user = User::factory()->create(['avatar_color' => PastelColor::Peach]);

    $this->actingAs($user)
        ->patch(route('profile.update'), ['name' => 'Lia', 'username' => $user->username, 'avatar_color' => ''])
        ->assertSessionHasNoErrors();

    expect($user->fresh()->avatar_color)->toBeNull();
});

test('sem o campo, a cor escolhida continua a mesma', function () {
    $user = User::factory()->create(['avatar_color' => PastelColor::Peach]);

    $this->actingAs($user)
        ->patch(route('profile.update'), ['name' => 'Lia', 'username' => $user->username])
        ->assertSessionHasNoErrors();

    expect($user->fresh()->avatar_color)->toBe(PastelColor::Peach);
});

test('recusa cor fora da paleta', function (string $color) {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->patch(route('profile.update'), ['name' => 'Lia', 'username' => $user->username, 'avatar_color' => $color])
        ->assertSessionHasErrors('avatar_color');

    expect($user->fresh()->avatar_color)->toBeNull();
})->with(['red', '#DCCBFF', 'Mint']);
