<?php

namespace App\Http\Controllers\Privacy;

use App\Domain\Privacy\Actions\ConfirmDataRequestEmail;
use App\Domain\Privacy\Actions\SubmitDataRequest;
use App\Domain\Privacy\Enums\DataRequestStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Privacy\DataRequestRequest;
use App\Models\DataRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Pedido de dados pessoais, sem login (pranchas "Pedido de dados", "Pedido ·
 * erros" e "Pedido recebido", RF-384 a RF-389).
 */
class DataRequestController extends Controller
{
    public function create(): Response
    {
        return Inertia::render('policies/data-request');
    }

    public function store(DataRequestRequest $request, SubmitDataRequest $submit): RedirectResponse
    {
        /** @var array{type: string, name: string, email: string, details?: string|null} $data */
        $data = $request->safe()->only(['type', 'name', 'email', 'details']);
        $dataRequest = $submit->handle($data, app()->getLocale());

        // A página seguinte mostra o protocolo e o e-mail, uma vez
        $request->session()->flash('dataRequest', $dataRequest->id);

        return redirect()->route('privacy.request.received');
    }

    /** "Pedido recebido": logo depois do envio. */
    public function received(Request $request): Response|RedirectResponse
    {
        $id = $request->session()->get('dataRequest');
        $dataRequest = is_int($id) ? DataRequest::query()->find($id) : null;

        if ($dataRequest === null) {
            return redirect()->route('privacy.request.create');
        }

        return $this->status($dataRequest);
    }

    /** O link do e-mail: confirma que é a pessoa e mostra a etapa atual. */
    public function confirm(DataRequest $dataRequest, ConfirmDataRequestEmail $confirm): Response
    {
        $confirm->handle($dataRequest);

        return $this->status($dataRequest->refresh());
    }

    private function status(DataRequest $dataRequest): Response
    {
        return Inertia::render('policies/data-request-status', [
            'protocol' => $dataRequest->protocol,
            'email' => $dataRequest->email,
            'stage' => match ($dataRequest->status) {
                DataRequestStatus::AwaitingConfirmation => 'confirm',
                DataRequestStatus::InReview => 'review',
                DataRequestStatus::Answered => 'answered',
            },
            'receivedAt' => $dataRequest->created_at->toIso8601String(),
            'confirmedAt' => $dataRequest->confirmed_at?->toIso8601String(),
            'dueAt' => $dataRequest->dueAt()?->toIso8601String(),
        ]);
    }
}
