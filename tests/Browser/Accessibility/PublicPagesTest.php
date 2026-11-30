<?php

use App\Models\Article;
use App\Models\ArticleVersion;
use App\Models\Category;
use App\Models\DataRequest;
use App\Models\Tag;
use App\Models\User;
use Illuminate\Support\Facades\URL;

/*
 * Páginas públicas: as telas de entrada nos dois temas, nos dois idiomas e no
 * celular, a listagem, a leitura, a busca, o perfil e o compartilhar.
 *
 * Cada tela passa pelo axe e falha com qualquer violação "critical" ou
 * "serious" (D63). Antes da análise, a página espera as animações de entrada
 * terminarem (ANIMATIONS_DONE, em tests/Pest.php): no meio delas o texto
 * ainda está transparente e o axe mediria um contraste falso.
 */

$telas = [
    'início' => '/',
    'entrar' => '/login',
    'criar conta' => '/register',
    'recuperar senha' => '/forgot-password',
    'nova senha' => '/reset-password/token?email=lia%40exemplo.dev',
    'termos de uso' => '/terms',
    'política de privacidade' => '/privacy',
    'política de conteúdo com item destacado' => '/content-policy?item=4.2',
];

it('não tem problemas de acessibilidade no tema claro', function (string $url) {
    visit($url)->inLightMode()->assertScript(ANIMATIONS_DONE)->assertNoAccessibilityIssues();
})->with($telas);

it('não tem problemas de acessibilidade no tema escuro', function (string $url) {
    visit($url)->inDarkMode()->assertScript(ANIMATIONS_DONE)->assertNoAccessibilityIssues();
})->with($telas);

it('não tem problemas de acessibilidade em inglês', function (string $url) {
    visit($url)->withLocale('en-US')->assertScript(ANIMATIONS_DONE)->assertNoAccessibilityIssues();
})->with($telas);

it('não tem problemas de acessibilidade no celular', function (string $url) {
    visit($url)->on()->mobile()->assertScript(ANIMATIONS_DONE)->assertNoAccessibilityIssues();
})->with($telas);

