<?php

use App\Domain\Shared\Enums\PastelColor;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

/*
 * "Deixe o perfil com a sua cara" (RF-392, D118): etapa opcional do primeiro
 * acesso. Aparece uma vez, depois da confirmação do e-mail; salvar ou pular
 * fecha a etapa.
 */

function newcomer(array $attributes = []): User
{
    return User::factory()->create(['profile_onboarded_at' => null, ...$attributes]);
}

test('abre a etapa com o perfil, as cores e o limite da bio', function () {
    $user = newcomer(['name' => 'Lia Souza', 'bio' => null]);

    $this->actingAs($user)
        ->get(route('onboarding.profile'))
        ->assertInertia(fn (Assert $page) => $page
            ->component('onboarding/profile')
            ->where('profile.name', 'Lia Souza')
            ->where('profile.color', null)
            ->where('colors', array_column(PastelColor::cases(), 'value'))
            ->where('bioMax', 300));
});

test('quem já passou pela etapa vai direto à página inicial', function () {
    $this->actingAs(User::factory()->create())
        ->get(route('onboarding.profile'))
        ->assertRedirect(route('home'));
});

test('salvar grava a cor e a bio e fecha a etapa', function () {
    $user = newcomer();

    $this->actingAs($user)
        ->patch(route('onboarding.profile.update'), ['avatar_color' => 'mint', 'bio' => '  Back-end e café.  '])
        ->assertSessionHasNoErrors()
        ->assertRedirect(route('home'))
        ->assertSessionHas('inertia.flash_data.toast.type', 'success');

    $user->refresh();
    expect($user->avatar_color)->toBe(PastelColor::Mint)
        ->and($user->bio)->toBe('Back-end e café.')
        ->and($user->needsProfileOnboarding())->toBeFalse();
});

test('salvar sem escolher nada também fecha a etapa', function () {
    $user = newcomer(['bio' => 'Já tinha bio.']);

    $this->actingAs($user)
        ->patch(route('onboarding.profile.update'), ['avatar_color' => '', 'bio' => ''])
        ->assertSessionHasNoErrors();

    $user->refresh();
    expect($user->avatar_color)->toBeNull()
        ->and($user->bio)->toBeNull()
        ->and($user->needsProfileOnboarding())->toBeFalse();
});

test('pular fecha a etapa sem mexer no perfil', function () {
    $user = newcomer(['bio' => 'Minha bio', 'avatar_color' => 'pink']);

    $this->actingAs($user)
        ->post(route('onboarding.profile.skip'))
        ->assertRedirect(route('home'));

    $user->refresh();
    expect($user->bio)->toBe('Minha bio')
        ->and($user->avatar_color)->toBe(PastelColor::Pink)
        ->and($user->needsProfileOnboarding())->toBeFalse();

    $this->get(route('onboarding.profile'))->assertRedirect(route('home'));
});

test('a etapa só aceita campos de aparência', function () {
    $user = newcomer(['name' => 'Lia', 'username' => 'lia']);

    $this->actingAs($user)
        ->patch(route('onboarding.profile.update'), ['name' => 'Outra', 'username' => 'outra', 'is_admin' => true]);

    $user->refresh();
    expect($user->name)->toBe('Lia')
        ->and($user->username)->toBe('lia')
        ->and($user->is_admin)->toBeFalse();
});

test('recusa cor fora da paleta e bio longa demais', function () {
    $user = newcomer();

    $this->actingAs($user)
        ->patch(route('onboarding.profile.update'), ['avatar_color' => 'neon', 'bio' => str_repeat('a', 301)])
        ->assertSessionHasErrors(['avatar_color', 'bio']);

    expect($user->fresh()->needsProfileOnboarding())->toBeTrue();
});

test('pede login e e-mail confirmado', function () {
    $this->get(route('onboarding.profile'))->assertRedirect(route('login'));
    $this->post(route('onboarding.profile.skip'))->assertRedirect(route('login'));

    $this->actingAs(User::factory()->unverified()->create())
        ->get(route('onboarding.profile'))
        ->assertRedirect(route('verification.notice'));
});

test('foto e capa enviadas na etapa voltam para a etapa', function () {
    Storage::fake('media');
    $user = newcomer();
    $from = route('onboarding.profile');

    $this->actingAs($user)
        ->from($from)
        ->post(route('avatar.update'), ['avatar' => UploadedFile::fake()->image('foto.png', 400, 400)])
        ->assertSessionHasNoErrors()
        ->assertRedirect($from);

    $this->from($from)
        ->post(route('cover.update'), ['cover' => UploadedFile::fake()->image('capa.png', 1200, 400)])
        ->assertSessionHasNoErrors()
        ->assertRedirect($from);

    expect($user->fresh()->needsProfileOnboarding())->toBeTrue();
});
