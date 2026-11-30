<?php

use App\Support\Backup\MirrorMedia;
use Illuminate\Support\Facades\Storage;

/*
 * Cópia das imagens no disco de backups (D55, D107): o que é novo entra; o
 * que sumiu da origem fica 35 dias e então sai.
 */

beforeEach(function () {
    Storage::fake('media');
    Storage::fake('backups');
    config(['filesystems.media' => 'media', 'filesystems.backups' => 'backups']);
});

test('copia as imagens novas e não copia de novo as que já estão lá', function () {
    Storage::disk('media')->put('articles/1/capa.webp', 'imagem');
    Storage::disk('media')->put('avatars/2.webp', 'foto');

    expect(app(MirrorMedia::class)->handle())->toBe(['copied' => 2, 'removed' => 0])
        ->and(Storage::disk('backups')->get('imagens/articles/1/capa.webp'))->toBe('imagem');

    expect(app(MirrorMedia::class)->handle())->toBe(['copied' => 0, 'removed' => 0]);

    Storage::disk('media')->put('avatars/2.webp', 'foto nova');
    expect(app(MirrorMedia::class)->handle()['copied'])->toBe(1)
        ->and(Storage::disk('backups')->get('imagens/avatars/2.webp'))->toBe('foto nova');
});

test('a imagem apagada fica na cópia por 35 dias e então sai', function () {
    Storage::disk('media')->put('articles/1/capa.webp', 'imagem');
    app(MirrorMedia::class)->handle();
    Storage::disk('media')->delete('articles/1/capa.webp');

    app(MirrorMedia::class)->handle();
    $this->travel(34)->days();
    app(MirrorMedia::class)->handle();
    expect(Storage::disk('backups')->exists('imagens/articles/1/capa.webp'))->toBeTrue();

    $this->travel(2)->days();
    expect(app(MirrorMedia::class)->handle()['removed'])->toBe(1)
        ->and(Storage::disk('backups')->exists('imagens/articles/1/capa.webp'))->toBeFalse();
});

test('a imagem que volta à origem deixa de contar como apagada', function () {
    Storage::disk('media')->put('avatars/2.webp', 'foto');
    app(MirrorMedia::class)->handle();
    Storage::disk('media')->delete('avatars/2.webp');
    app(MirrorMedia::class)->handle();

    Storage::disk('media')->put('avatars/2.webp', 'foto');
    app(MirrorMedia::class)->handle();
    $this->travel(40)->days();
    app(MirrorMedia::class)->handle();

    expect(Storage::disk('backups')->exists('imagens/avatars/2.webp'))->toBeTrue();
});

test('o comando roda a cópia', function () {
    Storage::disk('media')->put('avatars/2.webp', 'foto');

    $this->artisan('media:backup')->expectsOutputToContain('Imagens copiadas: 1')->assertSuccessful();
});
