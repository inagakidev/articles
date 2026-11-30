<?php

use App\Domain\Articles\Enums\VersionStatus;
use App\Domain\Audit\Actions\RecordAudit;
use App\Domain\Audit\Enums\AuditAction;
use App\Models\Appeal;
use App\Models\Article;
use App\Models\ArticleVersion;
use App\Models\Comment;
use App\Models\DataRequest;
use App\Models\Penalty;
use App\Models\Report;
use App\Models\Tag;
use App\Models\User;
use Illuminate\Support\Facades\URL;

/*
 * A moderação: o painel, categorias e tags, a fila e a revisão, a moderação
 * pela leitura, as denúncias e as penalidades.
 *
 * Cada tela passa pelo axe e falha com qualquer violação "critical" ou
 * "serious" (D63). Antes da análise, a página espera as animações de entrada
 * terminarem (ANIMATIONS_DONE, em tests/Pest.php): no meio delas o texto
 * ainda está transparente e o axe mediria um contraste falso.
 */

it('não tem problemas de acessibilidade no painel da administração', function () {
    $this->actingAs(User::factory()->admin()->withTwoFactor()->create());

    visit('/admin')->assertScript(ANIMATIONS_DONE)->assertNoAccessibilityIssues();
    visit('/admin')->inDarkMode()->assertScript(ANIMATIONS_DONE)->assertNoAccessibilityIssues();
    visit('/admin')->on()->mobile()->assertScript(ANIMATIONS_DONE)->assertNoAccessibilityIssues();
});

it('não tem problemas de acessibilidade em categorias e tags', function () {
    $this->actingAs(User::factory()->admin()->withTwoFactor()->create());
    Tag::factory()->create(['name' => 'react']);
    Tag::factory()->create(['name' => 'reactjs']);
    Tag::factory()->blocked()->create(['name' => 'ganhe-dinheiro']);

    visit('/admin/taxonomy')->assertScript(ANIMATIONS_DONE)->assertNoAccessibilityIssues();
    visit('/admin/taxonomy')->inDarkMode()->assertScript(ANIMATIONS_DONE)->assertNoAccessibilityIssues();
    visit('/admin/taxonomy')->on()->mobile()->assertScript(ANIMATIONS_DONE)->assertNoAccessibilityIssues();
    visit('/admin/taxonomy')
        ->withLocale('pt-BR')
        ->click('[aria-label="Excluir Mobile"]')
        ->assertScript(ANIMATIONS_DONE)
        ->assertNoAccessibilityIssues();
});

it('não tem problemas de acessibilidade na moderação', function (string $mode) {
    $admin = User::factory()->admin()->create();
    $this->actingAs($admin);
    $article = Article::factory()->create();
    $version = ArticleVersion::factory()->for($article)->create([
        'status' => VersionStatus::Pending,
        'submitted_at' => now()->subHours(8),
    ]);
    ArticleVersion::factory()->for(Article::factory()->published()->create())->create([
        'status' => VersionStatus::Pending,
        'submitted_at' => now()->subHour(),
    ]);
    app(RecordAudit::class)->handle($admin, AuditAction::TagBlocked, '#spam', policyItem: '1.2', reason: 'Usada só em spam.');

    foreach (['/admin', '/admin/queue', '/admin/audit', '/admin/reports', '/admin/taxonomy'] as $url) {
        $page = visit($url);
        $page = match ($mode) {
            'escuro' => $page->inDarkMode(),
            'celular' => $page->on()->mobile(),
            default => $page,
        };
        $page->assertScript(ANIMATIONS_DONE)->assertNoAccessibilityIssues();

        // No celular, nada estica a página além da tela (as tabelas rolam sozinhas)
        if ($mode === 'celular') {
            expect($page->script('window.innerWidth <= screen.width'))->toBeTrue("{$url} passa da largura da tela");
        }
    }

    $review = visit('/admin/versions/'.$version->id);
    $review = match ($mode) {
        'escuro' => $review->inDarkMode(),
        'celular' => $review->on()->mobile(),
        default => $review,
    };
    $review->withLocale('pt-BR')
        ->click('Rejeitar')
        ->assertSee('Item da Política de conteúdo')
        ->assertScript(ANIMATIONS_DONE)
        ->assertNoAccessibilityIssues();
})->with(['claro', 'escuro', 'celular']);

it('não tem problemas de acessibilidade na moderação pela leitura', function () {
    $this->actingAs(User::factory()->admin()->create());
    $article = Article::factory()->published()->create();

    visit('/artigos/'.$article->slug)
        ->withLocale('pt-BR')
        ->click('button[aria-label="Mais ações"]:visible')
        ->click('Despublicar')
        ->assertSee('Despublicar o artigo')
        ->assertScript(ANIMATIONS_DONE)
        ->assertNoAccessibilityIssues();
});

