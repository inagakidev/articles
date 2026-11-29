<?php

namespace App\Models;

use App\Domain\Privacy\Enums\DataRequestStatus;
use App\Domain\Privacy\Enums\DataRequestType;
use Carbon\CarbonInterface;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\MassPrunable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * Um pedido de titular sobre os próprios dados (LGPD, RF-384 a RF-389, D102).
 *
 * @property int $id
 * @property string|null $protocol
 * @property DataRequestType $type
 * @property string $name
 * @property string $email
 * @property string|null $details
 * @property string $locale
 * @property DataRequestStatus $status
 * @property Carbon|null $confirmed_at
 * @property string|null $answer
 * @property int|null $answered_by_id
 * @property Carbon|null $answered_at
 * @property Carbon $created_at
 */
class DataRequest extends Model
{
    use MassPrunable;

    /** Horas para confirmar o e-mail; depois, o pedido expira (RF-386). */
    public const CONFIRMATION_HOURS = 24;

    /** Dias para responder, contados da confirmação (RF-388). */
    public const ANSWER_DAYS = 15;

    /** Meses que o pedido respondido fica guardado (D102). */
    public const RETENTION_MONTHS = 12;

    /** @var list<string> */
    protected $guarded = ['id'];

    /** Até quando a resposta precisa sair; nulo antes da confirmação. */
    public function dueAt(): ?CarbonInterface
    {
        return $this->confirmed_at?->copy()->addDays(self::ANSWER_DAYS);
    }

    /** @return BelongsTo<User, $this> */
    public function answeredBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'answered_by_id');
    }

    /**
     * Pelo `model:prune` diário: o pedido não confirmado em 24 horas expira
     * (RF-386); o respondido sai 12 meses depois da resposta (D102).
     *
     * @return Builder<static>
     */
    public function prunable(): Builder
    {
        return static::query()
            ->where(fn (Builder $expired) => $expired
                ->where('status', DataRequestStatus::AwaitingConfirmation)
                ->where('created_at', '<', now()->subHours(self::CONFIRMATION_HOURS)))
            ->orWhere(fn (Builder $old) => $old
                ->where('status', DataRequestStatus::Answered)
                ->where('answered_at', '<', now()->subMonths(self::RETENTION_MONTHS)));
    }

    /** @return array<string, string> */
    protected function casts(): array
    {
        return [
            'type' => DataRequestType::class,
            'status' => DataRequestStatus::class,
            'confirmed_at' => 'datetime',
            'answered_at' => 'datetime',
        ];
    }
}
