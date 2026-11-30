<?php

namespace App\Console\Commands;

use App\Support\Backup\MirrorMedia;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;

/** Copia as imagens para o disco de backups (D55, D107). Roda todo dia. */
#[Signature('media:backup')]
#[Description('Copia as imagens novas para os backups e tira as removidas há mais de 35 dias')]
class BackupMedia extends Command
{
    public function handle(MirrorMedia $mirror): int
    {
        ['copied' => $copied, 'removed' => $removed] = $mirror->handle();

        $this->info("Imagens copiadas: {$copied}. Removidas da cópia: {$removed}.");

        return self::SUCCESS;
    }
}
