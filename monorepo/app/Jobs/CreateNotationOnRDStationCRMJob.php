<?php

namespace App\Jobs;

use App\Services\RDStation\RDStationServiceContract;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;
use Exception;

class CreateNotationOnRDStationCRMJob implements ShouldQueue
{
    use Dispatchable;
    use InteractsWithQueue;
    use Queueable;
    use SerializesModels;

    public function __construct(
        protected string $dealId,
        protected string $text,
        protected string $userId
    ) {

    }

    public function handle(RDStationServiceContract $rdStationService)
    {
        try {
            $rdStationService->createNotation($this->dealId, $this->text, $this->userId);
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
            'DealId: ' . $this->dealId
        ];
    }
}