it('não tem problemas de acessibilidade nas denúncias', function (string $mode) {
    $article = Article::factory()->published()->create();
    $comment = Comment::factory()->for($article)->create(['body' => 'Volta pro tutorial.']);
    Comment::factory()->replyTo($comment)->create();
    foreach (User::factory()->count(2)->create() as $reporter) {
        Report::query()->create(['reporter_id' => $reporter->id, 'target' => 'comment', 'target_id' => $comment->id, 'reason' => 'offensive', 'details' => 'Ataque pessoal.']);
    }
    Report::query()->create(['reporter_id' => User::factory()->create()->id, 'target' => 'profile', 'target_id' => $article->user_id, 'reason' => 'spam']);

    // Quem lê: o diálogo de denúncia aberto na leitura
    $this->actingAs(User::factory()->create());
    $reading = visit('/artigos/'.$article->slug)->withLocale('pt-BR');
    $reading = match ($mode) {
        'escuro' => $reading->inDarkMode(),
        'celular' => $reading->on()->mobile(),
        default => $reading,
    };
    // As entradas da leitura acompanham a rolagem; com o diálogo aberto, a
    // página para no meio delas. Pausar as animações as mostra inteiras.
    $reading->script("document.documentElement.classList.add('motion-paused')");
    $reading->click('button[aria-label="Mais ações"]:visible')
        ->click('Denunciar artigo')
        ->click('Outro')
        ->assertSee('O conteúdo continua no ar até a análise')
        // Inclui a transição de cor do botão de enviar, que fica ativo
        ->assertScript(ANIMATIONS_DONE)
        ->assertNoAccessibilityIssues();

    // A administradora: a lista e a análise com a decisão escolhida
    $this->actingAs(User::factory()->admin()->create());
    $admin = visit('/admin/reports/comment/'.$comment->id)->withLocale('pt-BR');
    $admin = match ($mode) {
        'escuro' => $admin->inDarkMode(),
        'celular' => $admin->on()->mobile(),
        default => $admin,
    };
    $admin->click('input[value="delete_comment"]')
        ->assertSee('apaga também a resposta')
        ->assertScript(ANIMATIONS_DONE)
        ->assertNoAccessibilityIssues();
})->with(['claro', 'escuro', 'celular']);

it('não tem problemas de acessibilidade nas penalidades', function (string $mode) {
    $adminUser = User::factory()->admin()->create();
    $user = User::factory()->create(['username' => 'caio-lima']);
    $this->actingAs($adminUser)->post(route('admin.users.suspend', $user), [
        'days' => 7, 'policy_item' => '1.2', 'reason' => 'Três artigos com links de afiliado sem aviso.',
    ]);
    $penalty = Penalty::query()->sole();
    Appeal::query()->create([
        'penalty_id' => $penalty->id, 'user_id' => $user->id, 'justification' => 'Os links eram da documentação oficial.',
    ]);
    $other = User::factory()->create();

    $apply = fn ($page) => match ($mode) {
        'escuro' => $page->inDarkMode(),
        'celular' => $page->on()->mobile(),
        default => $page,
    };

    // O painel: usuários, a conta com o diálogo da penalidade e as contestações
    foreach (['/admin/users', '/admin/users/'.$user->id, '/admin/appeals'] as $url) {
        $page = $apply(visit($url)->withLocale('pt-BR'));
        $page->assertScript(ANIMATIONS_DONE)->assertNoAccessibilityIssues();

        if ($mode === 'celular') {
            expect($page->script('window.innerWidth <= screen.width'))->toBeTrue("{$url} passa da largura da tela");
        }
    }
    $apply(visit('/admin/users/'.$other->id)->withLocale('pt-BR'))
        ->click('button.bg-danger-bg')
        ->assertSee('Nada é apagado')
        ->assertScript(ANIMATIONS_DONE)
        ->assertNoAccessibilityIssues();

    // Quem foi penalizada: o aviso da conta e a contestação pelo link
    $this->actingAs($user->fresh());
    $apply(visit('/conta/suspensa')->withLocale('pt-BR'))
        ->assertSee('Sua conta está suspensa')
        ->assertScript(ANIMATIONS_DONE)
        ->assertNoAccessibilityIssues();
    $link = URL::temporarySignedRoute('penalty.appeal', $penalty->appeal_deadline_at, ['penalty' => $penalty->id]);
    $apply(visit($link)->withLocale('pt-BR'))
        ->assertSee('Esta penalidade já foi contestada')
        ->assertScript(ANIMATIONS_DONE)
        ->assertNoAccessibilityIssues();
})->with(['claro', 'escuro', 'celular']);

it('não tem problemas de acessibilidade nos pedidos de dados do painel', function (string $mode) {
    $this->actingAs(User::factory()->admin()->create());
    DataRequest::query()->create([
        'protocol' => 'LGPD-2026-0142', 'type' => 'access', 'name' => 'Lia Martins', 'email' => 'lia@exemplo.dev',
        'details' => 'Quero saber quais dados de login vocês guardam.', 'locale' => 'pt_BR',
        'status' => 'in_review', 'confirmed_at' => now()->subDays(16),
    ]);

    $page = visit('/admin/data-requests')->withLocale('pt-BR');
    $page = match ($mode) {
        'escuro' => $page->inDarkMode(),
        'celular' => $page->on()->mobile(),
        default => $page,
    };

    $page->assertSee('LGPD-2026-0142')
        ->assertSee('Atrasado')
        ->assertScript(ANIMATIONS_DONE)
        ->assertNoAccessibilityIssues();
})->with(['claro', 'escuro', 'celular']);

it('não tem problemas de acessibilidade no formulário de contestação', function (string $mode) {
    $user = User::factory()->create();
    $this->actingAs(User::factory()->admin()->create())->post(route('admin.users.suspend', $user), [
        'days' => 7, 'policy_item' => '1.2', 'reason' => 'Três artigos com links de afiliado sem aviso.',
    ]);
    $penalty = Penalty::query()->sole();
    $this->actingAs($user->fresh());
    $link = URL::temporarySignedRoute('penalty.appeal', $penalty->appeal_deadline_at, ['penalty' => $penalty->id]);

    $page = visit($link)->withLocale('pt-BR');
    $page = match ($mode) {
        'escuro' => $page->inDarkMode(),
        'celular' => $page->on()->mobile(),
        default => $page,
    };

    $page->assertSee('Enviar contestação')
        ->assertScript(ANIMATIONS_DONE)
        ->assertNoAccessibilityIssues();
})->with(['claro', 'escuro', 'celular']);
