<?php

namespace App\Http\Controllers\Admin;

use App\Domain\Privacy\Actions\AnswerDataRequest;
use App\Domain\Privacy\Enums\DataRequestStatus;
use App\Domain\Privacy\Exceptions\DataRequestRefused;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\DataRequestAnswerRequest;
use App\Models\DataRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Pedidos de dados no painel (RF-388, D102): os confirmados, com o prazo de
 * 15 dias, e os respondidos. Os não confirmados não aparecem: ainda não se
 * sabe se o e-mail é de quem pediu.
 */
class DataRequestController extends Controller
{
    public function index(Request $request): Response
    {
        $status = $request->query('status') === 'answered' ? DataRequestStatus::Answered : DataRequestStatus::InReview;

        $requests = DataRequest::query()
            ->with('answeredBy:id,name')
            ->where('status', $status)
            ->when(
                $status === DataRequestStatus::InReview,
                fn ($query) => $query->oldest('confirmed_at'),
                fn ($query) => $query->latest('answered_at'),
            )
            ->paginate(20)
            ->withQueryString();

        return Inertia::render('admin/data-requests', [
            'filters' => ['status' => $status === DataRequestStatus::Answered ? 'answered' : 'in_review'],
            'requests' => [
                'data' => $requests->getCollection()->map(fn (DataRequest $item) => [
                    'id' => $item->id,
                    'protocol' => $item->protocol,
                    'type' => $item->type->value,
                    'name' => $item->name,
                    'email' => $item->email,
                    'details' => $item->details,
                    'confirmedAt' => $item->confirmed_at?->toIso8601String(),
                    'dueAt' => $item->dueAt()?->toIso8601String(),
                    'late' => $item->status === DataRequestStatus::InReview && $item->dueAt()?->isPast() === true,
                    'answer' => $item->answer,
                    'answeredAt' => $item->answered_at?->toIso8601String(),
                    'answeredBy' => $item->answeredBy?->name,
                ]),
                'currentPage' => $requests->currentPage(),
                'lastPage' => $requests->lastPage(),
                'total' => $requests->total(),
            ],
            'openCount' => DataRequest::query()->where('status', DataRequestStatus::InReview)->count(),
        ]);
    }

    public function answer(DataRequestAnswerRequest $request, DataRequest $dataRequest, AnswerDataRequest $answer): RedirectResponse
    {
        try {
            $answer->handle($dataRequest, $request->user(), (string) $request->validated('answer'));
        } catch (DataRequestRefused $refused) {
            return back()->withErrors(['answer' => __($refused->getMessage())]);
        }

        Inertia::flash('toast', ['type' => 'success', 'message' => __('privacy.requests.answered')]);

        return redirect()->route('admin.data-requests');
    }
}
