<?php

namespace App\Services\Transfer;

use App\Enums\SplitStatusEnum;
use App\Models\Split;
use App\Services\Asaas\AsaasClientServiceContract;
use App\Traits\ResponseJson;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class TransferService implements TransferServiceContract
{
    use ResponseJson;

    public function __construct(protected AsaasClientServiceContract $asaasClientService)
    {
    }

    /**
     * @param Request $data
     * @return JsonResponse
     */
    public function verifyTransferAsaas(Request $data): JsonResponse
    {
        if (! $data->json('event')) {
            return self::responseJson([], 422);
        }

        if ($data->json('event') == 'TRANSFER_FAILED' && $data->json('transfer.status') == 'FAILED') {
            return $this->transferFail($data->json('transfer.id'), $data->input('gateway'));

        }

        if ($data->json('event') == 'TRANSFER_DONE' && $data->json('transfer.status') == 'DONE') {
            return $this->transferSuccess($data->json('transfer.id'), $data->input('gateway'), $data->json('transfer.value'));
        }

        return self::responseJson([]);
    }

    private function transferSuccess(string $transferId, string $gateway, string $value): JsonResponse
    {
        $split = Split::where('gateway_transfer_id', $transferId)
            ->where('gateway', $gateway)
            ->where('status', SplitStatusEnum::WAYT_TRANSFER->value)
            ->first();

        if (empty($split)) {
            Log::critical("SPLIT NOT FOUND $transferId", [
                'transfer_id' => $transferId,
                'gateway' => $gateway
            ]);

            return self::responseJson([
                'message' => __('messages.not_found_split')
            ], 200);
        }

        if ($split->value != $value) {
            return self::responseJson([
                'message' => __('messages.value_is_different')
            ], 404);
        }

        $split->status = SplitStatusEnum::CONFIRMED->value;
        $split->save();

        return self::responseJson([
            'message' => __('messages.confirm_transfer')
        ]);
    }

    private function transferFail(string $transferId, string $gateway): JsonResponse
    {
        $split = Split::where('gateway_transfer_id', $transferId)
            ->where('gateway', $gateway)
            ->where('status', SplitStatusEnum::WAYT_TRANSFER->value)
            ->first();

        if (empty($split)) {
            Log::critical("SPLIT NOT FOUND $transferId FAIL", [
                'transfer_id' => $transferId,
                'gateway' => $gateway
            ]);

            return self::responseJson([
                'message' => __('messages.not_found_split')
            ], 200);
        }

        Log::critical("TRANSFER $transferId FAIL", [
            'transfer_id' => $transferId,
            'gateway' => $gateway
        ]);

        $split->status = SplitStatusEnum::PENDING->value;
        $split->save();

        return self::responseJson([
            'message' => __('messages.confirm_cancel_transfer')
        ]);
    }
}
