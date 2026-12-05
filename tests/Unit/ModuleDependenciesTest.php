<?php

/*
 * Dependências entre os módulos de app/Domain (ARCHITECTURE.md §3.1): num
 * sentido só, sem ciclos. Lê os `use` de cada arquivo; um ciclo aparece
 * como o caminho que volta ao começo.
 */

/** @return array<string, list<string>> módulo => módulos que ele usa */
function domainDependencies(): array
{
    $root = dirname(__DIR__, 2).'/app/Domain';
    $graph = [];

    foreach (glob($root.'/*', GLOB_ONLYDIR) as $dir) {
        $module = basename($dir);
        $uses = [];

        $files = new RecursiveIteratorIterator(new RecursiveDirectoryIterator($dir, FilesystemIterator::SKIP_DOTS));

        foreach ($files as $file) {
            preg_match_all('/^use App\\\\Domain\\\\(\w+)\\\\/m', (string) file_get_contents($file->getPathname()), $matches);
            $uses = [...$uses, ...$matches[1]];
        }

        $graph[$module] = array_values(array_diff(array_unique($uses), [$module]));
    }

    return $graph;
}

/** @param  array<string, list<string>>  $graph */
function findCycle(array $graph): ?array
{
    $state = [];

    $visit = function (string $module, array $path) use (&$visit, &$state, $graph): ?array {
        if (($state[$module] ?? null) === 'visiting') {
            return [...array_slice($path, (int) array_search($module, $path, true)), $module];
        }

        if (($state[$module] ?? null) === 'done') {
            return null;
        }

        $state[$module] = 'visiting';

        foreach ($graph[$module] ?? [] as $dependency) {
            if ($cycle = $visit($dependency, [...$path, $module])) {
                return $cycle;
            }
        }

        $state[$module] = 'done';

        return null;
    };

    foreach (array_keys($graph) as $module) {
        if ($cycle = $visit($module, [])) {
            return $cycle;
        }
    }

    return null;
}

test('os módulos do domínio não dependem uns dos outros em círculo', function () {
    $cycle = findCycle(domainDependencies());

    expect($cycle)->toBeNull('Ciclo entre módulos: '.implode(' → ', $cycle ?? []));
});

test('Shared não usa nenhum outro módulo: só guarda valores comuns', function () {
    expect(domainDependencies()['Shared'] ?? [])->toBe([]);
});

test('a busca de ciclos acha um ciclo quando ele existe', function () {
    expect(findCycle(['A' => ['B'], 'B' => ['C'], 'C' => ['A']]))->toBe(['A', 'B', 'C', 'A'])
        ->and(findCycle(['A' => ['B'], 'B' => [], 'C' => ['A']]))->toBeNull();
});
