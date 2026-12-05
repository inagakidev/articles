<?php

namespace App\Domain\Shared\Enums;

/**
 * Pastéis fixos do DESIGN §2.7, pelo nome; o frontend os mapeia para os
 * tokens. Usados nas categorias e na cor do perfil (D118).
 */
enum PastelColor: string
{
    case Lavender = 'lavender';
    case Lilac = 'lilac';
    case Mint = 'mint';
    case Yellow = 'yellow';
    case Pink = 'pink';
    case Blue = 'blue';
    case Peach = 'peach';
}
