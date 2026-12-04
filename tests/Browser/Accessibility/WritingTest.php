<?php

use App\Domain\Articles\Enums\VersionStatus;
use App\Models\Article;
use App\Models\ArticleImage;
use App\Models\ArticleVersion;
use App\Models\Category;
use App\Models\User;
use Illuminate\Support\Facades\Storage;

/*
 * Quem escreve: o editor, a prévia, Meus artigos e a Lixeira.
 *
 * Cada tela passa pelo axe e falha com qualquer violação "critical" ou
 * "serious" (D63). Antes da análise, a página espera as animações de entrada
 * terminarem (ANIMATIONS_DONE, em tests/Pest.php): no meio delas o texto
 * ainda está transparente e o axe mediria um contraste falso.
 */

it('não tem problemas de acessibilidade no editor e na prévia', function () {
    Storage::fake('media');
    $user = User::factory()->create();
    $this->actingAs($user);
    $article = Article::factory()->for($user, 'author')->create();
    [$figure, $cover] = ArticleImage::factory()->for($article)->count(2)->create(['width' => 2, 'height' => 1])->all();
    $pixel = (string) base64_decode('UklGRiQAAABXRUJQVlA4IBgAAAAwAQCdASoCAAEAAUAmJaQAA3AA/vuUAAA=');
    Storage::disk('media')->put($figure->path(), $pixel);
    Storage::disk('media')->put($cover->path(), $pixel);
    $version = ArticleVersion::factory()->for($article)->create([
        'title' => 'Filas no Laravel',
        'cover_image_id' => $cover->id,
        'cover_alt' => 'Fila de jobs',
        'category_id' => Category::query()->value('id'),
        'content' => ['type' => 'doc', 'content' => [
            ['type' => 'heading', 'attrs' => ['level' => 2], 'content' => [['type' => 'text', 'text' => 'Quem tira o job']]],
            ['type' => 'paragraph', 'content' => [
                ['type' => 'text', 'text' => 'Um texto com '],
                ['type' => 'text', 'text' => 'destaque', 'marks' => [['type' => 'highlight', 'attrs' => ['color' => 'amarelo']]]],
                ['type' => 'text', 'text' => ' e '],
                ['type' => 'text', 'text' => 'link', 'marks' => [['type' => 'link', 'attrs' => ['href' => 'https://laravel.com']]]],
            ]],
            ['type' => 'codeBlock', 'attrs' => ['language' => 'php'], 'content' => [['type' => 'text', 'text' => "// fila\ndispatch(new SendInvoice(\$order));"]]],
            // Sem texto alternativo: o editor mostra o erro, que também passa pelo axe
            ['type' => 'image', 'attrs' => ['id' => $figure->uuid, 'caption' => 'Figura 1']],
        ]],
    ]);
    $version->images()->attach([$figure->id, $cover->id]);

    foreach (['/write', "/articles/{$article->id}/edit", "/articles/{$article->id}/preview"] as $url) {
        visit($url)->assertScript(ANIMATIONS_DONE)->assertNoAccessibilityIssues();
        visit($url)->inDarkMode()->assertScript(ANIMATIONS_DONE)->assertNoAccessibilityIssues();
        visit($url)->on()->mobile()->assertScript(ANIMATIONS_DONE)->assertNoAccessibilityIssues();
    }
});

it('não tem problemas de acessibilidade no editor lado a lado e com os detalhes abertos', function (bool $dark) {
    $user = User::factory()->create();
    $this->actingAs($user);
    $article = Article::factory()->for($user, 'author')->create();
    ArticleVersion::factory()->for($article)->create([
        'title' => 'Filas no Laravel',
        'category_id' => Category::query()->value('id'),
    ]);

    $page = visit("/articles/{$article->id}/edit");
    $page = $dark ? $page->inDarkMode() : $page;

    // A prévia ao lado mostra o artigo com o mesmo topo da leitura (D113)
    $page->withLocale('pt-BR')
        ->click('label:has-text("Lado a lado")')
        ->assertSee('Prévia · ainda não publicado')
        ->assertScript(ANIMATIONS_DONE)
        ->assertNoAccessibilityIssues()
        // O painel de detalhes, com os selects do design system
        ->click('Abrir')
        ->assertSee('Idioma do artigo')
        ->assertScript(ANIMATIONS_DONE)
        ->assertNoAccessibilityIssues();
})->with(['claro' => false, 'escuro' => true]);

it('não tem problemas de acessibilidade em Meus artigos e na Lixeira', function () {
    $user = User::factory()->create();
    $this->actingAs($user);

    foreach ([VersionStatus::Draft, VersionStatus::Pending, VersionStatus::Rejected] as $status) {
        ArticleVersion::factory()->for(Article::factory()->for($user, 'author'))->create([
            'status' => $status,
            'submitted_at' => now()->subHour(),
            'decided_at' => $status === VersionStatus::Rejected ? now() : null,
            'decision_reason' => $status === VersionStatus::Rejected ? 'Faltam as fontes.' : null,
        ]);
    }

    $published = Article::factory()->for($user, 'author')->published()->create();
    ArticleVersion::factory()->for($published)->create(['status' => VersionStatus::Pending, 'submitted_at' => now()]);
    ArticleVersion::factory()->for(Article::factory()->for($user, 'author'))->create()->article->delete();

    foreach (['/my-articles', '/my-articles/trash'] as $url) {
        visit($url)->assertScript(ANIMATIONS_DONE)->assertNoAccessibilityIssues();
        visit($url)->inDarkMode()->assertScript(ANIMATIONS_DONE)->assertNoAccessibilityIssues();
        visit($url)->on()->mobile()->assertScript(ANIMATIONS_DONE)->assertNoAccessibilityIssues();
    }
});

it('não tem problemas de acessibilidade em Meus artigos vazio', function () {
    $this->actingAs(User::factory()->create());

    visit('/my-articles')->assertScript(ANIMATIONS_DONE)->assertNoAccessibilityIssues();
    visit('/my-articles')->inDarkMode()->assertScript(ANIMATIONS_DONE)->assertNoAccessibilityIssues();
});
