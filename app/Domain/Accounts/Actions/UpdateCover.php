<?php

namespace App\Domain\Accounts\Actions;

use App\Models\User;
use App\Support\Images\ImageProcessor;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Throwable;

/**
 * Troca a capa do perfil (RF-391): recortada em 3:1 e regravada sem
 * metadados (D52), no disco de mídia (D53). Como na foto, a capa antiga
 * só é apagada depois que a nova está salva.
 */
class UpdateCover
{
    public function __construct(private ImageProcessor $images) {}

    public function handle(User $user, UploadedFile $file): void
    {
        $disk = Storage::disk(config('filesystems.media'));
        $path = 'covers/'.Str::uuid().'.webp';
        $previous = $user->cover_path;

        $disk->put($path, $this->images->cover($file));

        try {
            $user->forceFill(['cover_path' => $path])->save();
        } catch (Throwable $exception) {
            $disk->delete($path);

            throw $exception;
        }

        if ($previous !== null) {
            $disk->delete($previous);
        }
    }
}
