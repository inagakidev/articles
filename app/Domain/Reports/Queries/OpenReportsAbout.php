<?php

namespace App\Domain\Reports\Queries;

use App\Domain\Reports\Enums\ReportStatus;
use App\Domain\Reports\Enums\ReportTarget;
use App\Models\Article;
use App\Models\Comment;
use App\Models\Report;
use App\Models\User;

/**
 * Denúncias abertas contra uma conta: o perfil, os artigos e os comentários
 * dela. A tela da conta no painel mostra o número antes de penalizar.
 */
class OpenReportsAbout
{
    public function count(User $user): int
    {
        return Report::query()
            ->where('status', ReportStatus::Open)
            ->where(fn ($query) => $query
                ->where(fn ($profile) => $profile->where('target', ReportTarget::Profile)->where('target_id', $user->id))
                ->orWhere(fn ($article) => $article->where('target', ReportTarget::Article)
                    ->whereIn('target_id', Article::query()->where('user_id', $user->id)->select('id')))
                ->orWhere(fn ($comment) => $comment->where('target', ReportTarget::Comment)
                    ->whereIn('target_id', Comment::query()->where('user_id', $user->id)->select('id'))))
            ->count();
    }
}
