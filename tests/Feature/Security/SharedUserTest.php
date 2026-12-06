<?php

use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

/*
 * A pessoa logada vai para toda página por uma lista fechada de campos
 * (D122): nada do modelo além disso chega ao navegador.
 */

test('toda página leva só os campos da lista da pessoa logada (D122)', function () {
    $user = User::factory()->withTwoFactor()->create([
        'bio' => 'Escrevo sobre filas.',
        'pending_email' => 'novo@example.com',
    ]);

    $this->actingAs($user)->get(route('home'))->assertInertia(fn (Assert $page) => $page
        ->where('auth.user', [
            'id' => $user->id,
            'name' => $user->name,
            'username' => $user->username,
            'email' => $user->email,
            'avatar' => null,
            'avatar_color' => $user->avatar_color?->value,
            'email_verified_at' => $user->email_verified_at?->toIso8601String(),
            'is_admin' => false,
        ]));
});

test('sem login, não vai pessoa nenhuma', function () {
    $this->get(route('home'))->assertInertia(fn (Assert $page) => $page->where('auth.user', null));
});
