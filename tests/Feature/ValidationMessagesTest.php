<?php

use Illuminate\Support\Facades\File;

/*
 * Mensagens de validação claras (D103): todo campo validado tem um nome
 * legível nos dois idiomas, para a mensagem não sair como "O campo
 * cover_alt é obrigatório".
 */

/** Os nomes de campo nas regras dos formulários. */
function validatedFields(): array
{
    $fields = [];

    foreach (['Http/Requests', 'Actions', 'Concerns'] as $folder) {
        foreach (File::allFiles(app_path($folder)) as $file) {
            preg_match_all("/^\s+'([a-z_.*]+)' => (?:\[|\\\$this|'required|Rule)/m", $file->getContents(), $matches);
            $fields = [...$fields, ...$matches[1]];
        }
    }

    return array_values(array_unique($fields));
}

test('todo campo validado tem nome legível', function (string $locale) {
    $attributes = trans('validation.attributes', [], $locale);

    $missing = array_values(array_filter(validatedFields(), fn (string $field) => ! array_key_exists($field, $attributes)));

    expect($missing)->toBe([], "sem nome em {$locale}: ".implode(', ', $missing));
})->with(['pt_BR', 'en']);
