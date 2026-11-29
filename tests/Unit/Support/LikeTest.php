<?php

use App\Support\Like;

/*
 * Termos de busca por LIKE: o que a pessoa digita é texto, nunca curinga.
 */

test('curingas e a barra viram texto', function () {
    expect(Like::escape('100%'))->toBe('100\%')
        ->and(Like::escape('nome_de_usuario'))->toBe('nome\_de\_usuario')
        ->and(Like::escape('C:\pasta'))->toBe('C:\\\\pasta')
        ->and(Like::escape('filas'))->toBe('filas');
});

test('contains procura o termo em qualquer parte', function () {
    expect(Like::contains('50%'))->toBe('%50\%%');
});
