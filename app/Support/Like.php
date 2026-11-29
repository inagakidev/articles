<?php

namespace App\Support;

/**
 * Termo digitado numa busca por LIKE: `%`, `_` e a barra invertida viram
 * texto, não curinga. Sem isso, "%" na busca do painel acharia tudo.
 */
final class Like
{
    public static function escape(string $value): string
    {
        return str_replace(['\\', '%', '_'], ['\\\\', '\\%', '\\_'], $value);
    }

    /** O termo em qualquer parte do texto ("%termo%"). */
    public static function contains(string $value): string
    {
        return '%'.self::escape($value).'%';
    }
}