it('não tem problemas de acessibilidade na listagem, na leitura e no 404', function (string $url, string $mode) {
    $category = Category::query()->firstOrFail();
    $articles = Article::factory()->published()->count(13)->create();
    $article = $articles->first();
    ArticleVersion::query()->whereKey($article->current_version_id)->update([
        'category_id' => $category->id,
        'decided_at' => now()->addDay(),
        'content' => ['type' => 'doc', 'content' => [
            ['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => 'Quando comecei com filas no Laravel.']]],
            ['type' => 'heading', 'attrs' => ['level' => 2], 'content' => [['type' => 'text', 'text' => 'Quem tira o job da fila']]],
            ['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => 'O worker, um processo de longa duração.']]],
            ['type' => 'codeBlock', 'attrs' => ['language' => 'php'], 'content' => [['type' => 'text', 'text' => 'php artisan queue:work']]],
        ]],
    ]);
    $page = visit(str_replace('{slug}', (string) $article->slug, $url));

    $page = match ($mode) {
        'escuro' => $page->inDarkMode(),
        'inglês' => $page->withLocale('en-US'),
        'celular' => $page->on()->mobile(),
        default => $page,
    };

    $page->assertScript(ANIMATIONS_DONE)->assertNoAccessibilityIssues();
})->with([
    'início com artigos' => '/',
    'listagem' => '/artigos',
    'listagem, página 2' => '/artigos?page=2',
    'leitura' => '/artigos/{slug}',
    '404' => '/nada-por-aqui',
])->with(['claro', 'escuro', 'inglês', 'celular']);

it('não tem problemas de acessibilidade na busca', function (string $url, string $mode) {
    $category = Category::query()->firstOrFail();
    $article = Article::factory()->published()->create();
    $article->currentVersion->update(['title' => 'Concorrência em Go, do zero']);
    $article->currentVersion->tags()->attach(Tag::query()->create(['name' => 'laravel', 'loose_key' => 'laravel']));
    Article::factory()->published()->count(3)->create();
    $page = visit(str_replace('{categoria}', $category->slug, $url));

    $page = match ($mode) {
        'escuro' => $page->inDarkMode(),
        'inglês' => $page->withLocale('en-US'),
        'celular' => $page->on()->mobile(),
        default => $page,
    };

    $page->assertSee(str_contains($url, 'kubernets') ? 'kubernets' : 'Concorrência em Go')
        ->assertScript(ANIMATIONS_DONE)
        ->assertNoAccessibilityIssues();
})->with([
    'com resultados e termo curto' => '/busca?q=go&tags[]=laravel',
    'sem resultados' => '/busca?q=kubernets&categoria={categoria}',
])->with(['claro', 'escuro', 'inglês', 'celular']);

it('não tem problemas de acessibilidade nos filtros da busca', function () {
    Article::factory()->published()->count(2)->create();

    visit('/busca')
        ->withLocale('pt-BR')
        ->press('Filtros')
        ->assertSee('Publicado em')
        ->assertScript(ANIMATIONS_DONE)
        ->assertNoAccessibilityIssues();

    visit('/busca')
        ->withLocale('pt-BR')
        ->on()->mobile()
        ->press('Filtros')
        ->assertSee('Publicado em')
        ->assertScript(ANIMATIONS_DONE)
        ->assertNoAccessibilityIssues();
});

it('não tem problemas de acessibilidade no perfil público', function () {
    User::factory()->create(['username' => 'rafa-moreira', 'bio' => 'Dev back-end.']);

    visit('/@rafa-moreira')->assertScript(ANIMATIONS_DONE)->assertNoAccessibilityIssues();
    visit('/@rafa-moreira')->inDarkMode()->assertScript(ANIMATIONS_DONE)->assertNoAccessibilityIssues();
    visit('/@rafa-moreira')->on()->mobile()->assertScript(ANIMATIONS_DONE)->assertNoAccessibilityIssues();
});

it('não tem problemas de acessibilidade no compartilhar', function () {
    $user = User::factory()->create(['username' => 'rafa-moreira']);
    $article = Article::factory()->for($user, 'author')->published()->create();

    visit('/artigos/'.$article->slug)
        ->withLocale('pt-BR')
        ->click('button[aria-label="Compartilhar"]:visible')
        ->assertSee('Compartilhar artigo')
        ->assertScript(ANIMATIONS_DONE)
        ->assertNoAccessibilityIssues();

    visit('/@rafa-moreira')
        ->withLocale('pt-BR')
        ->on()->mobile()
        ->press('Compartilhar perfil')
        ->assertSee('Link do perfil')
        ->assertScript(ANIMATIONS_DONE)
        ->assertNoAccessibilityIssues();
});

it('não tem problemas de acessibilidade no pedido de dados', function (string $mode) {
    $page = visit('/privacidade/pedido')->withLocale('pt-BR');
    $page = match ($mode) {
        'escuro' => $page->inDarkMode(),
        'celular' => $page->on()->mobile(),
        default => $page,
    };

    $page->assertSee('Pedido sobre seus dados')
        ->assertScript(ANIMATIONS_DONE)
        ->assertNoAccessibilityIssues()
        // Sem tipo, com e-mail incompleto e sem a declaração (prancha "Pedido · erros")
        ->type('#pedido-nome', 'Lia Martins')
        ->type('#pedido-email', 'lia@exemplo')
        ->press('Enviar pedido')
        ->assertSee('Revise 3 campos antes de enviar')
        ->assertScript(ANIMATIONS_DONE)
        ->assertNoAccessibilityIssues()
        ->click('#pedido-tipo-access')
        ->type('#pedido-email', 'lia@exemplo.dev')
        ->click('#pedido-titular')
        ->press('Enviar pedido')
        ->assertSee('Número do pedido')
        ->assertScript(ANIMATIONS_DONE)
        ->assertNoAccessibilityIssues();
})->with(['claro', 'escuro', 'celular']);

it('não tem problemas de acessibilidade no pedido de dados depois da confirmação', function (string $mode) {
    $dataRequest = DataRequest::query()->create([
        'protocol' => 'LGPD-2026-0142', 'type' => 'access', 'name' => 'Lia Martins', 'email' => 'lia@exemplo.dev',
        'details' => 'Quero saber quais dados de login vocês guardam.', 'locale' => 'pt_BR',
        'status' => 'awaiting_confirmation',
    ]);
    $link = URL::temporarySignedRoute('privacy.request.confirm', now()->addDay(), ['dataRequest' => $dataRequest->id]);

    $page = visit($link)->withLocale('pt-BR');
    $page = match ($mode) {
        'escuro' => $page->inDarkMode(),
        'celular' => $page->on()->mobile(),
        default => $page,
    };

    $page->assertSee('LGPD-2026-0142')
        ->assertSee('Análise')
        ->assertScript(ANIMATIONS_DONE)
        ->assertNoAccessibilityIssues();
})->with(['claro', 'escuro', 'celular']);

it('não tem problemas de acessibilidade na página de manutenção', function (string $mode) {
    $this->app->maintenanceMode()->activate([]);

    try {
        $page = visit('/artigos')->withLocale('pt-BR');
        $page = match ($mode) {
            'escuro' => $page->inDarkMode(),
            'celular' => $page->on()->mobile(),
            default => $page,
        };

        $page->assertSee('Voltamos já')->assertNoAccessibilityIssues();
    } finally {
        $this->app->maintenanceMode()->deactivate();
    }
})->with(['claro', 'escuro', 'celular']);
