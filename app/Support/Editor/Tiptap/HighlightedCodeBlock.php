<?php

namespace App\Support\Editor\Tiptap;

use App\Support\Editor\EditorSchema;
use Tempest\Highlight\Highlighter;
use Tiptap\Nodes\CodeBlock;

/**
 * Bloco de código colorido no servidor pelo tempest/highlight (D80): a
 * prévia e a página pública saem iguais, sem JavaScript para quem lê.
 *
 * O HTML da biblioteca só entra se for o esperado: o código escapado entre
 * `<span class="…">`. Linguagem fora da lista ou qualquer outra marcação
 * fazem o bloco sair sem cor, só escapado (D122).
 */
class HighlightedCodeBlock extends CodeBlock
{
    private static ?Highlighter $highlighter = null;

    /**
     * @param  object{content?: list<object{text?: string}>, attrs?: object{language?: string|null}}  $node
     * @param  array<string, mixed>  $HTMLAttributes
     * @return array{content: string}
     */
    public function renderHTML($node, $HTMLAttributes = [])
    {
        $code = implode('', array_map(fn (object $text) => $text->text ?? '', $node->content ?? []));
        $language = $node->attrs->language ?? null;
        $language = in_array($language, EditorSchema::CODE_LANGUAGES, true) ? $language : null;

        $html = $language === null ? null : (self::$highlighter ??= new Highlighter)->parse($code, $language);

        if ($html === null || ! self::onlySpans($html)) {
            $html = htmlspecialchars($code, ENT_QUOTES);
        }

        $label = $language === null ? '' : ' data-language="'.htmlspecialchars($language, ENT_QUOTES).'"';

        return ['content' => "<pre class=\"code-block\"{$label}><code>{$html}</code></pre>"];
    }

    /** Toda tag é um `<span>` com classes simples, ou o fechamento dele. */
    public static function onlySpans(string $html): bool
    {
        return preg_match('/<(?!span class="[\w -]*">|\/span>)/', $html) === 0;
    }
}
