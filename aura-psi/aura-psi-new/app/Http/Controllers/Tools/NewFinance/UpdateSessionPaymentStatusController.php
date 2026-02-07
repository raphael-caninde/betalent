<?php

declare(strict_types = 1);

namespace App\Http\Controllers\Tools\NewFinance;

use App\Http\Controllers\Controller;
use App\Http\Requests\UpdateSessionPaymentStatusRequest;
use App\Models\Tools\AuraCalendar\Events\AuraCalendarEvent;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\{Auth, DB, Log};

class UpdateSessionPaymentStatusController extends Controller
{
    /**
     * Update session payment status (mark as paid or pending)
     */
    public function __invoke(AuraCalendarEvent $event, UpdateSessionPaymentStatusRequest $request): JsonResponse
    {
        try {
            $validated = $request->validated();

            DB::transaction(function () use ($event, $validated) {
                // Update the session payment status
                $event->paid    = $validated['status'];
                $event->paid_at = $validated['status'] ? now() : null;
                $event->save();

                // If this session is part of a payment group, update all sessions in the group
                if ($event->payment_group_hash) {
                    AuraCalendarEvent::where('payment_group_hash', $event->payment_group_hash)
                        ->where('id', '!=', $event->id)
                        ->update([
                            'paid'    => $validated['status'],
                            'paid_at' => $validated['status'] ? now() : null,
                        ]);
                }
            });

            // Refresh to get updated data
            $event->refresh();

            Log::channel('finance')->info('Session payment status updated via NewFinance interface', [
                'session_id'         => $event->id,
                'payment_group_hash' => $event->payment_group_hash,
                'new_status'         => $event->paid ? 'paid' : 'pending',
                'user_id'            => Auth::id(),
            ]);

            return response()->json([
                'success' => true,
                'message' => $validated['status']
                    ? 'Sessão marcada como paga com sucesso!'
                    : 'Sessão marcada como pendente com sucesso!',
                'payment' => [
                    'id'      => $event->id,
                    'status'  => $event->paid ? 'paid' : 'pending',
                    'paid_at' => $event->paid_at?->format('Y-m-d'),
                    'value'   => $event->patient->paymentSetting->price,
                ],
            ]);

        } catch (\Exception $e) {
            Log::channel('finance')->error('Error updating session payment status via NewFinance interface', [
                'session_id' => $event->id ?? null,
                'error'      => $e->getMessage(),
                'user_id'    => Auth::id(),
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Erro interno do servidor. Tente novamente mais tarde.',
            ], 500);
        }
    }
}
