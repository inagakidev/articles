<?php

namespace App\Models;

use App\Domain\Shared\Enums\PastelColor;
use App\Notifications\ResetPassword;
use App\Notifications\VerifyEmail;
use Carbon\CarbonInterface;
use Database\Factories\UserFactory;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Contracts\Translation\HasLocalePreference;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Attributes\Scope;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Prunable;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\MorphMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Laravel\Fortify\TwoFactorAuthenticatable;

/**
 * @property int $id
 * @property string $name
 * @property string $username
 * @property string $email
 * @property string $locale
 * @property bool $is_admin
 * @property string|null $bio
 * @property string|null $avatar_path
 * @property-read string|null $avatar
 * @property PastelColor|null $avatar_color
 * @property string|null $cover_path
 * @property-read string|null $cover
 * @property Carbon|null $profile_onboarded_at
 * @property string|null $pending_email
 * @property Carbon|null $email_suppressed_at
 * @property Carbon|null $username_change_required_at
 * @property string|null $username_change_policy_item
 * @property Carbon|null $banned_at
 * @property Carbon|null $suspended_until
 * @property Carbon|null $deletion_requested_at
 * @property Carbon|null $pending_email_expires_at
 * @property Carbon|null $email_verified_at
 * @property string $password
 * @property string|null $two_factor_secret
 * @property string|null $two_factor_recovery_codes
 * @property Carbon|null $two_factor_confirmed_at
 * @property string|null $remember_token
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable(['name', 'username', 'bio', 'avatar_color', 'email', 'password', 'locale'])]
#[Hidden(['password', 'two_factor_secret', 'two_factor_recovery_codes', 'remember_token', 'avatar_path', 'cover_path', 'pending_email', 'pending_email_expires_at'])]
class User extends Authenticatable implements HasLocalePreference, MustVerifyEmail
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable, Prunable, TwoFactorAuthenticatable;

    /** @var array<string, mixed> */
    protected $attributes = [
        'is_admin' => false,
        // O mesmo padrão do banco, para a conta recém-criada já ter idioma
        'locale' => 'pt_BR',
    ];

    /** @var list<string> */
    protected $appends = ['avatar', 'cover'];

    /** Horas para confirmar um e-mail novo; depois disso, a troca cai (RF-030). */
    public const EMAIL_CHANGE_HOURS = 24;

    /** Prazo para confirmar o e-mail; no dia seguinte a conta é excluída (RF-023). */
    public const VERIFICATION_DAYS = 7;

    /** Carência da exclusão voluntária: dá para cancelar até lá (RF-037). */
    public const DELETION_GRACE_DAYS = 20;

    public function isSuspended(): bool
    {
        return $this->suspended_until !== null && $this->suspended_until->isFuture();
    }

    public function isBanned(): bool
    {
        return $this->banned_at !== null;
    }

    /** Pediu a exclusão e está nos 20 dias de carência (RF-037). */
    public function isPendingDeletion(): bool
    {
        return $this->deletion_requested_at !== null;
    }

    /** Quando a conta sai de vez, contando do pedido (RF-045). */
    public function deletionDueAt(): ?CarbonInterface
    {
        return $this->deletion_requested_at?->copy()->addDays(self::DELETION_GRACE_DAYS);
    }

    /** Com penalidade ativa agora: suspensa ou banida (D92). */
    public function isPenalized(): bool
    {
        return $this->isBanned() || $this->isSuspended();
    }

    /**
     * Contas sem penalidade ativa, para o perfil e as denúncias.
     *
     * @param  Builder<static>  $query
     */
    #[Scope]
    protected function notPenalized(Builder $query): void
    {
        $query->whereNull('banned_at')->where(fn (Builder $active) => $active
            ->whereNull('suspended_until')
            ->orWhere('suspended_until', '<=', now()));
    }

    /**
     * A regra única de quem fica fora de vista (RF-207 a RF-211, RF-225):
     * tira da consulta o que for de conta suspensa ou banida. Conteúdo sem
     * conta (excluída, RF-051) continua, por isso `NOT EXISTS` e não
     * `whereHas`.
     *
     * @template TModel of \Illuminate\Database\Eloquent\Model
     *
     * @param  Builder<TModel>  $query
     * @param  string  $column  Coluna com o id da autora (`articles.user_id`)
     * @return Builder<TModel>
     */
    public static function excludePenalized(Builder $query, string $column): Builder
    {
        return $query->whereNotExists(fn ($users) => $users
            ->select(DB::raw(1))
            ->from('users')
            ->whereColumn('users.id', $column)
            ->where(fn ($penalized) => $penalized
                ->whereNotNull('users.banned_at')
                ->orWhere('users.suspended_until', '>', now())));
    }

    /**
     * A regra de quem fica fora de vista no perfil e nos comentários: além da
     * penalidade, a carência da exclusão (RF-039). Os artigos seguem só a
     * penalidade (`excludePenalized`): na carência eles continuam no ar.
     *
     * @template TModel of \Illuminate\Database\Eloquent\Model
     *
     * @param  Builder<TModel>  $query
     * @return Builder<TModel>
     */
    public static function excludeUnavailable(Builder $query, string $column): Builder
    {
        return self::excludePendingDeletion(self::excludePenalized($query, $column), $column);
    }

    /**
     * Tira da consulta o que for de conta em carência da exclusão: as curtidas
     * dela saem das contagens e voltam se a exclusão for cancelada (RF-041).
     * Na suspensão as curtidas contam (RF-212), então aqui é só a carência.
     *
     * @template TModel of \Illuminate\Database\Eloquent\Model
     *
     * @param  Builder<TModel>  $query
     * @return Builder<TModel>
     */
    public static function excludePendingDeletion(Builder $query, string $column): Builder
    {
        return $query->whereNotExists(fn ($users) => $users
            ->select(DB::raw(1))
            ->from('users')
            ->whereColumn('users.id', $column)
            ->whereNotNull('users.deletion_requested_at'));
    }

    /**
     * Contas visíveis: sem penalidade ativa e fora da carência da exclusão,
     * para o perfil e as denúncias de perfil (RF-039, RF-207).
     *
     * @param  Builder<static>  $query
     */
    #[Scope]
    protected function available(Builder $query): void
    {
        $query->notPenalized()->whereNull('deletion_requested_at');
    }

    public function canContestPenalty(): bool
    {
        return $this->isSuspended() || $this->isBanned();
    }

    /** @return HasMany<Penalty, $this> */
    public function penalties(): HasMany
    {
        return $this->hasMany(Penalty::class);
    }

    /** Idioma dos e-mails enviados sem uma requisição por perto (D62). */
    public function preferredLocale(): string
    {
        return $this->locale;
    }

    /**
     * O painel só abre com o 2FA confirmado (RF-017). Com a confirmação
     * ligada no Fortify, ter o segredo não basta: é preciso ter confirmado.
     */
    public function hasConfirmedTwoFactor(): bool
    {
        return $this->two_factor_secret !== null && $this->two_factor_confirmed_at !== null;
    }

    /**
     * Endereço da foto de perfil, servido pela rota de mídia (D53); null sem foto.
     *
     * @return Attribute<string|null, never>
     */
    protected function avatar(): Attribute
    {
        return Attribute::get(fn (): ?string => $this->avatar_path === null
            ? null
            : route('media.show', ['path' => $this->avatar_path], absolute: false));
    }

    /**
     * Endereço da capa do perfil, pela rota de mídia; null sem capa, e o
     * perfil usa a cor da pessoa (RF-391).
     *
     * @return Attribute<string|null, never>
     */
    protected function cover(): Attribute
    {
        return Attribute::get(fn (): ?string => $this->cover_path === null
            ? null
            : route('media.show', ['path' => $this->cover_path], absolute: false));
    }

    /** Ainda não viu a etapa "Deixe o perfil com a sua cara" (RF-392). */
    public function needsProfileOnboarding(): bool
    {
        return $this->profile_onboarded_at === null;
    }

    /** Troca de e-mail esperando o link, ainda dentro do prazo (RF-030). */
    public function hasPendingEmail(): bool
    {
        return $this->pending_email !== null
            && $this->pending_email_expires_at?->isFuture() === true;
    }

    /** @return HasMany<PolicyAcceptance, $this> */
    public function policyAcceptances(): HasMany
    {
        return $this->hasMany(PolicyAcceptance::class);
    }

    /**
     * Contas que não confirmaram o e-mail no prazo, apagadas pelo `model:prune`
     * diário. Username e e-mail ficam livres na hora (RF-023, RF-029). Uma a
     * uma, com os eventos de saída da conta: as denúncias contra ela são
     * encerradas e a auditoria a anonimiza (D101).
     *
     * @return Builder<static>
     */
    public function prunable(): Builder
    {
        return static::query()
            ->where(function (Builder $query) {
                $query
                    ->where(fn (Builder $unverified) => $unverified
                        ->whereNull('email_verified_at')
                        ->where('created_at', '<', now()->subDays(self::VERIFICATION_DAYS)))
                    // Banida, sem chance de contestação: prazo vencido sem pedido,
                    // ou pedido rejeitado (RF-226)
                    ->orWhere(fn (Builder $ban) => $ban
                        ->whereNotNull('banned_at')
                        ->whereHas('penalties', fn (Builder $penalty) => $penalty
                            ->where('type', 'ban')
                            ->whereNull('ended_at')
                            ->where(fn (Builder $closed) => $closed
                                ->where(fn (Builder $expired) => $expired
                                    ->where('appeal_deadline_at', '<=', now())
                                    ->doesntHave('appeal'))
                                ->orWhereHas('appeal', fn (Builder $appeal) => $appeal->where('status', 'rejected')))));
            });
    }

    /**
     * As notificações do site, pelo modelo com a retenção de 90 dias (D90).
     *
     * @return MorphMany<Notification, $this>
     */
    public function notifications(): MorphMany
    {
        return $this->morphMany(Notification::class, 'notifiable')->latest('updated_at');
    }

    /**
     * Endereço que voltou ou reclamou não recebe mais e-mails (p6-17): sem
     * endereço, o Laravel não envia pelo canal de e-mail.
     */
    public function routeNotificationForMail(): ?string
    {
        return $this->email_suppressed_at === null ? $this->email : null;
    }

    /**
     * Os e-mails de conta vão pela fila, no idioma em que a pessoa está
     * usando o site quando os pede.
     */
    public function sendEmailVerificationNotification(): void
    {
        $this->notify((new VerifyEmail)->locale(app()->getLocale()));
    }

    public function sendPasswordResetNotification(#[\SensitiveParameter] $token): void
    {
        $this->notify((new ResetPassword($token))->locale(app()->getLocale()));
    }

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'profile_onboarded_at' => 'datetime',
            'password' => 'hashed',
            'two_factor_confirmed_at' => 'datetime',
            'is_admin' => 'boolean',
            'pending_email_expires_at' => 'datetime',
            'email_suppressed_at' => 'datetime',
            'username_change_required_at' => 'datetime',
            'banned_at' => 'datetime',
            'suspended_until' => 'datetime',
            'deletion_requested_at' => 'datetime',
            'avatar_color' => PastelColor::class,
        ];
    }
}
