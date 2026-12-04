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

/**
 * Larguras, em px, dos mascotes de corpo inteiro e dos botões de ação à vista.
 * O mascote é medido pelo `offsetWidth`: inclinado ou num cartão que encolhe
 * na rolagem, a caixa da tela muda, mas a imagem tem o mesmo tamanho.
 */
const MOBILE_SIZES = <<<'JS'
(() => {
    const visible = (el) => el.getBoundingClientRect().width > 0;
    return {
        // Numa cena (data-mascot-scene), o mascote acompanha a cena (D117)
        mascots: [...document.querySelectorAll('[data-mascot]:not([data-mascot="rosto"])')]
            .filter((el) => visible(el) && !el.closest('[data-mascot-scene]')).map((el) => el.offsetWidth),
        scenes: [...document.querySelectorAll('[data-mascot-scene] [data-mascot]')]
            .filter(visible).map((el) => el.offsetWidth),
        actions: [...document.querySelectorAll('[data-action-row] > *')].filter(visible).map((el) => {
            const row = el.parentElement.getBoundingClientRect();
            const box = el.getBoundingClientRect();
            return Math.round(row.width - box.width) === 0 && Math.round(box.height) >= 48;
        }),
    };
})()
JS;

it('no celular, os mascotes têm o mesmo tamanho e os botões de ação ocupam a largura toda', function (string $who, array $urls) {
    if ($who === 'pessoa') {
        $this->actingAs(User::factory()->create());
    }

    foreach ($urls as $url) {
        $sizes = visit($url)->on()->mobile()->assertScript(ANIMATIONS_DONE)->script(MOBILE_SIZES);

        expect($sizes['mascots'])->not->toBeEmpty("{$url} sem mascote à vista")
            ->each->toBe(120);
        expect($sizes['actions'])->each->toBeTrue();
        // Na colagem da página inicial, o mascote fica maior que os 120 px
        // de sempre, para não sumir entre as folhas (D117)
        expect($sizes['scenes'])->each->toBeGreaterThan(120);
    }
})->with([
    'visitante' => ['visitante', ['/', '/artigos', '/login', '/busca?q=zzzz', '/nada-por-aqui']],
    'pessoa' => ['pessoa', ['/favoritos', '/notificacoes', '/my-articles']],
]);
