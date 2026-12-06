<?php

namespace App\Domain\Interactions\Actions;

use App\Domain\Articles\Queries\PublicArticles;
use App\Domain\Interactions\Exceptions\InteractionRefused;
use App\Models\Comment;

/**
 * Edita o próprio comentário (RF-143), marcando que foi editado. Como
 * comentar, só vale com o artigo à vista do público (RF-352, D123).
 */
class EditComment
{
    public function __construct(private readonly PublicArticles $articles) {}

    /** @throws InteractionRefused */
    public function handle(Comment $comment, string $body): Comment
    {
        if (! $this->articles->query()->whereKey($comment->article_id)->exists()) {
            throw InteractionRefused::notVisible();
        }

        if ($body !== $comment->body) {
            $comment->forceFill(['body' => $body, 'edited_at' => now()])->save();
        }

        return $comment;
    }
}
