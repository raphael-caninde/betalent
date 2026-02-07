<?php

namespace App\Jobs;

use App\Enums\SplitMethodEnum;
use App\Enums\SplitStatusEnum;
use App\Enums\SplitTypeEnum;
use App\Models\Ticket;
use App\Models\TicketType;
use App\Repositories\Contracts\CompositionContractRepository;
use Exception;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;

class ProcessClientPaymentJob implements ShouldQueue
{
    use Dispatchable;
    use InteractsWithQueue;
    use Queueable;
    use SerializesModels;

    private int $ticketId;
    private CompositionContractRepository $compositionRepository;

    /**
     * Create a new job instance.
     */
    public function __construct(int $ticketId)
    {
        $this->ticketId = $ticketId;
    }

    /**
     * Execute the job.
     * @throws Exception
     */
    public function handle(CompositionContractRepository $compositionRepository): void
    {
        try {
            $ticket = Ticket::find($this->ticketId);
            $ticketData = json_decode($ticket->data);
            $trail = $ticket->trail;

            if ($ticket->ticket_type_id === TicketType::BALLOON_ID) {
                $compositions = $compositionRepository->getSellerByTrailId($trail->id);
                $total = count($compositions);
                $individualValue = $ticketData->value / $total;

                foreach ($compositions as $composition) {
                    $this->createSplit($ticket, $individualValue, $composition->id);
                }

                return;
            }

            if ($ticket->ticket_type_id === TicketType::INSTALMENTS_ID) {
                foreach ($trail->compositions as $compositionsTrail) {
                    $isInternalPayment = false;

                    if ($compositionsTrail->composition->cpf === config('trail.trail_data.cnpj')) {
                        $isInternalPayment = true;
                    }

                    $this->createSplit($ticket, $compositionsTrail->monthly_value, $compositionsTrail->composition_id, $isInternalPayment);
                }
            }
        } catch (Exception $exception) {
            Log::error("ERROR ON " . self::class, [$exception->getMessage()]);
        }
    }

    private function createSplit(Ticket $ticket, $value, int $compositionId, bool $isMethodInternal = false): void
    {
        $method = $isMethodInternal ? SplitMethodEnum::INTERNAL : SplitMethodEnum::PIX;

        $ticket->split()->create([
            'status' => SplitStatusEnum::PENDING,
            'type' => SplitTypeEnum::TRANSFER,
            'method' => $method,
            'value' => $value,
            'composition_id' => $compositionId,
        ]);
    }

    public function tags(): array
    {
        return [
            self::class,
            'TicketId: ' . $this->ticketId
        ];
    }
}
