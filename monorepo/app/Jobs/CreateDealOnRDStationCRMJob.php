<?php

namespace App\Jobs;

use App\Models\Client;
use App\Services\RDStation\RDStationServiceContract;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;
use Exception;

class CreateDealOnRDStationCRMJob implements ShouldQueue
{
    use Dispatchable;
    use InteractsWithQueue;
    use Queueable;
    use SerializesModels;

    public function __construct(protected int $clientId, protected array $simulation)
    {
    }

    public function handle(RDStationServiceContract $rdStationService)
    {
        try {
            $client = Client::find($this->clientId);

            $deal = json_decode($rdStationService->createDeal($client, "64e797d9335d2b001ca030a0", $this->simulation));

            if ($deal) {
                $text = "## SIMULAÇÃO ##
                    Renda Bruta Mensal: R$ {$this->simulation['monthly_income']}
                    Valor de ato: R$ {$this->simulation['act_value']}
                    Valor de Propriedade Simulada: R$ {$this->simulation['act_value']}
                ";

                CreateNotationOnRDStationCRMJob::dispatch($deal->id, $text, "64e797d8335d2b001ca0309c")
                    ->delay(2);
            }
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
            'ClientId: ' . $this->clientId
        ];
    }
}
