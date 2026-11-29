<?php

use App\Domain\Audit\Enums\AuditAction;
use App\Domain\Privacy\Enums\DataRequestStatus;
use App\Models\AuditLog;
use App\Models\DataRequest;
use App\Models\User;
use App\Notifications\Privacy\ConfirmDataRequest;
use App\Notifications\Privacy\DataRequestAnswered;
use Illuminate\Notifications\AnonymousNotifiable;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\URL;
use Illuminate\Testing\TestResponse;
use Inertia\Testing\AssertableInertia as Assert;

/*
 * Pedido de dados pessoais (LGPD, RF-384 a RF-389, D102): sem login,
 * confirmado por e-mail em 24 horas, com protocolo e atendido no painel.
 */

beforeEach(fn () => Notification::fake());

function sendDataRequest(array $data = []): TestResponse
{
    return test()->post(route('privacy.request.store'), [
        'type' => 'access',
        'name' => 'Lia Martins',
        'email' => 'Lia@Exemplo.dev',
        'details' => 'Quero saber quais dados de login vocês guardam.',
        'holder' => '1',
        ...$data,
    ]);
}

function confirmLink(DataRequest $request): string
{
    return URL::temporarySignedRoute('privacy.request.confirm', $request->created_at->copy()->addDay(), ['dataRequest' => $request->id]);
}

test('o formulário abre sem login', function () {
    $this->get(route('privacy.request.create'))->assertInertia(fn (Assert $page) => $page
        ->component('policies/data-request'));
});

test('o pedido recebe protocolo, manda o link de confirmação e mostra as etapas uma vez', function () {
    sendDataRequest()->assertRedirect(route('privacy.request.received'));

    $request = DataRequest::query()->sole();
    expect($request->protocol)->toBe(sprintf('LGPD-%d-%04d', now()->year, $request->id))
        ->and($request->email)->toBe('lia@exemplo.dev')
        ->and($request->status)->toBe(DataRequestStatus::AwaitingConfirmation);

    Notification::assertSentOnDemand(ConfirmDataRequest::class, fn ($notification, $channels, AnonymousNotifiable $notifiable) => $notifiable->routes['mail'] === 'lia@exemplo.dev');

    $this->get(route('privacy.request.received'))->assertInertia(fn (Assert $page) => $page
        ->component('policies/data-request-status')
        ->where('protocol', $request->protocol)
        ->where('stage', 'confirm'));
    $this->get(route('privacy.request.received'))->assertRedirect(route('privacy.request.create'));
});

test('o pedido exige o tipo, um e-mail válido e a declaração de titular', function () {
    sendDataRequest(['type' => null, 'email' => 'lia@', 'holder' => null])
        ->assertSessionHasErrors(['type', 'email', 'holder']);
    sendDataRequest(['email' => 'lia@exemplo'])->assertSessionHasErrors('email');
    sendDataRequest(['details' => str_repeat('a', 2001)])->assertSessionHasErrors('details');

    expect(DataRequest::query()->count())->toBe(0);
});

test('o link do e-mail confirma o pedido e começa o prazo de 15 dias', function () {
    sendDataRequest();
    $request = DataRequest::query()->sole();

    $this->get(confirmLink($request))->assertInertia(fn (Assert $page) => $page
        ->where('stage', 'review')
        ->where('dueAt', now()->addDays(15)->toIso8601String()));

    expect($request->fresh()->status)->toBe(DataRequestStatus::InReview);

    // Sem assinatura ou depois das 24 horas, o link não vale
    $this->get(route('privacy.request.confirm', $request))->assertForbidden();
    $this->travel(25)->hours();
    $this->get(confirmLink($request))->assertForbidden();
});

test('a administradora vê só os confirmados e responde por e-mail, com auditoria', function () {
    $admin = User::factory()->admin()->create();
    sendDataRequest();
    sendDataRequest(['email' => 'outra@exemplo.dev']);
    [$confirmed] = DataRequest::query()->orderBy('id')->get()->all();
    $this->get(confirmLink($confirmed));

    $this->actingAs($admin)->get(route('admin.data-requests'))->assertInertia(fn (Assert $page) => $page
        ->component('admin/data-requests')
        ->where('openCount', 1)
        ->has('requests.data', 1)
        ->where('requests.data.0.protocol', $confirmed->protocol));

    $this->post(route('admin.data-requests.answer', $confirmed), ['answer' => 'Guardamos o e-mail e o histórico de login por 90 dias.'])
        ->assertRedirect(route('admin.data-requests'));

    $confirmed->refresh();
    expect($confirmed->status)->toBe(DataRequestStatus::Answered)
        ->and($confirmed->answered_by_id)->toBe($admin->id);
    Notification::assertSentOnDemand(DataRequestAnswered::class);

    $audit = AuditLog::query()->sole();
    expect($audit->action)->toBe(AuditAction::DataRequestAnswered)
        ->and($audit->subject_label)->toBe($confirmed->protocol)
        ->and($audit->subject_label)->not->toContain('Lia');

    // Uma resposta só
    $this->post(route('admin.data-requests.answer', $confirmed), ['answer' => 'De novo.'])
        ->assertSessionHasErrors('answer');
});

test('só a administradora atende os pedidos', function () {
    sendDataRequest();

    $this->actingAs(User::factory()->create())->get(route('admin.data-requests'))->assertForbidden();
});

test('sem confirmação em 24 horas o pedido expira; respondido sai 12 meses depois', function () {
    sendDataRequest();
    sendDataRequest(['email' => 'outra@exemplo.dev']);
    [$unconfirmed, $answered] = DataRequest::query()->orderBy('id')->get()->all();
    $answered->forceFill(['status' => DataRequestStatus::Answered, 'confirmed_at' => now(), 'answered_at' => now()])->save();

    $this->travel(25)->hours();
    $this->artisan('model:prune', ['--model' => [DataRequest::class]]);

    expect(DataRequest::query()->find($unconfirmed->id))->toBeNull()
        ->and(DataRequest::query()->find($answered->id))->not->toBeNull();

    $this->travelTo(now()->addMonths(12));
    $this->artisan('model:prune', ['--model' => [DataRequest::class]]);

    expect(DataRequest::query()->find($answered->id))->toBeNull();
});
