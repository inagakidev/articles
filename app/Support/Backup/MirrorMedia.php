<?php

namespace App\Support\Backup;

use Illuminate\Contracts\Filesystem\Filesystem;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Storage;

/**
 * Cópia das imagens no disco de backups (D55, D107). O backup do banco não
 * leva as imagens, que ficam no R2; sem esta cópia, um banco restaurado
 * apontaria para imagens que talvez não existam mais.
 *
 * Copia o que é novo ou mudou. O que sumiu da origem continua na cópia por
 * 35 dias, o tempo da cópia mais antiga do banco (7 diárias e 4 semanais),
 * e só então sai. A data em que cada imagem sumiu fica num arquivo da
 * própria cópia.
 */
class MirrorMedia
{
    public const FOLDER = 'imagens';

    public const KEEP_REMOVED_DAYS = 35;

    private const MANIFEST = self::FOLDER.'/.removidas.json';

    /** @return array{copied: int, removed: int} */
    public function handle(): array
    {
        $source = Storage::disk(config('filesystems.media'));
        $target = Storage::disk(config('filesystems.backups'));

        $sourceFiles = array_flip($source->allFiles());
        $removedSince = $this->manifest($target);
        $copied = 0;
        $removed = 0;

        foreach (array_keys($sourceFiles) as $path) {
            $copy = self::FOLDER.'/'.$path;

            if (! $target->exists($copy) || $target->size($copy) !== $source->size($path)) {
                $target->writeStream($copy, $source->readStream($path));
                $copied++;
            }

            unset($removedSince[$path]);
        }

        foreach ($target->allFiles(self::FOLDER) as $copy) {
            $path = substr($copy, strlen(self::FOLDER) + 1);

            if ($copy === self::MANIFEST || isset($sourceFiles[$path])) {
                continue;
            }

            $since = $removedSince[$path] ??= now()->toIso8601String();

            if (Carbon::parse($since)->addDays(self::KEEP_REMOVED_DAYS)->isPast()) {
                $target->delete($copy);
                unset($removedSince[$path]);
                $removed++;
            }
        }

        $target->put(self::MANIFEST, (string) json_encode($removedSince, JSON_PRETTY_PRINT));

        return ['copied' => $copied, 'removed' => $removed];
    }

    /** @return array<string, string> */
    private function manifest(Filesystem $target): array
    {
        $decoded = json_decode((string) $target->get(self::MANIFEST), true);

        return is_array($decoded) ? $decoded : [];
    }
}
