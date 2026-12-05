<?php

namespace App\Domain\Accounts\Actions;

use App\Models\User;
use Illuminate\Support\Facades\Storage;

/** Tira a capa do perfil; volta a capa padrão, na cor da pessoa (RF-391). */
class RemoveCover
{
    public function handle(User $user): void
    {
        $previous = $user->cover_path;

        if ($previous === null) {
            return;
        }

        $user->forceFill(['cover_path' => null])->save();
        Storage::disk(config('filesystems.media'))->delete($previous);
    }
}
