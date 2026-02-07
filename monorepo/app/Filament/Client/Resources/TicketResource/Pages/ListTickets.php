<?php

namespace App\Filament\Client\Resources\TicketResource\Pages;

use App\Filament\Client\Resources\TicketResource;
use App\Models\TicketType;
use Filament\Resources\Pages\ListRecords;
use Filament\Resources\Pages\ListRecords\Tab;
use Illuminate\Database\Eloquent\Builder;

class ListTickets extends ListRecords
{
    protected static string $resource = TicketResource::class;

    protected function getHeaderActions(): array
    {
        return [
            //Actions\CreateAction::make(),
        ];
    }

    public function getTabs(): array
    {
        return [
            'instalments' => Tab::make('Parcela')
                ->modifyQueryUsing(fn (Builder $query) => $query->listTicketsAuthClient()->whereTicketTypeId(TicketType::INSTALMENTS_ID)),
            'balloon' => Tab::make('Reforço')
                ->modifyQueryUsing(fn (Builder $query) => $query->listTicketsAuthClient()->whereTicketTypeId(TicketType::BALLOON_ID)),
            'act' => Tab::make('Ato')
                ->modifyQueryUsing(fn (Builder $query) => $query->listTicketsAuthClient()->whereTicketTypeId(TicketType::ACT_ID)),
        ];
    }
}
