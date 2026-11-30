<?php

use App\Domain\Articles\Enums\VersionStatus;
use App\Models\Article;
use App\Models\ArticleVersion;
use App\Models\User;

/*
 * Nada estica a página além da tela no celular (375 px) e no tablet
 * (768 px): blocos de código, tabelas e links longos rolam dentro do próprio
 * espaço, sem rolagem lateral da página inteira.
 *
 * No celular emulado, conteúdo largo demais alarga a janela de layout
 * (innerWidth passa de screen.width); no tablet, a página fica mais larga que
 * a área visível (scrollWidth passa de clientWidth). O teste olha os dois.
 */

const NO_HORIZONTAL_SCROLL = <<<'JS'
window.innerWidth <= screen.width
    && document.documentElement.scrollWidth <= document.documentElement.clientWidth
JS;

/** Um artigo com o que costuma estourar a largura: código, link e palavra longos. */
function wideArticle(): Article
{
    $long = str_repeat('muito', 30);
    $article = Article::factory()->published()->create();

    ArticleVersion::query()->whereKey($article->current_version_id)->update([
        'content' => ['type' => 'doc', 'content' => [
            ['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => "Palavra sem espaço: {$long}."]]],
            ['type' => 'paragraph', 'content' => [[
                'type' => 'text',
                'text' => "https://exemplo.dev/{$long}",
                'marks' => [['type' => 'link', 'attrs' => ['href' => "https://exemplo.dev/{$long}"]]],
            ]]],
            ['type' => 'codeBlock', 'attrs' => ['language' => 'php'], 'content' => [['type' => 'text', 'text' => '$fila = '.str_repeat('dispatch(new SendInvoice($order))->onQueue("faturas")->', 4).';']]],
        ]],
    ]);

    return $article;
}

it('não rola para o lado no celular nem no tablet', function (string $who, array $urls) {
    $article = wideArticle();
    $author = $article->author;
    $version = ArticleVersion::factory()->for($article)->create([
        'status' => VersionStatus::Pending,
        'submitted_at' => now()->subHours(2),
    ]);

    match ($who) {
        'autora' => $this->actingAs($author),
        'admin' => $this->actingAs(User::factory()->admin()->create()),
        default => null,
    };

    foreach ($urls as $url) {
        $url = str_replace(
            ['{slug}', '{id}', '{username}', '{version}'],
            [$article->slug, (string) $article->id, $author->username, (string) $version->id],
            $url,
        );

        visit($url)->on()->mobile()
            ->assertScript(ANIMATIONS_DONE)
            ->assertScript(NO_HORIZONTAL_SCROLL, true);

        visit($url)->resize(768, 1024)
            ->assertScript(ANIMATIONS_DONE)
            ->assertScript(NO_HORIZONTAL_SCROLL, true);
    }
})->with([
    'visitante' => ['visitante', [
        '/', '/artigos', '/artigos/{slug}', '/busca?q=laravel', '/@{username}',
        '/terms', '/privacy', '/content-policy', '/privacidade/pedido',
        '/login', '/register', '/forgot-password', '/nada-por-aqui',
    ]],
    'autora' => ['autora', [
        '/my-articles', '/my-articles/trash', '/favoritos', '/notificacoes',
        '/settings/profile', '/settings/appearance', '/settings/security',
        '/write', '/articles/{id}/edit', '/articles/{id}/preview',
    ]],
    'administração' => ['admin', [
        '/admin', '/admin/queue', '/admin/reports', '/admin/audit',
        '/admin/taxonomy', '/admin/users', '/admin/appeals',
        '/admin/data-requests', '/admin/versions/{version}',
    ]],
]);
