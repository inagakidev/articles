<?php

use App\Domain\Accounts\Actions\DeleteAccountsPastGrace;
use App\Domain\Accounts\Actions\ExpireEmailChanges;
use App\Domain\Moderation\Actions\EndExpiredSuspensions;
use Illuminate\Support\Facades\Schedule;

// Links de recuperação de senha vencidos.
Schedule::command('auth:clear-resets')->daily();

// Jobs com falha guardam o conteúdo, inclusive o e-mail da pessoa
// (REQUIREMENTS.md §2.23: 7 dias).
Schedule::command('queue:prune-failed', ['--hours' => 7 * 24])->daily();

// Registros com prazo de retenção (REQUIREMENTS.md §2.23), definidos no
// método prunable() de cada modelo.
Schedule::command('model:prune')->daily();

// Fim automático da suspensão e retomada dos prazos pausados (RF-217).
Schedule::call(fn () => app(EndExpiredSuspensions::class)->handle())->everyMinute();

// Contas cuja carência da exclusão acabou saem de vez (RF-045)
Schedule::call(fn () => app(DeleteAccountsPastGrace::class)->handle())->hourly();

// Troca de e-mail não confirmada em 24 horas é cancelada (§2.23)
Schedule::call(fn () => app(ExpireEmailChanges::class)->handle())->hourly();
