<?php

namespace App\Domain\Moderation\Actions;

use App\Domain\Audit\Actions\RecordAudit;
use App\Domain\Audit\Enums\AuditAction;
use App\Domain\Interactions\Actions\RemoveUserInteractions;
use App\Domain\Moderation\Enums\PenaltyType;
use App\Domain\Moderation\Exceptions\PenaltyRefused;
use App\Domain\Moderation\Rules\PenaltyLabel;
use App\Domain\Moderation\Rules\PenaltyRules;
use App\Models\Article;
use App\Models\Penalty;
use App\Models\User;
use App\Notifications\Moderation\AccountBanned;
use Illuminate\Support\Facades\DB;

class BanUser
{
    public function __construct(
        private readonly RecordAudit $audit,
        private readonly RemoveUserInteractions $interactions,
    ) {}

    public function handle(User $user, User $admin, string $policyItem, string $reason): Penalty
    {
        if ($user->is_admin || $user->id === $admin->id) {
            throw PenaltyRefused::notPenalizable();
        }

        if ($user->isBanned()) {
            throw PenaltyRefused::active();
        }

        return DB::transaction(function () use ($user, $admin, $policyItem, $reason) {
            $start = now();

            $penalty = Penalty::query()->create([
                'user_id' => $user->id,
                'decided_by_id' => $admin->id,
                'type' => PenaltyType::Ban,
                'policy_item' => $policyItem,
                'reason' => $reason,
                'starts_at' => $start,
                'appeal_deadline_at' => $start->copy()->addDays(PenaltyRules::APPEAL_DAYS),
            ]);

            $user->forceFill([
                'banned_at' => $start,
                'suspended_until' => null,
            ])->save();

            Article::query()->where('user_id', $user->id)->withTrashed()->get()
                ->each(fn (Article $article) => $article->forceDelete());
            $this->interactions->handle($user);

            $this->audit->handle($admin, AuditAction::UserBanned, PenaltyLabel::user($user), $user, $policyItem, $reason);
            $user->notify((new AccountBanned($penalty))->afterCommit());

            return $penalty;
        });
    }
}
