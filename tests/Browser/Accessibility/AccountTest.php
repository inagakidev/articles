<?php

use App\Models\User;

/*
 * A conta: confirmação de e-mail, novo aceite das políticas, 2FA,
 * configurações e a troca obrigatória de username.
 *
 * Cada tela passa pelo axe e falha com qualquer violação "critical" ou
 * "serious" (D63). Antes da análise, a página espera as animações de entrada
 * terminarem (ANIMATIONS_DONE, em tests/Pest.php): no meio delas o texto
 * ainda está transparente e o axe mediria um contraste falso.
 */

it('não tem problemas de acessibilidade nas telas de confirmação de e-mail', function (bool $verified, string $url) {
    $user = User::factory()->state(['email_verified_at' => $verified ? now() : null])->create();
    $this->actingAs($user);

    visit($url)->assertScript(ANIMATIONS_DONE)->assertNoAccessibilityIssues();
    visit($url)->inDarkMode()->assertScript(ANIMATIONS_DONE)->assertNoAccessibilityIssues();
})->with([
    'confira seu e-mail' => [false, '/email/verify'],
    'e-mail confirmado' => [true, '/email/confirmed'],
]);

it('não tem problemas de acessibilidade na etapa do primeiro acesso', function () {
    $this->actingAs(User::factory()->create(['profile_onboarded_at' => null]));

    visit('/welcome/profile')->assertScript(ANIMATIONS_DONE)->assertNoAccessibilityIssues();
    visit('/welcome/profile')->inDarkMode()->assertScript(ANIMATIONS_DONE)->assertNoAccessibilityIssues();
});

it('não tem problemas de acessibilidade no novo aceite das políticas', function () {
    $this->actingAs(User::factory()->withoutAcceptedPolicies()->create());

    visit('/policies/accept')->assertScript(ANIMATIONS_DONE)->assertNoAccessibilityIssues();
    visit('/policies/accept')->inDarkMode()->assertScript(ANIMATIONS_DONE)->assertNoAccessibilityIssues();
});

it('não tem problemas de acessibilidade na confirmação de senha e na ativação do 2FA', function () {
    // Telas do 2FA ligado (D75); hoje ele fica desligado (D84).
    config(['auth.admin_two_factor' => true]);
    $this->actingAs(User::factory()->admin()->create());

    visit('/admin')
        ->withLocale('pt-BR')
        ->assertScript(ANIMATIONS_DONE)
        ->assertNoAccessibilityIssues()
        ->type('password', 'password')
        ->press('Confirmar')
        ->assertSee('Proteja o painel')
        ->assertScript(ANIMATIONS_DONE)
        ->assertNoAccessibilityIssues()
        ->press('Ativar agora')
        ->assertSee('Escaneie o QR code')
        ->assertScript(ANIMATIONS_DONE)
        ->assertNoAccessibilityIssues();
});

it('não tem problemas de acessibilidade no código do 2FA ao entrar', function () {
    // Telas do 2FA ligado (D75); hoje ele fica desligado (D84).
    config(['auth.admin_two_factor' => true]);
    $admin = User::factory()->admin()->withTwoFactor()->create();

    visit('/login')
        ->withLocale('pt-BR')
        ->type('email', $admin->email)
        ->type('password', 'password')
        ->click('button[type="submit"]')
        ->assertSee('Verificação em duas etapas')
        ->assertScript(ANIMATIONS_DONE)
        ->assertNoAccessibilityIssues()
        ->press('Usar um código de recuperação')
        ->assertScript(ANIMATIONS_DONE)
        ->assertNoAccessibilityIssues();
});

it('não tem problemas de acessibilidade nas configurações', function () {
    $this->actingAs(User::factory()->create([
        'bio' => 'Front-end com foco em acessibilidade.',
        'pending_email' => 'nova@exemplo.dev',
        'pending_email_expires_at' => now()->addHours(10),
    ]));

    foreach (['/settings/profile', '/settings/appearance'] as $url) {
        visit($url)->assertScript(ANIMATIONS_DONE)->assertNoAccessibilityIssues();
        visit($url)->inDarkMode()->assertScript(ANIMATIONS_DONE)->assertNoAccessibilityIssues();
        visit($url)->on()->mobile()->assertScript(ANIMATIONS_DONE)->assertNoAccessibilityIssues();
    }

    visit('/settings/security')
        ->withLocale('pt-BR')
        ->type('password', 'password')
        ->click('button[type="submit"]')
        ->assertSee('Troca de e-mail pendente')
        ->assertScript(ANIMATIONS_DONE)
        ->assertNoAccessibilityIssues()
        ->press('Alterar senha')
        ->assertScript(ANIMATIONS_DONE)
        ->assertNoAccessibilityIssues();
});

