<?php

namespace App\Domain\Audit\Actions;

use App\Models\User;
use App\Support\Like;
use Illuminate\Support\Facades\DB;

/**
 * Antes de a conta sair (exclusão voluntária, banimento sem contestação ou
 * conta nunca verificada), a auditoria deixa de identificá-la: o `@username`
 * e o nome viram um identificador anônimo (RF-057, RF-058). Os registros
 * sobre a própria conta ganham a data da saída e são apagados 12 meses
 * depois (RF-292); os de artigos que ficam no ar continuam, com a autora
 * anonimizada, como o próprio artigo.
 *
 * A auditoria só aceita inclusões pelo modelo (RF-291). Esta é uma das
 * exceções previstas na tabela de retenção, por isso vai direto à tabela.
 */
class AnonymizeRemovedAccount
{
    public function handle(User $user): void
    {
        $anonymous = self::label($user);
        $mention = '/@'.preg_quote($user->username, '/').'(?![a-z0-9_-])/';

        DB::table('audit_logs')
            ->where(fn ($rows) => $rows
                ->where(fn ($own) => $own->where('subject_type', 'User')->where('subject_id', $user->id))
                ->orWhere('subject_label', 'like', Like::contains('@'.$user->username)))
            // Por id: o rótulo atualizado deixa de casar com o filtro, e a
            // paginação por posição pularia linhas
            ->eachById(function (object $row) use ($user, $anonymous, $mention) {
                $own = $row->subject_type === 'User' && (int) $row->subject_id === $user->id;
                $label = (string) preg_replace($mention, '@'.$anonymous, (string) $row->subject_label);

                DB::table('audit_logs')->where('id', $row->id)->update([
                    'subject_label' => $own ? str_replace($user->name, $anonymous, $label) : $label,
                    'subject_removed_at' => $own ? now() : $row->subject_removed_at,
                ]);
            });
    }

    /** "conta-3f9a1c2e": sempre o mesmo para a conta, sem revelar quem era. */
    public static function label(User $user): string
    {
        return 'conta-'.substr(hash_hmac('sha256', (string) $user->id, (string) config('app.key')), 0, 8);
    }
}
