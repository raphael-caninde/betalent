<?php

namespace App\Console\Commands;

use App\Enums\SplitMethodEnum;
use App\Enums\SplitStatusEnum;
use App\Enums\TicketStatusEnum;
use App\Jobs\TransferPaymentSplitsJob;
use App\Models\Split;
use App\Models\Ticket;
use App\Services\Asaas\AsaasServiceContract;
use Exception;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Log;

class TransferPaymentsPending extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'split:transfer-payments-pending';

    /**
     * The console command description.
     *
     * @var string
     */

    protected $description = 'Check paid tickets update status and process pending splits for transfer';

    public function __construct(protected AsaasServiceContract $asaasService)
    {
        parent::__construct();
    }

    /**
     * Execute the console command.
     */
    public function handle(): void
    {

        // $paid_tickets = $this->checkAndUpdatePaidTickets();

        // if ($paid_tickets > 0 ) {
        //     $this->info("{$paid_tickets} tickets updated to CONFIRMED");
        // } else {
        //     $this->info('No tickets to update');
        // }

        $splitsExternal = Split::where('status', SplitStatusEnum::PENDING->value)
            ->where('method', "!=", SplitMethodEnum::INTERNAL)
            ->whereHas('ticket', function ($query) {
                $query->whereDay('due_date', 10)
                      ->whereMonth('due_date', now()->month)
                      ->whereYear('due_date', now()->year)
                      ->where('created_at', '>=', '2025-03-01'); // generate splits only for migrated trails
            })
            ->get();
        
        if ($splitsExternal->isEmpty()) {
            Log::alert("SPLIT NOT FOUND ON " . self::class);
            $this->line('Not found split external pending');
            exit;
        }

        $whenExecute = now();

        $this->info("Found {$splitsExternal->count()} external splits pending transfer.");

        foreach ($splitsExternal as $splitExternal) {
            TransferPaymentSplitsJob::dispatch($splitExternal->id)->delay($whenExecute);
            $whenExecute->addSeconds(7);
        }
    }

    private function checkAndUpdatePaidTickets(): int
    {
        $tickets_to_check = Ticket::where('status', '=', TicketStatusEnum::WAYT_PAYMENT->value)->get();

        $update_count = 0;

        foreach ($tickets_to_check as $ticket) {
            if ($this->isTicketPaid($ticket)) {
                $ticket->status = TicketStatusEnum::CONFIRMED->value;
                $ticket->save();

                $update_count++;
            }
        }

        return $update_count;
    }

    private function isTicketPaid(Ticket $ticket): bool
    {
        if (!empty($ticket->gateway_id)) {
            try {
                $payment_info = $this->asaasService->getAsaasPayment($ticket->gateway_id);

                if ($payment_info && isset($payment_info->json()['status'])) {
                    return $payment_info->json()['status'] === 'RECEIVED' 
                        || $payment_info->json()['status'] === 'CONFIRMED'
                        || strtoupper($payment_info->json()['status']) === 'RECEIVED'
                        || strtoupper($payment_info->json()['status']) === 'CONFIRMED';
                }
            } catch (Exception $e) {
                Log::error('Error on getAsaasPayment:', [
                    'ticket_id' => $ticket->id,
                    'error' => $e->getMessage()
                ]);
            }
            return false;
        }

        return false;
    }
}
