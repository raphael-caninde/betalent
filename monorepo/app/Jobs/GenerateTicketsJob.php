<?php

namespace App\Jobs;

use App\Enums\TicketGateway;
use App\Enums\TicketStatusEnum;
use App\Models\Ticket;
use App\Models\TicketPlanner;
use App\Models\TicketType;
use App\Models\Trail;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;
use Exception;

class GenerateTicketsJob implements ShouldQueue
{
    use Dispatchable;
    use InteractsWithQueue;
    use Queueable;
    use SerializesModels;
    /**
     * Create a new job instance.
     *
     * @return void
     */
    public function __construct(protected int $trailId)
    {
    }

    /**
     * Execute the job.
     *
     * @return void
     */
    public function handle()
    {
        try {
            $tickets = TicketPlanner::where('trail_id', $this->trailId)
                ->orderBy('due_date')
                ->get();

            $countBalloons = 0;
            $countInstallment = 0;

            $number = 1;

            foreach ($tickets as $ticketPlanner) {
                if ($ticketPlanner->ticket_type_id == TicketType::BALLOON_ID) {
                    $countBalloons++;
                    $number = $countBalloons;
                }

                if ($ticketPlanner->ticket_type_id == TicketType::ACT_ID) {
                    $number = 1;
                }

                if ($ticketPlanner->ticket_type_id == TicketType::INSTALMENTS_ID) {
                    $countInstallment++;
                    $number = $countInstallment;
                }

                Ticket::create([
                    'trail_id' => $this->trailId,
                    'ticket_type_id' => $ticketPlanner->ticket_type_id,
                    'value' => $ticketPlanner->value,
                    'number' => $number,
                    'due_date' => $ticketPlanner->due_date,
                    'status' => TicketStatusEnum::PENDING->value,
                    'gateway' => TicketGateway::asaas->value,
                ]);

                $number = null;
            }

            $ticketPlanner = TicketPlanner::where('trail_id', $this->trailId)->get();

            Trail::find($this->trailId)
                ->update([
                    'value_paid' => $ticketPlanner->where('ticket_type_id', 3)->sum('value'),
                    'installments' => $ticketPlanner->where('ticket_type_id', 2)->count(),
                    'balloon_value' => $ticketPlanner->where('ticket_type_id', 1)->sum('value'),
                    'balloon_amount' => $ticketPlanner->where('ticket_type_id', 1)->count(),
                    'tickets_total_value' => $ticketPlanner->sum('value')
                ]);

            TicketPlanner::where('trail_id', $this->trailId)->delete();
        } catch (Exception $exception) {
            Log::debug($exception);
            throw $exception;
        }

    }

    /**
     * @return string[]
     */
    public function tags(): array
    {
        return [
            self::class,
            'TrailId: ' . $this->trailId
        ];
    }
}
