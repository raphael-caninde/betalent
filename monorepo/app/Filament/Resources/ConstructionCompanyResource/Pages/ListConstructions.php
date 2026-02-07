<?php

namespace App\Filament\Resources\ConstructionCompanyResource\Pages;

use App\Filament\Resources\ConstructionCompanyResource;
use Filament\Actions;
use Filament\Resources\Pages\ListRecords;

class ListConstructions extends ListRecords
{
    protected static string $resource = ConstructionCompanyResource::class;

    protected function getHeaderActions(): array
    {
        return [
            Actions\CreateAction::make(),
        ];
    }


}
