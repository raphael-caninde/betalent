<?php

namespace App\Filament\Resources\TicketResource\TicketTypeResource\Pages;


use App\Filament\Resources\TicketTypeResource;
use Filament\Resources\Pages\CreateRecord;


class CreateTicketType extends CreateRecord
{
    protected static string $resource = TicketTypeResource::class;

    /**
     * @return string
     */
    protected function getRedirectUrl(): string
    {
        return route('filament.admin.resources.ticket-types.index');
    }
}
