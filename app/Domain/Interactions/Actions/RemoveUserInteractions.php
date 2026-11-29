<?php

namespace App\Domain\Interactions\Actions;

use App\Models\Comment;
use App\Models\User;
use Illuminate\Support\Facades\DB;

/**
 * Apaga o que a conta fez nas conversas: comentários, com todas as
 * respostas, mesmo as de outras pessoas (RF-146, RF-278), curtidas em
 * artigos e comentários (RF-279) e favoritos (RF-280). As contagens são
 * calculadas na hora, então caem junto. Usada no banimento e na exclusão
 * definitiva da conta.
 */
class RemoveUserInteractions
{
    public function handle(User $user): void
    {
        // Um a um, para cada comentário encerrar as denúncias dele (RF-175)
        Comment::query()->where('user_id', $user->id)->get()
            ->each(fn (Comment $comment) => $comment->delete());

        DB::table('article_likes')->where('user_id', $user->id)->delete();
        DB::table('comment_likes')->where('user_id', $user->id)->delete();
        DB::table('favorites')->where('user_id', $user->id)->delete();
    }
}
