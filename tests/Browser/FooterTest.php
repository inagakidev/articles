<?php

/*
 * O rodapé com o mascote que reage (D104): o balão e a pose mudam com o link
 * sob o mouse ou com o foco, e voltam ao descanso quando a pessoa sai. As
 * asserções esperam a troca acontecer; nenhuma espera fixa.
 */

it('o mascote e o balão reagem ao link sob o mouse', function () {
    inPortuguese(visit('/terms'))
        ->assertSee('Chegou ao fim? Bora pro próximo.')
        ->hover('footer a[href$="/privacy"]')
        ->assertSee('Seus dados, suas escolhas.')
        ->assertPresent('footer [data-pose="pensativo"]')
        ->hover('footer a[href$="/artigos"]')
        ->assertSee('Tem artigo novo esperando você.')
        ->assertPresent('footer [data-pose="lendo"]');
});

it('"Começar a escrever" comemora com confete', function () {
    inPortuguese(visit('/terms'))
        ->hover('footer a[href$="/register"]:has(svg)')
        ->assertSee('Isso! O próximo artigo é seu.')
        ->assertPresent('footer [data-pose="comemorando"]')
        ->assertPresent('footer .footer-confetti');
});

it('o rodapé não tem mais as listas de tema e idioma', function () {
    visit('/terms')
        ->assertMissing('#idioma')
        ->assertMissing('#tema');
});
