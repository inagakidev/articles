<?php

namespace App\Http\Controllers\Articles;

use App\Domain\Articles\Queries\WorkingVersion;
use App\Http\Controllers\Controller;
use App\Http\Resources\Articles\ArticlePage;
use App\Models\Article;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Gate;

/**
 * A prévia ao lado do editor (D111): a mesma renderização da página
 * pública (p4-06), em JSON, pedida depois de cada salvamento. Cada bloco
 * vem marcado com a posição dele, para a prévia acompanhar o cursor.
 */
class DraftPreviewController extends Controller
{
    public function __invoke(Article $article, WorkingVersion $working, ArticlePage $page): JsonResponse
    {
        Gate::authorize('update', $article);

        $version = $working->for($article);

        abort_if($version === null, 404);

        return response()->json($page->for($article, $version, markBlocks: true));
    }
}
