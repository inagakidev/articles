<?php

use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

/*
 * Capa do perfil (RF-391, D118): recortada em 3:1 pelo centro, regravada em
 * WebP sem metadados (D52), no disco de mídia e servida pela rota da
 * aplicação (D53).
 */

beforeEach(function () {
    Storage::fake('media');
});

/** JPEG de teste com um bloco EXIF, para conferir que ele some. */
function coverWithExif(int $width = 1200, int $height = 900): UploadedFile
{
    $image = imagecreatetruecolor($width, $height);
    imagefill($image, 0, 0, imagecolorallocate($image, 189, 235, 217));
    ob_start();
    imagejpeg($image);
    $jpeg = (string) ob_get_clean();

    $payload = "Exif\0\0".'GPS-LATITUDE-SECRETA';
    $app1 = "\xFF\xE1".pack('n', strlen($payload) + 2).$payload;
    $path = tempnam(sys_get_temp_dir(), 'capa').'.jpg';
    file_put_contents($path, substr($jpeg, 0, 2).$app1.substr($jpeg, 2));

    return new UploadedFile($path, 'capa.jpg', 'image/jpeg', null, true);
}

test('troca a capa: 1500 × 500, em WebP e sem os metadados', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->post(route('cover.update'), ['cover' => coverWithExif()])
        ->assertSessionHasNoErrors()
        ->assertRedirect(route('profile.edit'));

    $path = $user->fresh()->cover_path;
    $stored = Storage::disk('media')->get($path);

    expect($path)->toMatch('#^covers/[0-9a-f-]{36}\.webp$#')
        ->and(substr($stored, 8, 4))->toBe('WEBP')
        ->and($stored)->not->toContain('GPS-LATITUDE-SECRETA')
        ->and(getimagesizefromstring($stored))->toMatchArray([0 => 1500, 1 => 500]);
});

test('a tela de perfil e o perfil público mostram a capa', function () {
    $user = User::factory()->create(['username' => 'lia']);
    $this->actingAs($user)->post(route('cover.update'), ['cover' => coverWithExif()]);
    $cover = $user->fresh()->cover;

    expect($cover)->toStartWith('/media/covers/');

    $this->get(route('profile.edit'))
        ->assertInertia(fn (Assert $page) => $page->where('profile.cover', $cover));
    $this->get('/@lia')
        ->assertInertia(fn (Assert $page) => $page->where('profile.cover', $cover));
});

test('trocar de novo apaga a capa anterior', function () {
    $user = User::factory()->create();
    $this->actingAs($user)->post(route('cover.update'), ['cover' => coverWithExif()]);
    $first = $user->fresh()->cover_path;

    $this->actingAs($user)->post(route('cover.update'), ['cover' => coverWithExif()]);

    Storage::disk('media')->assertMissing($first);
    Storage::disk('media')->assertExists($user->fresh()->cover_path);
});

test('recusa formato fora da lista, imagem pequena demais e arquivo grande', function (UploadedFile $file) {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->post(route('cover.update'), ['cover' => $file])
        ->assertSessionHasErrors('cover');

    expect($user->fresh()->cover_path)->toBeNull();
})->with([
    'gif' => fn () => UploadedFile::fake()->image('capa.gif', 1200, 400),
    'pdf' => fn () => UploadedFile::fake()->create('capa.pdf', 10, 'application/pdf'),
    'estreita' => fn () => UploadedFile::fake()->image('capa.png', 500, 400),
    'baixa' => fn () => UploadedFile::fake()->image('capa.png', 1200, 150),
    'grande demais' => fn () => UploadedFile::fake()->image('capa.jpg', 1200, 400)->size(10 * 1024 + 1),
    'acima de 50 megapixels' => fn () => UploadedFile::fake()->image('capa.png', 10_000, 5_001),
]);

test('remover volta à capa padrão e apaga o arquivo', function () {
    $user = User::factory()->create();
    $this->actingAs($user)->post(route('cover.update'), ['cover' => coverWithExif()]);
    $path = $user->fresh()->cover_path;

    $this->actingAs($user)->delete(route('cover.destroy'))->assertRedirect(route('profile.edit'));

    expect($user->fresh()->cover_path)->toBeNull()
        ->and($user->fresh()->cover)->toBeNull();
    Storage::disk('media')->assertMissing($path);
});

test('a capa é pública, com cache longo', function () {
    $user = User::factory()->create();
    $this->actingAs($user)->post(route('cover.update'), ['cover' => coverWithExif()]);
    auth()->logout();

    $this->get($user->fresh()->cover)
        ->assertOk()
        ->assertHeader('Cache-Control', 'immutable, max-age=31536000, public');
});

test('nome fora do formato na pasta de capas não sai pela rota de mídia', function () {
    Storage::disk('media')->put('covers/nao-e-uuid.webp', 'x');

    $this->get('/media/covers/nao-e-uuid.webp')->assertNotFound();
});

test('visitante não envia capa', function () {
    $this->post(route('cover.update'), ['cover' => coverWithExif()])->assertRedirect(route('login'));
    $this->delete(route('cover.destroy'))->assertRedirect(route('login'));
});
