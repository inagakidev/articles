<?php

namespace App\Domain\Moderation\Queries;

use App\Domain\Articles\Enums\ArticleState;
use App\Domain\Articles\Enums\VersionStatus;
use App\Models\Article;
use App\Models\Comment;
use App\Models\User;

/**
 * O que a administradora precisa saber de uma conta antes de penalizar
 * (prancha "Admin · Usuário e penalidade"): os números e o que a suspensão
 * esconde. As denúncias abertas vêm de `Reports` (OpenReportsAbout), que já
 * depende de `Moderation`; buscá-las aqui fecharia um ciclo.
 */
class UserOverview
{
    /** @return array{published: int, comments: int, pending: int, penalties: int} */
    public function for(User $user): array
    {
        $articles = Article::query()->where('user_id', $user->id);
        $comments = Comment::query()->where('user_id', $user->id);

        return [
            'published' => (clone $articles)->where('state', ArticleState::Published)->count(),
            'comments' => (clone $comments)->count(),
            // Versões na fila, que voltam a rascunho com a suspensão (RF-210)
            'pending' => (clone $articles)->whereHas('versions', fn ($query) => $query->where('status', VersionStatus::Pending))->count(),
            'penalties' => $user->penalties()->count(),
        ];
    }
}
