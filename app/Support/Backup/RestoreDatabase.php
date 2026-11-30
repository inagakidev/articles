<?php

namespace App\Support\Backup;

use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use RuntimeException;
use Symfony\Component\Process\Process;
use ZipArchive;

/**
 * Restaura o banco a partir de um backup do disco de backups (D55, D107):
 * baixa o zip, abre com a senha dos backups e importa o SQL pelo cliente do
 * MariaDB. A senha do banco vai num arquivo temporário, nunca na linha de
 * comando, onde outros processos do servidor a veriam.
 */
class RestoreDatabase
{
    /** O backup mais recente, ou null se não houver nenhum. */
    public function latest(): ?string
    {
        $disk = Storage::disk(config('filesystems.backups'));

        return collect($disk->allFiles(config('backup.backup.name')))
            ->filter(fn (string $path) => str_ends_with($path, '.zip'))
            ->sortBy(fn (string $path) => $disk->lastModified($path))
            ->last();
    }

    public function handle(string $backup, string $database): void
    {
        $workdir = storage_path('app/backup-restore/'.Str::random(12));
        File::ensureDirectoryExists($workdir);

        try {
            $zipFile = "{$workdir}/backup.zip";
            File::put($zipFile, (string) Storage::disk(config('filesystems.backups'))->get($backup));

            $this->import($this->extractDump($zipFile, $workdir), $database, $workdir);
        } finally {
            File::deleteDirectory($workdir);
        }
    }

    private function extractDump(string $zipFile, string $workdir): string
    {
        $zip = new ZipArchive;

        if ($zip->open($zipFile) !== true) {
            throw new RuntimeException('O arquivo do backup não abriu.');
        }

        $password = config('backup.backup.password');

        if (is_string($password) && $password !== '') {
            $zip->setPassword($password);
        }

        for ($index = 0; $index < $zip->numFiles; $index++) {
            $name = (string) $zip->getNameIndex($index);

            if (str_ends_with($name, '.sql')) {
                $contents = $zip->getFromIndex($index);
                $zip->close();

                if ($contents === false) {
                    throw new RuntimeException('O SQL do backup não abriu: confira BACKUP_ARCHIVE_PASSWORD.');
                }

                File::put("{$workdir}/database.sql", $contents);

                return "{$workdir}/database.sql";
            }
        }

        $zip->close();

        throw new RuntimeException('O backup não tem o SQL do banco.');
    }

    private function import(string $sqlFile, string $database, string $workdir): void
    {
        $connection = config('database.connections.'.config('database.default'));
        $credentials = "{$workdir}/credentials.cnf";

        File::put($credentials, implode("\n", [
            '[client]',
            'user = "'.$connection['username'].'"',
            'password = "'.$connection['password'].'"',
            'host = "'.$connection['host'].'"',
            'port = "'.$connection['port'].'"',
        ]));
        chmod($credentials, 0600);

        $input = fopen($sqlFile, 'r');

        if ($input === false) {
            throw new RuntimeException('O SQL extraído do backup não abriu.');
        }

        $process = new Process(['mariadb', "--defaults-extra-file={$credentials}", $database]);
        $process->setInput($input);
        $process->setTimeout(3600);
        $process->run();

        if (! $process->isSuccessful()) {
            throw new RuntimeException('A importação falhou: '.trim($process->getErrorOutput()));
        }
    }
}