it('não tem problemas de acessibilidade na troca obrigatória de username', function (string $mode) {
    $user = User::factory()->create(['username' => 'compre-cursos']);
    $user->forceFill(['username_change_required_at' => now(), 'username_change_policy_item' => '1.2'])->save();
    $this->actingAs($user);

    $page = visit('/artigos')->withLocale('pt-BR');
    $page = match ($mode) {
        'escuro' => $page->inDarkMode(),
        'celular' => $page->on()->mobile(),
        default => $page,
    };

    $page->assertSee('Escolha um novo username')
        ->type('#username', 'pedro')
        ->assertScript(ANIMATIONS_DONE)
        ->assertNoAccessibilityIssues();
})->with(['claro', 'escuro', 'celular']);

it('não tem problemas de acessibilidade na exclusão de conta, do pedido ao cancelamento', function (string $mode) {
    $user = User::factory()->create(['email' => 'lia@exemplo.dev']);
    $this->actingAs($user);

    $apply = fn ($page) => match ($mode) {
        'escuro' => $page->inDarkMode(),
        'celular' => $page->on()->mobile(),
        default => $page,
    };

    // O pedido: o diálogo em Privacidade e segurança (RF-036)
    $page = $apply(visit('/settings/security')->withLocale('pt-BR'))
        ->type('password', 'password')
        ->click('button[type="submit"]')
        ->press('Solicitar exclusão da conta')
        ->assertSee('Excluir sua conta?')
        ->assertScript(ANIMATIONS_DONE)
        ->assertNoAccessibilityIssues()
        ->type('#deletion-password', 'password')
        ->click('#deletion-understood')
        ->click('[role="dialog"] button[type="submit"]')
        ->assertSee('Pedido de exclusão recebido')
        ->assertSee('lia@exemplo.dev')
        ->assertScript(ANIMATIONS_DONE)
        ->assertNoAccessibilityIssues();

    expect($user->fresh()->isPendingDeletion())->toBeTrue();

    // Quem entra na carência escolhe antes de seguir (RF-042)
    $page->navigate('/login')
        ->type('email', 'lia@exemplo.dev')
        ->type('password', 'password')
        ->click('button[type="submit"]')
        ->assertSee('Sua conta está programada para exclusão')
        ->assertSee('Faltam 20 dias')
        ->assertScript(ANIMATIONS_DONE)
        ->assertNoAccessibilityIssues()
        ->press('Cancelar a exclusão e entrar')
        ->assertSee('Exclusão cancelada');

    expect($user->fresh()->isPendingDeletion())->toBeFalse();
})->with(['claro', 'escuro', 'celular']);

it('não tem problemas de acessibilidade na página de erro', function (string $mode) {
    $this->actingAs(User::factory()->create());

    $page = visit('/admin')->withLocale('pt-BR');
    $page = match ($mode) {
        'escuro' => $page->inDarkMode(),
        'celular' => $page->on()->mobile(),
        default => $page,
    };

    $page->assertSee('Esta página não é para você')
        ->assertScript(ANIMATIONS_DONE)
        ->assertNoAccessibilityIssues();
})->with(['claro', 'escuro', 'celular']);

it('não tem problemas de acessibilidade no menu da conta aberto', function (bool $dark) {
    $this->actingAs(User::factory()->admin()->create(['name' => 'Lia Martins']));

    // Em Meus artigos, para o item da página atual também passar pelo axe (D115)
    $page = visit('/my-articles');
    $page = $dark ? $page->inDarkMode() : $page;

    $page->withLocale('pt-BR')
        ->click('[aria-label="Menu da conta: Lia Martins"]')
        ->assertVisible('[role="menu"]')
        ->assertScript(ANIMATIONS_DONE)
        ->assertNoAccessibilityIssues();
})->with(['claro' => false, 'escuro' => true]);
