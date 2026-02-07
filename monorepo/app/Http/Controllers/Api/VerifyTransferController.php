<?php

namespace App\Http\Controllers\Api;

use App\Enums\TicketGateway;
use App\Http\Controllers\Controller;
use App\Models\CallbackLog;
use App\Services\Transfer\TransferServiceContract;
use App\Traits\ResponseJson;
use Exception;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class VerifyTransferController extends Controller
{
    use ResponseJson;

    public function __construct(protected TransferServiceContract $transferService)
    {
    }

    /**
     * @param Request $request
     * @return JsonResponse
     */
    public function __invoke(Request $request): JsonResponse
    {
        try {
            $gateway = $request->input('gateway');
            CallbackLog::create([
                'url' => url()->full(),
                'data' => $request->all()
            ]);
            return match ($gateway) {
                TicketGateway::asaas->value => $this->transferService->verifyTransferAsaas($request),
                default => throw new \InvalidArgumentException('Gateway não encontrado'),
            };
        } catch (Exception $exception) {
            Log::critical('Error in '. self::class, [
                'exception' => $exception
            ]);

            return self::responseJson([
                'message' => __('messages.server_error')
            ], 500);
        }
    }
}
