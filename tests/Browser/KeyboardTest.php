<?php

use App\Models\Article;
use App\Models\User;

/*
 * Uso só com o teclado: o atalho para o conteúdo em cada layout e os menus,
 * folhas e diálogos que abrem por cima (abrem pelo teclado, prendem o foco
 * enquanto abertos e devolvem o foco a quem os abriu ao fechar com Esc).
 *
 * `keys()` foca o elemento indicado antes de apertar a tecla; com `:focus`,
 * a tecla sai de onde o foco já está.
 */

/** O href do primeiro elemento que o Tab alcança na página. */
const FIRST_TABBABLE = <<<'JS'
[...document.querySelectorAll('a[href], button, input, select, textarea, [tabindex]')]
    .find((el) => el.tabIndex >= 0 && !el.disabled)?.getAttribute('href')
JS;

/** O atalho só ocupa espaço na tela com o foco (`sr-only` até lá). */
const SKIP_LINK_SHOWN = "document.querySelector('a[href=\"#conteudo\"]').getBoundingClientRect().width > 1";

const ACTIVE_IN_DIALOG = "!!document.activeElement?.closest('[role=\"dialog\"]')";

const TABS = ['Tab', 'Tab', 'Tab', 'Tab', 'Tab', 'Tab', 'Tab', 'Tab', 'Tab', 'Tab'];

it('o atalho para o conteúdo vem primeiro, aparece com o foco e leva ao conteúdo', function (string $url, ?string $who) {
    $article = Article::factory()->published()->create();

    if ($who === 'admin') {
        $this->actingAs(User::factory()->admin()->create());
    } elseif ($who === 'autora') {
        $this->actingAs($article->author);
    }

    $page = visit(str_replace(['{slug}', '{id}'], [$article->slug, (string) $article->id], $url))
        ->assertScript(FIRST_TABBABLE, '#conteudo')
        ->assertScript(SKIP_LINK_SHOWN, false);

    $page->script("document.querySelector('a[href=\"#conteudo\"]').focus()");

    $page->assertScript(SKIP_LINK_SHOWN, true)
        ->keys(':focus', 'Enter')
        ->assertScript('document.activeElement?.id', 'conteudo');
})->with([
    'página pública' => ['/artigos', null],
    'leitura' => ['/artigos/{slug}', null],
    'apresentação' => ['/', null],
    'entrar' => ['/login', null],
    'painel' => ['/admin', 'admin'],
    'configurações' => ['/settings/profile', 'autora'],
    'editor' => ['/articles/{id}/edit', 'autora'],
]);

it('o menu do celular prende o foco e devolve ao botão com Esc', function () {
    visit('/terms')->withLocale('pt-BR')->on()->mobile()
        ->keys('header button[aria-label="Menu"]', 'Enter')
        ->assertVisible('[role="dialog"]')
        ->assertScript(ACTIVE_IN_DIALOG, true)
        ->keys(':focus', TABS)
        ->assertScript(ACTIVE_IN_DIALOG, true)
        ->keys(':focus', 'Escape')
        ->assertMissing('[role="dialog"]')
        ->assertScript("document.activeElement?.getAttribute('aria-label')", 'Menu');
});

it('"Você" da barra do celular abre pelo teclado e devolve o foco com Esc (D132)', function () {
    $this->actingAs(User::factory()->create(['username' => 'lia-teclado']));

    visit('/artigos')->withLocale('pt-BR')->on()->mobile()
        ->keys('nav button[aria-haspopup="dialog"]', 'Enter')
        ->assertVisible('[role="dialog"]')
        ->assertSee('@lia-teclado')
        ->assertScript(ACTIVE_IN_DIALOG, true)
        ->keys(':focus', 'Escape')
        ->assertMissing('[role="dialog"]')
        ->assertScript("document.activeElement?.getAttribute('aria-haspopup')", 'dialog');
});

it('o menu da conta navega pelas setas e devolve o foco com Esc', function () {
    $this->actingAs(User::factory()->create(['name' => 'Lia Martins']));

    visit('/artigos')->withLocale('pt-BR')
        ->keys('[aria-label="Menu da conta: Lia Martins"]', 'Enter')
        ->assertVisible('[role="menu"]')
        ->keys(':focus', 'ArrowDown')
        ->assertScript("document.activeElement?.getAttribute('role')", 'menuitem')
        ->keys(':focus', 'Escape')
        ->assertMissing('[role="menu"]')
        ->assertScript("document.activeElement?.getAttribute('aria-label')", 'Menu da conta: Lia Martins');
});

it('um diálogo prende o foco e devolve ao botão que o abriu', function () {
    $this->actingAs(User::factory()->create());

    visit('/settings/security')->withLocale('pt-BR')
        ->type('password', 'password')
        ->click('button[type="submit"]')
        ->assertSee('Solicitar exclusão da conta')
        ->keys('button:has-text("Solicitar exclusão da conta")', 'Enter')
        ->assertSee('Excluir sua conta?')
        ->assertScript(ACTIVE_IN_DIALOG, true)
        ->keys(':focus', TABS)
        ->assertScript(ACTIVE_IN_DIALOG, true)
        ->keys(':focus', 'Escape')
        ->assertMissing('[role="dialog"]')
        ->assertScript('document.activeElement?.textContent', 'Solicitar exclusão da conta');
});

it('o foco não fica escondido atrás do cabeçalho fixo', function (string $url) {
    $article = Article::factory()->published()->create();
    $this->actingAs($article->author);

    // Um link que, rolando a página, ficou na tela mas embaixo do cabeçalho:
    // sem reserva no topo, o navegador acha que ele já está à vista e não rola
    visit(str_replace(['{slug}', '{id}'], [$article->slug, (string) $article->id], $url))
        ->assertScript(ANIMATIONS_DONE)
        ->assertScript(<<<'JS'
            (() => {
                const bar = document.querySelector('[data-sticky-top]');
                const target = [...document.querySelectorAll('main a[href], main button')]
                    .find((el) => el.getBoundingClientRect().height > 0 && el.getBoundingClientRect().top + window.scrollY > 400);
                window.scrollTo(0, target.getBoundingClientRect().top + window.scrollY - 8);
                target.focus();
                return target.getBoundingClientRect().top >= bar.getBoundingClientRect().bottom;
            })()
            JS, true);
})->with([
    'leitura' => '/artigos/{slug}',
    'apresentação' => '/',
    'prévia' => '/articles/{id}/preview',
]);
