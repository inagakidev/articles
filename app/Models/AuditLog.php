<?php

namespace App\Models;

use App\Domain\Audit\Enums\AuditAction;
use App\Domain\Audit\Exceptions\AuditLogIsAppendOnly;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\MassPrunable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * Um registro de auditoria (RF-291 a RF-293, D87). Só é incluído: alterar
 * ou apagar pelo modelo é recusado. As exceções são as da tabela de
 * retenção: a anonimização quando a conta sai (AnonymizeRemovedAccount) e
 * a remoção 12 meses depois, abaixo (D101).
 *
 * @property int $id
 * @property int|null $actor_id
 * @property AuditAction $action
 * @property string|null $subject_type
 * @property int|null $subject_id
 * @property string $subject_label
 * @property string|null $policy_item
 * @property string|null $reason
 * @property array<string, mixed>|null $details
 * @property Carbon|null $subject_removed_at
 * @property Carbon $created_at
 */
class AuditLog extends Model
{
    use MassPrunable;

    public const UPDATED_AT = null;

    /** Meses que o registro de conta excluída fica guardado (RF-292). */
    public const REMOVED_ACCOUNT_MONTHS = 12;

    /** @var list<string> */
    protected $guarded = ['id'];

    protected static function booted(): void
    {
        static::updating(fn () => throw AuditLogIsAppendOnly::make());
        static::deleting(fn () => throw AuditLogIsAppendOnly::make());
    }

    /**
     * Registros sobre conta excluída, 12 meses depois da saída, pelo
     * `model:prune` diário. A remoção vai direto à tabela, sem os eventos
     * que recusam apagar pelo modelo.
     *
     * @return Builder<static>
     */
    public function prunable(): Builder
    {
        return static::query()->where('subject_removed_at', '<', now()->subMonths(self::REMOVED_ACCOUNT_MONTHS));
    }

    /** @return BelongsTo<User, $this> */
    public function actor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'actor_id');
    }

    /** @return array<string, string> */
    protected function casts(): array
    {
        return [
            'action' => AuditAction::class,
            'details' => 'array',
            'created_at' => 'datetime',
            'subject_removed_at' => 'datetime',
        ];
    }
}
