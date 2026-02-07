<?php

namespace App\Jobs;

use App\Models\TicketPlanner;
use App\Models\TicketType;
use App\Models\Trail;
use App\Services\Trail\TrailServiceContract;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;
use Exception;

class CreateTicketPlannerJob implements ShouldQueue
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
    public function handle(TrailServiceContract $trailService)
    {
        try {
            $trail = Trail::where('id', $this->trailId)
                ->whereDoesntHave('ticket')
                ->with('property')
                ->get()
                ->first();

            if (! isset($trail->id)) {
                return;
            }

            $paymentDate = now()->firstOfMonth()->addMonth()->addDays(9);
            if (now()->format('d') < 8) {
                $paymentDate = now()->firstOfMonth()->addDays(9);
            }

            $ticketValue = $trailService->getTicketValue($trail);

            $totalValue = 0;

            TicketPlanner::create([
                'trail_id' => $trail->id,
                'ticket_type_id' => TicketType::ACT_ID,
                'value' => $trail->value_paid,
                'due_date' => $paymentDate,
            ]);

            $totalValue += $trail->value_paid;

            for ($i = 1; $i <= $trail->installments; $i++) {
                TicketPlanner::create([
                    'trail_id' => $trail->id,
                    'ticket_type_id' => TicketType::INSTALMENTS_ID,
                    'value' => $ticketValue + $trail->generic_tax,
                    'due_date' => $paymentDate,
                ]);
                $paymentDate = $paymentDate->addMonth();
                $totalValue += $ticketValue + $trail->generic_tax;
            }

            $balloon = now();
            if ((int) now()->format('m') >= $trail->balloon_start_month) {
                $balloon = now()->addYear();
            }

            $balloonDate = $balloon->month($trail->balloon_start_month)->firstOfMonth()->addDays(9);

            for ($i = 1; $i <= $trail->balloon_amount; $i++) {
                TicketPlanner::create([
                    'trail_id' => $trail->id,
                    'ticket_type_id' => TicketType::BALLOON_ID,
                    'value' => $trail->balloon_value,
                    'due_date' => $balloonDate,
                ]);
                $balloonDate = $balloonDate->addMonths($trail->balloon_interval_month);
                $totalValue += $trail->balloon_value;
            }

            $trail->update(['tickets_total_value' => $totalValue]);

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
