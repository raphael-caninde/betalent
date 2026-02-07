<?php

namespace App\Filament\Resources\TrailResource\Widgets;

use App\Enums\TicketStatusEnum;
use App\Models\Company;
use App\Models\Third;
use App\Models\TicketType;
use App\Models\Trail;
use Filament\Widgets\StatsOverviewWidget as BaseWidget;
use Filament\Widgets\StatsOverviewWidget\Stat;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Collection;

class TrailStatsOverview extends BaseWidget
{
    protected static ?string $pollingInterval = null;

    public ?Model $record = null;
    protected function getStats(): array
    {
        $query = Trail::with('ticket.split.financial_account')->find($this->record->id);

        $data = $this->processData(collect($query));

        return [
            Stat::make('Status', round($data['actual'], 2) . "%")
                ->description("{$data['payedInstallments']} / {$data['allInstallments']}"),
        ];
    }

    protected function processData(Collection $data): array
    {
        $tickets = $data['ticket'];

        $thirdies = [];
        $seller = [];

        /*
         * WAIT IMPLEMENT COMPANY AS THIRD
         */

        foreach ($tickets as $ticket) {
            foreach ($ticket['split'] as $split) {
                $userType = data_get($split, 'financial_account.userable_type');

                if ($userType == Third::class) { // thirdies

                }

                if ($userType == Company::class) { // seller

                }


            }



            //            if ($this->checkIsInstallment($ticket['ticket_type_id'])) {
            //
            //            }
            //
            //            if ($this->checkIsBalloon($ticket['ticket_type_id'])) {
            //
            //            }
        }

        /*
         * Terceiros ( Total ) - Clicar, página específica de cada um
         * - Valor recebido / Valor a receber
         * - Valor recebido em Balões / Valor a receber
         * - Valor recebido em Parcelas / Valor a receber em Parcelas
         */

        /*
         * Vendedor
         * - Valor recebido / Valor a receber
         * - Valor recebido em Balões / Valor a receber
         * - Valor recebido em Parcelas / Valor a receber em Parcelas
         */


        return [
            'allInstallments' => 1,
            'payedInstallments' => 2,
            'actual' => 3,
        ];
    }

    private function checkIsInstallment(string $ticket_type_id): bool
    {
        return $ticket_type_id == TicketType::INSTALMENTS_ID;
    }

    private function checkIsBalloon(string $ticket_type_id): bool
    {
        return $ticket_type_id == TicketType::BALLOON_ID;
    }
}
