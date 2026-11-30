<?php

use App\Models\User;
use Illuminate\Session\TokenMismatchException;
use Illuminate\Support\Facades\Route;
use Inertia\Testing\AssertableInertia as Assert;

/*
 * Páginas de erro (D103): sem permissão, pedidos demais e erro no servidor
 * viram a página do site; com APP_DEBUG desligado, nenhum detalhe técnico
 * aparece. A sessão expirada volta para a página com um aviso.
 */

test('sem permissão mostra a página do site', function () {
    $this->actingAs(User::factory()->create())
        ->get(route('admin.dashboard'))
        ->assertForbidden()
        ->assertInertia(fn (Assert $page) => $page
            ->component('errors/error')
            ->where('status', 403));
});

test('pedidos demais mostram a página do site', function () {
    foreach (range(1, 5) as $i) {
        $this->post(route('privacy.request.store'), []);
    }

    $this->post(route('privacy.request.store'), [])
        ->assertStatus(429)
        ->assertInertia(fn (Assert $page) => $page->where('status', 429));
});

test('erro no servidor, com APP_DEBUG desligado, não mostra detalhes', function () {
    config(['app.debug' => false]);
    Route::middleware('web')->get('/_erro', fn () => throw new RuntimeException('senha-do-banco-vazou'));

    $response = $this->get('/_erro')
        ->assertStatus(500)
        ->assertInertia(fn (Assert $page) => $page
            ->component('errors/error')
            ->where('status', 500));

    expect($response->getContent())
        ->not->toContain('senha-do-banco-vazou')
        ->not->toContain('Stack trace')
        ->not->toContain('RuntimeException');
});

test('sessão expirada volta para a página com um aviso', function () {
    Route::middleware('web')->post('/_sessao', fn () => throw new TokenMismatchException);

    $this->from('/artigos')
        ->post('/_sessao')
        ->assertRedirect('/artigos')
        ->assertSessionHas('inertia.flash_data.toast.type', 'error');
});

test('pedidos JSON continuam com a resposta curta', function () {
    $this->actingAs(User::factory()->create())
        ->getJson(route('admin.dashboard'))
        ->assertForbidden()
        ->assertJsonStructure(['message']);
});

test('em manutenção, a página simples, sem o app', function () {
    $this->app->maintenanceMode()->activate([]);

    try {
        $this->get('/artigos')
            ->assertStatus(503)
            ->assertSee(__('errors.503.title'))
            ->assertDontSee('data-page', false);
    } finally {
        $this->app->maintenanceMode()->deactivate();
    }
});
