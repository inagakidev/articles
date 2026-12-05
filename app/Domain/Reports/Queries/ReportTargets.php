<?php

namespace App\Domain\Reports\Queries;

use App\Domain\Articles\Queries\PublicArticles;
use App\Domain\Reports\Enums\ReportTarget;
use App\Models\Article;
use App\Models\Comment;
use App\Models\User;

/**
 * O item de uma denúncia e quem o escreveu. Para denunciar, só o que está
 * à vista do público; a administradora vê o item como estiver agora.
 */
class ReportTargets
{
    public function __construct(private readonly PublicArticles $articles) {}

    /** O item à vista do público, para denunciar. */
    public function visible(ReportTarget $target, int $id): Article|Comment|User|null
    {
        return match ($target) {
            ReportTarget::Article => $this->articles->query()->find($id),
            ReportTarget::Comment => Comment::query()
                ->whereIn('article_id', $this->articles->query()->select('id'))
                ->find($id),
            // Só perfil público: conta com e-mail confirmado
            // Só perfil público: e-mail confirmado e sem penalidade ativa
            ReportTarget::Profile => User::query()->whereNotNull('email_verified_at')->available()->find($id),
        };
    }

    /** O item como está agora, para a análise (RF-174). */
    public function current(ReportTarget $target, int $id): Article|Comment|User|null
    {
        return match ($target) {
            ReportTarget::Article => Article::query()->withTrashed()->find($id),
            ReportTarget::Comment => Comment::query()->find($id),
            ReportTarget::Profile => User::query()->find($id),
        };
    }

    /**
     * Os itens de uma página da lista, como estão agora, com uma consulta
     * por tipo e já com o que o resumo mostra (título e autoria), sem N+1.
     *
     * @param  iterable<array{0: ReportTarget, 1: int}>  $keys
     * @return array<string, Article|Comment|User> Pela chave "tipo:id"
     */
    public function currentMany(iterable $keys): array
    {
        $ids = [];

        foreach ($keys as [$target, $id]) {
            $ids[$target->value][] = $id;
        }

        $found = [
            ReportTarget::Article->value => Article::query()->withTrashed()
                ->with(['currentVersion:id,title', 'latestVersion:article_versions.id,article_versions.article_id,title', 'author:id,name,username,avatar_path,avatar_color'])
                ->whereKey($ids[ReportTarget::Article->value] ?? [])->get(),
            ReportTarget::Comment->value => Comment::query()
                ->with(['article:id,current_version_id', 'article.currentVersion:id,title', 'author:id,name,username,avatar_path,avatar_color'])
                ->whereKey($ids[ReportTarget::Comment->value] ?? [])->get(),
            ReportTarget::Profile->value => User::query()->whereKey($ids[ReportTarget::Profile->value] ?? [])->get(),
        ];

        $items = [];

        foreach ($found as $target => $models) {
            foreach ($models as $model) {
                $items[$target.':'.$model->getKey()] = $model;
            }
        }

        return $items;
    }

    /** Quem escreveu o item (no perfil, a própria pessoa). */
    public function ownerId(Article|Comment|User $item): int
    {
        return $item instanceof User ? $item->id : $item->user_id;
    }
}
