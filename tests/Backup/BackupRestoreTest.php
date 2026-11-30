<?php

use App\Models\User;
use Illuminate\Support\Facades\Storage;
use Spatie\Backup\Config\Config;

/*
 * Backup e restauração de ponta a ponta (D55, D107): o dump de verdade do
 * MariaDB, num zip cifrado, restaurado pelo cliente do MariaDB. Depois da
 * restauração, as rotinas de retenção rodam de novo (RF-375).
 */

beforeEach(function () {
    Storage::fake('backups');
    config([
        'filesystems.backups' => 'backups',
        'backup.backup.destination.disks' => ['backups'],
        'backup.backup.password' => 'senha-dos-testes',
    ]);
    // O pacote lê a configuração uma vez; esquece a lida antes do teste
    app()->forgetScopedInstances();
    app()->forgetInstance(Config::class);
});

test('o banco volta como estava no backup, e o que venceu desde então sai', function () {
    $kept = User::factory()->create(['email' => 'lia@exemplo.dev']);
    // Conta nunca confirmada, com 8 dias: no banco restaurado, a limpeza a tira
    $expired = User::factory()->unverified()->create(['created_at' => now()->subDays(8)]);

    $this->artisan('backup:run', ['--only-db' => true, '--disable-notifications' => true])->assertSuccessful();
    $backup = collect(Storage::disk('backups')->allFiles())->sole();

    $kept->delete();
    $created = User::factory()->create(['email' => 'depois@exemplo.dev']);

    $this->artisan('backup:restore', ['--file' => $backup, '--force' => true])
        ->expectsOutputToContain('Rotinas de retenção executadas')
        ->assertSuccessful();

    expect(User::query()->where('email', 'lia@exemplo.dev')->exists())->toBeTrue()
        ->and(User::query()->whereKey($created->id)->exists())->toBeFalse()
        ->and(User::query()->whereKey($expired->id)->exists())->toBeFalse();
});

test('o arquivo do backup sai cifrado: sem a senha certa, a restauração para sem mexer no banco', function () {
    User::factory()->create(['email' => 'lia@exemplo.dev']);
    $this->artisan('backup:run', ['--only-db' => true, '--disable-notifications' => true])->assertSuccessful();
    $backup = collect(Storage::disk('backups')->allFiles())->sole();

    $zip = new ZipArchive;
    $zip->open(Storage::disk('backups')->path($backup));
    expect($zip->statIndex(0)['encryption_method'])->toBe(ZipArchive::EM_AES_256);
    $zip->close();

    config(['backup.backup.password' => 'outra-senha']);
    $after = User::factory()->create(['email' => 'depois@exemplo.dev']);

    $this->artisan('backup:restore', ['--file' => $backup, '--force' => true])
        ->expectsOutputToContain('BACKUP_ARCHIVE_PASSWORD')
        ->assertFailed();

    expect(User::query()->whereKey($after->id)->exists())->toBeTrue();
});

test('sem backup, a restauração avisa e não faz nada', function () {
    $this->artisan('backup:restore', ['--force' => true])
        ->expectsOutputToContain('Nenhum backup encontrado')
        ->assertFailed();
});
