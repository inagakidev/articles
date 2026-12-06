<?php

use App\Support\Editor\ArticleRenderer;
use App\Support\Editor\DocumentSanitizer;
use App\Support\Editor\EditorSchema;
use App\Support\Editor\RenderedArticle;
use App\Support\Editor\Tiptap\HighlightedCodeBlock;
use Illuminate\Support\Str;

/*
 * A leitura sai do mesmo lugar na prévia e na página pública (p4-06):
 * HTML, sumário, texto puro e contagens (RF-070, RF-095, RF-096).
 */

function render(array $content): RenderedArticle
{
    return (new ArticleRenderer)->render((new DocumentSanitizer)->sanitize(['type' => 'doc', 'content' => $content]));
}

test('títulos ganham âncora e entram no sumário, sem repetir id', function () {
    $result = render([
        ['type' => 'heading', 'attrs' => ['level' => 2], 'content' => [['type' => 'text', 'text' => 'O que dispatch() faz']]],
        ['type' => 'heading', 'attrs' => ['level' => 3], 'content' => [['type' => 'text', 'text' => 'Exemplo']]],
        ['type' => 'heading', 'attrs' => ['level' => 3], 'content' => [['type' => 'text', 'text' => 'Exemplo']]],
    ]);

    expect($result->toc)->toBe([
        ['id' => 'o-que-dispatch-faz', 'text' => 'O que dispatch() faz', 'level' => 2],
        ['id' => 'exemplo', 'text' => 'Exemplo', 'level' => 3],
        ['id' => 'exemplo-2', 'text' => 'Exemplo', 'level' => 3],
    ])->and($result->html)->toContain('<h2 id="o-que-dispatch-faz">');
});

test('código sai colorido e escapado, com a linguagem', function () {
    $result = render([['type' => 'codeBlock', 'attrs' => ['language' => 'php'], 'content' => [['type' => 'text', 'text' => '<?php echo "<script>"; // oi']]]]);

    expect($result->html)
        ->toContain('<pre class="code-block" data-language="php">')
        ->toContain('<span class="hl-keyword">')
        ->toContain('&lt;script&gt;')
        ->not->toContain('<script>');
});

test('em toda linguagem, código hostil sai escapado: só <span> da cor (D122)', function (string $language) {
    $hostile = implode("\n", [
        '<script>alert(1)</script>',
        '<img src=x onerror=alert(1)>',
        '"><svg onload=alert(1)>',
        "<?php echo '<b>'; ?>",
        '<!-- x --><style>*{}</style>',
        '{{ $a }} {!! $b !!} @php echo 1; @endphp',
        '`<iframe>` <a href="javascript:alert(1)">x</a>',
    ]);

    $html = render([['type' => 'codeBlock', 'attrs' => ['language' => $language], 'content' => [['type' => 'text', 'text' => $hostile]]]])->html;
    $code = Str::between($html, '<code>', '</code></pre>');

    // O que sai da biblioteca passa no filtro, então a cor não se perde
    expect(HighlightedCodeBlock::onlySpans($code))->toBeTrue()
        ->and($html)->toContain('data-language="'.$language.'"')
        ->and($html)->not->toContain('<script')
        ->and($html)->not->toContain('<img')
        ->and($html)->not->toContain('<svg')
        ->and($html)->not->toContain('<iframe')
        ->and($html)->not->toContain('<a href');
})->with(EditorSchema::CODE_LANGUAGES);

test('o filtro do bloco de código aceita só <span> com classe', function () {
    expect(HighlightedCodeBlock::onlySpans('<span class="hl-keyword">echo</span> &lt;b&gt;'))->toBeTrue()
        ->and(HighlightedCodeBlock::onlySpans('<span class="hl-a" onclick="x">a</span>'))->toBeFalse()
        ->and(HighlightedCodeBlock::onlySpans('<span style="color:red">a</span>'))->toBeFalse()
        ->and(HighlightedCodeBlock::onlySpans('<img src=x onerror=alert(1)>'))->toBeFalse();
});

test('linguagem fora da lista sai sem cor e escapada, mesmo sem passar pelo saneador', function () {
    $block = new HighlightedCodeBlock;
    $node = (object) ['attrs' => (object) ['language' => 'x" onclick="y'], 'content' => [(object) ['text' => '<b>oi</b>']]];

    expect($block->renderHTML($node)['content'])->toBe('<pre class="code-block"><code>&lt;b&gt;oi&lt;/b&gt;</code></pre>');
});

test('cores pelo nome, link seguro e espaços preservados', function () {
    $result = render([[
        'type' => 'paragraph',
        'content' => [
            ['type' => 'text', 'text' => 'eu achava que '],
            ['type' => 'text', 'text' => 'isso', 'marks' => [['type' => 'highlight', 'attrs' => ['color' => 'amarelo']]]],
            ['type' => 'text', 'text' => ' e '],
            ['type' => 'text', 'text' => 'site', 'marks' => [['type' => 'link', 'attrs' => ['href' => 'https://he4rt.com']]]],
        ],
    ]]);

    expect($result->html)
        ->toContain('eu achava que <mark class="article-highlight-amarelo">isso</mark> e ')
        ->toContain('<a rel="nofollow ugc noopener" href="https://he4rt.com">site</a>')
        ->not->toContain('target=');
});

test('conta palavras e caracteres do texto e arredonda a leitura para cima', function () {
    $words = implode(' ', array_fill(0, 201, 'palavra'));
    $result = render([
        ['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => $words]]],
    ]);

    expect($result->words)->toBe(201)
        ->and($result->characters)->toBe(mb_strlen($words))
        ->and($result->readingMinutes)->toBe(2)
        ->and(render([])->readingMinutes)->toBe(1);
});

test('o texto puro tem um bloco por linha', function () {
    $result = render([
        ['type' => 'heading', 'attrs' => ['level' => 2], 'content' => [['type' => 'text', 'text' => 'Título']]],
        ['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => 'Olá '], ['type' => 'text', 'text' => 'mundo', 'marks' => [['type' => 'bold']]]]],
    ]);

    expect($result->text)->toBe("Título\nOlá mundo");
});

test('para a prévia ao lado do editor, cada bloco sai marcado com a posição, e o resto do HTML não muda (D111)', function () {
    $document = (new DocumentSanitizer)->sanitize(['type' => 'doc', 'content' => [
        ['type' => 'heading', 'attrs' => ['level' => 2], 'content' => [['type' => 'text', 'text' => 'Começo']]],
        ['type' => 'paragraph'],
        ['type' => 'bulletList', 'content' => [['type' => 'listItem', 'content' => [['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => 'um']]]]]]],
        ['type' => 'codeBlock', 'attrs' => ['language' => 'php'], 'content' => [['type' => 'text', 'text' => 'echo 1;']]],
    ]]);
    $renderer = new ArticleRenderer;

    $marked = $renderer->render($document, markBlocks: true)->html;

    expect($marked)
        ->toContain('<h2 data-block="0" id="comeco">')
        ->toContain('<p data-block="1"></p>')
        ->toContain('<ul data-block="2"><li>')
        ->toContain('<pre data-block="3" class="code-block"')
        ->and(preg_replace('/ data-block="\d+"/', '', $marked))->toBe($renderer->render($document)->html);
});
