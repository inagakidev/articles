<?php

use App\Models\Article;

/*
 * As trocas de tema e de idioma usam a View Transitions API (D74). O
 * Chromium dos testes tem suporte, então aqui roda o caminho animado: a
 * troca tem de acontecer e a marca da transição tem de sair do <html>.
 *
 * A escolha de idioma fica guardada entre os testes, então quem procura os
 * botões pelo nome começa voltando para o português (inPortuguese, em
 * tests/Pest.php). As asserções esperam a
 * troca acontecer; nenhuma espera fixa.
 */

it('na leitura pelo celular, o visitante troca tema e idioma no cabeçalho', function () {
    $article = Article::factory()->published()->create();

    inPortuguese(visit('/artigos/'.$article->slug)->on()->mobile()->inLightMode())
        ->click('header [aria-label^="Tema: seguir"]')
        ->click('header [aria-label^="Tema: claro"]')
        ->assertScript("document.documentElement.classList.contains('dark')", true)
        ->click('header [aria-label^="Idioma"]')
        ->assertScript('document.documentElement.lang', 'en');
});

it('troca o idioma pelo botão do cabeçalho', function (string $url, string $english) {
    inPortuguese(visit($url))
        ->click('[aria-label^="Idioma"]')
        ->assertSee($english)
        ->assertScript("document.documentElement.classList.contains('vt-locale')", false);
})->with([
    'apresentação' => ['/', 'From draft to live, in three steps'],
    'termos de uso' => ['/terms', 'Terms of use'],
]);

it('troca o tema pelo botão do cabeçalho, nas três opções', function (string $url) {
    inPortuguese(visit($url)->inLightMode())
        ->click('[aria-label^="Tema: seguir"]')
        ->click('[aria-label^="Tema: claro"]')
        ->assertScript("document.documentElement.classList.contains('dark')", true)
        ->assertScript("document.documentElement.classList.contains('vt-theme')", false)
        ->click('[aria-label^="Tema: escuro"]')
        ->assertScript("document.documentElement.classList.contains('dark')", false);
})->with([
    'apresentação' => ['/'],
    'termos de uso' => ['/terms'],
]);
