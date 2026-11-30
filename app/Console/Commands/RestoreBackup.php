<?php

namespace App\Console\Commands;

use App\Domain\Accounts\Actions\DeleteAccountsPastGrace;
use App\Domain\Accounts\Actions\ExpireEmailChanges;
use App\Domain\Moderation\Actions\EndExpiredSuspensions;
use App\Support\Backup\RestoreDatabase;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;
use Throwable;

/**
 * Restaura o banco de um backup (D107) e, em seguida, roda as rotinas de
 * retenção: o que venceu desde a cópia sai de novo (RF-375). As rotinas são
 * as mesmas do agendador (routes/console.php); ao mudar uma, mude a outra.
 */
#[Signature('backup:restore
    {--file= : Caminho do backup no disco de backups; sem ele, o mais recente}
    {--database= : Banco que recebe a restauração; sem ele, o banco da aplicação}
    {--force : Restaura sem perguntar}')]
#[Description('Restaura o banco de um backup e roda as rotinas de retenção')]
class RestoreBackup extends Command
{
    public function handle(RestoreDatabase $restore): int
    {
        $backup = $this->option('file') ?: $restore->latest();
        $database = $this->option('database') ?: (string) config('database.connections.'.config('database.default').'.database');

        if (! is_string($backup)) {
            $this->error('Nenhum backup encontrado.');

            return self::FAILURE;
        }

        if (! $this->option('force') && ! $this->confirm("Substituir o banco \"{$database}\" pelo backup {$backup}?")) {
            return self::FAILURE;
        }

        try {
            $restore->handle($backup, $database);
        } catch (Throwable $exception) {
            $this->error($exception->getMessage());

            return self::FAILURE;
        }

        $this->info("Banco \"{$database}\" restaurado de {$backup}.");

        if ($database === config('database.connections.'.config('database.default').'.database')) {
            $this->runRetention();
        }

        return self::SUCCESS;
    }

    private function runRetention(): void
    {
        $this->call('auth:clear-resets');
        $this->call('queue:prune-failed', ['--hours' => 7 * 24]);
        $this->call('model:prune');
        app(EndExpiredSuspensions::class)->handle();
        app(DeleteAccountsPastGrace::class)->handle();
        app(ExpireEmailChanges::class)->handle();

        $this->info('Rotinas de retenção executadas.');
    }
}
