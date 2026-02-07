<?php

namespace App\Filament\Resources\AddressResource\Pages;

use App\Services\Address\AddressService;
use App\Filament\Resources\AddressResource;
use Filament\Actions;
use Filament\Resources\Pages\CreateRecord;

class CreateAddress extends CreateRecord
{
    protected static string $resource = AddressResource::class;

    /**
     * @return string
     */
    protected function getRedirectUrl(): string
    {
        return route('filament.admin.resources.addresses.index');
    }


}
