<?php

/*
 * O rodapé (D105): marca e links numa linha e a linha da publicação embaixo.
 * As paradas ficam no começo, no meio e no fim da linha, também no celular.
 */

it('mostra os links e a linha da publicação, com as paradas nas pontas e no meio', function (string $mode) {
    $page = visit('/terms')->withLocale('pt-BR');
    $page = $mode === 'celular' ? $page->on()->mobile() : $page;

    $page->assertSee('Pedido de dados')
        ->assertSee('Gente de verdade lê, em até 6 horas')
        ->assertScript(<<<'JS'
            (() => {
                const track = document.querySelector('.publish-track').getBoundingClientRect();
                const dots = [...document.querySelectorAll('.publish-dot')].map((dot) => dot.getBoundingClientRect());
                const middle = (rect) => rect.left + rect.width / 2;
                return Math.abs(dots[0].left - track.left) < 2
                    && Math.abs(middle(dots[1]) - middle(track)) < 2
                    && Math.abs(dots[2].right - track.right) < 2;
            })()
            JS, true);
})->with(['computador', 'celular']);

it('o rodapé não tem mais as listas de tema e idioma', function () {
    visit('/terms')
        ->assertMissing('#idioma')
        ->assertMissing('#tema');
});

it('a linha anima em ciclo e para com "Pausar animações"', function () {
    $state = "document.querySelector('.publish-doc').getAnimations()[0]?.playState";

    $page = visit('/terms')->withLocale('pt-BR')->assertScript($state, 'running');
    $page->script("document.documentElement.classList.add('motion-paused')");
    $page->assertScript($state, 'paused');
});
