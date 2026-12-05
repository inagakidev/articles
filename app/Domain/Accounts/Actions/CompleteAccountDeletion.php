<?php

namespace App\Domain\Accounts\Actions;

use App\Domain\Articles\Enums\ArticleState;
use App\Domain\Interactions\Actions\RemoveUserInteractions;
use App\Models\Article;
use App\Models\ArticleVersion;
use App\Models\Report;
use App\Models\User;
use App\Notifications\Accounts\AccountDeleted;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Storage;

/**
 * Exclusão definitiva, ao fim da carência (RF-045, RF-051 a RF-064,
 * RF-277 a RF-284):
 *
 * - artigos publicados ficam no ar só com a versão em vigor, como "autor
 *   removido", e ninguém mais os edita; o resto (rascunhos, despublicados,
 *   lixeira, nunca publicados) sai, com as imagens;
 * - comentários (com as respostas), curtidas e favoritos saem;
 * - denúncias feitas pela conta saem; as contra o perfil e os comentários
 *   são encerradas; as contra artigos que ficam no ar continuam abertas;
 * - a conta sai, com a foto e a capa do perfil, e o e-mail de conclusão
 *   vai para o endereço dela.
 */
class CompleteAccountDeletion
{
    public function __construct(private readonly RemoveUserInteractions $interactions) {}

    public function handle(User $user): void
    {
        $email = $user->routeNotificationForMail();
        $locale = $user->preferredLocale();
        $files = array_filter([$user->avatar_path, $user->cover_path]);

        DB::transaction(function () use ($user) {
            Article::query()->where('user_id', $user->id)->withTrashed()->get()
                ->each(fn (Article $article) => $this->stays($article)
                    ? $this->anonymize($article)
                    : $article->forceDelete());

            $this->interactions->handle($user);

            Report::query()->where('reporter_id', $user->id)->delete();

            // Os artigos que ficam já não são dela: o encerramento das
            // denúncias, na saída da conta, não os alcança (RF-281)
            $user->delete();
        });

        // Os arquivos só saem depois que a conta saiu: se a transação
        // falhar, o perfil continua com a foto e a capa
        if ($files !== []) {
            Storage::disk(config('filesystems.media'))->delete(array_values($files));
        }

        if ($email !== null) {
            Notification::route('mail', $email)->notify((new AccountDeleted)->locale($locale));
        }
    }

    private function stays(Article $article): bool
    {
        return ! $article->trashed()
            && $article->state === ArticleState::Published
            && $article->current_version_id !== null;
    }

    /** Fica só a versão em vigor, sem autor (RF-063). */
    private function anonymize(Article $article): void
    {
        ArticleVersion::query()
            ->where('article_id', $article->id)
            ->whereKeyNot($article->current_version_id)
            ->delete();

        $article->forceFill(['user_id' => null])->save();
    }
}
