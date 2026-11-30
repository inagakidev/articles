<?php

use Illuminate\Foundation\Testing\DatabaseMigrations;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/*
|--------------------------------------------------------------------------
| Test Case
|--------------------------------------------------------------------------
|
| The closure you provide to your test functions is always bound to a specific PHPUnit test
| case class. By default, that class is "PHPUnit\Framework\TestCase". Of course, you may
| need to change it using the "pest()" function to bind different classes or traits.
|
*/

pest()->extend(TestCase::class)
    ->use(RefreshDatabase::class)
    ->in('Feature', 'Browser');

// O FULLTEXT do InnoDB só enxerga o que foi confirmado, então a busca por
// texto não roda dentro da transação do RefreshDatabase: cada teste migra o
// banco do zero (D85). O backup é igual: o dump sai por outra conexão (D107).
// Essas suítes rodam por último.
pest()->extend(TestCase::class)
    ->use(DatabaseMigrations::class)
    ->in('Search', 'Backup');

/*
|--------------------------------------------------------------------------
| Expectations
|--------------------------------------------------------------------------
|
| When you're writing tests, you often need to check that values meet certain conditions. The
| "expect()" function gives you access to a set of "expectations" methods that you can use
| to assert different things. Of course, you may extend the Expectation API at any time.
|
*/

expect()->extend('toBeOne', function () {
    return $this->toBe(1);
});

/*
|--------------------------------------------------------------------------
| Functions
|--------------------------------------------------------------------------
|
| While Pest is very powerful out-of-the-box, you may have some testing code specific to your
| project that you don't want to repeat in every file. Here you can also expose helpers as
| global functions to help you to reduce the number of lines of code in your test files.
|
*/

/*
 * Testes de navegador: as asserções do Pest esperam o que pedem (são
 * repetidas até o tempo limite), mas a análise do axe roda uma vez só.
 * Antes dela, `->assertScript(ANIMATIONS_DONE)` espera a página ficar parada:
 * as fontes carregadas e duas checagens seguidas, a 100 ms uma da outra, sem
 * animação ou transição em curso. Ficam de fora as que repetem sem fim
 * (mascote flutuando, faixas rolantes) e as presas à rolagem (entradas das
 * seções, progresso da leitura). As duas checagens cobrem também o React
 * assumindo a página vinda do servidor, quando as entradas recomeçam.
 */
const ANIMATIONS_DONE = <<<'JS'
    (async () => {
        const busy = () => document.getAnimations().some((animation) =>
            animation.playState === 'running'
            && animation.timeline === document.timeline
            && animation.effect?.getComputedTiming().iterations !== Infinity);
        const deadline = performance.now() + 4500;

        await document.fonts.ready;

        for (let quiet = 0; quiet < 2;) {
            if (performance.now() > deadline) {
                return false;
            }

            await new Promise((resolve) => setTimeout(resolve, 100));
            quiet = busy() ? 0 : quiet + 1;
        }

        return true;
    })()
    JS;

/*
|--------------------------------------------------------------------------
| Servidor do Playwright
|--------------------------------------------------------------------------
|
| O plugin de navegador inicia o Playwright por "sh -c" e, ao terminar,
| encerra só o shell. No Debian e no Ubuntu (dash), o Node fica órfão e
| segura a saída do terminal e do CI. Ao fim dos testes, encerramos os
| servidores iniciados a partir desta pasta do projeto, com SIGKILL: a essa
| altura o servidor ainda espera a conexão fechar e ignora o SIGTERM.
|
*/

register_shutdown_function(function (): void {
    if (PHP_OS_FAMILY !== 'Linux' || ! function_exists('posix_kill')) {
        return;
    }

    $project = realpath(__DIR__.'/..');

    foreach (glob('/proc/[0-9]*') ?: [] as $process) {
        // argv exato: node node_modules/.bin/playwright run-server ...
        $argv = explode("\0", (string) @file_get_contents($process.'/cmdline'));
        $isPlaywrightServer = basename($argv[0]) === 'node'
            && str_ends_with($argv[1] ?? '', 'node_modules/.bin/playwright')
            && ($argv[2] ?? '') === 'run-server';

        if ($isPlaywrightServer && @readlink($process.'/cwd') === $project) {
            posix_kill((int) basename($process), SIGKILL);
        }
    }
});

/*
 * A escolha de idioma do navegador fica guardada entre os testes. Quem
 * procura textos ou botões pelo nome em português começa voltando para ele.
 */
function inPortuguese(mixed $page): mixed
{
    // Pela rota do idioma, que funciona em qualquer tela e largura (o botão
    // do cabeçalho não existe no login nem no painel, e some no celular)
    if ($page->script('document.documentElement.lang') === 'en') {
        $page->script(<<<'JS'
            async () => {
                const token = decodeURIComponent(document.cookie.match(/XSRF-TOKEN=([^;]+)/)[1]);
                await fetch('/locale', {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json', 'X-XSRF-TOKEN': token },
                    body: JSON.stringify({ locale: 'pt_BR' }),
                });
                location.reload();
            }
            JS);
    }

    return $page->assertScript('document.documentElement.lang', 'pt-BR')
        ->assertScript("document.documentElement.classList.contains('vt-locale')", false);
}
