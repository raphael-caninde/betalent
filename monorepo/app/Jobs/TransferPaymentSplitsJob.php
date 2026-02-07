<?php

namespace App\Jobs;

use App\Enums\FinancialAccountTransferTypeEnum;
use App\Enums\SplitStatusEnum;
use App\Enums\TicketGateway;
use App\Models\Split;
use App\Services\Asaas\AsaasServiceContract;
use Exception;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;

class TransferPaymentSplitsJob implements ShouldQueue
{
    use Dispatchable;
    use InteractsWithQueue;
    use Queueable;
    use SerializesModels;

    /**
     * Create a new job instance.
     */
    public function __construct(protected int $splitId)
    {
    }

    /**
     * Execute the job.
     */
    public function handle(AsaasServiceContract $asaasService): void
    {
        try {
            $split = Split::findOrFail($this->splitId);

            $transfer = $this->transfer($split, $asaasService);

            if (! $transfer) {
                Log::alert("SPLIT NOT FOUND ON " . self::class);
                return;
            }

            $split->data = $transfer->json();
            $split->status = SplitStatusEnum::WAYT_TRANSFER->value;
            $split->gateway = TicketGateway::asaas;
            $split->gateway_transfer_id = $transfer->json('id');
            $split->save();
        } catch (Exception $exception) {
            Log::error("ERROR ON {$this->splitId} - " . self::class, [$exception->getMessage()]);
        }
    }

    private function transfer(Split $split, AsaasServiceContract $asaasService)
    {
        $transferValue = $split->value;
        $propertyName = $split->ticket->trail->property->name;

        $transferData = $split->composition->transfer_data;
        if (strtoupper($split->composition->transfer_type) === FinancialAccountTransferTypeEnum::BANK_ACCOUNT->value) {
            Log::critical("TRANSFER TYPE NOT ALLOWED", [
                'splitId' => $split->id,
            ]);
            return null;
        }

        if (strtoupper($split->composition->transfer_type) === FinancialAccountTransferTypeEnum::PIX->value) {
            $pixKey = config('app.env') === 'local'
                ? config('gateway.asaas.sandbox_pix_key')
                : $transferData['pix'];

            $pixType = config('app.env') === 'local' 
                ? config('gateway.asaas.sandbox_pix_type') 
                : $transferData['pix_type'];

            $cleanPixKey = strtoupper($pixType) !== 'EMAIL'
                ? preg_replace('/[.\-\/\(\)\s]/', '', $pixKey)
                : $pixKey;

            return $asaasService->createAsaasTransfer([
                'value' => $transferValue,
                'property_name' => $propertyName,
                'key_pix_transfer' => $cleanPixKey,
                'pix_type' => $pixType,
            ]);
        }

        Log::critical("TRANSFER ERROR", [
            'splitId' => $split->id,
        ]);

        throw new Exception("TRANSFER TYPE NOT ALLOWED");
    }


    public function tags(): array
    {
        return [
            self::class,
            'SplitId: ' . $this->splitId
        ];
    }
}
