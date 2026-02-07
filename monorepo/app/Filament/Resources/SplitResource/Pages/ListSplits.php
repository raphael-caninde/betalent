<?php

namespace App\Filament\Resources\SplitResource\Pages;

use App\Filament\Resources\SplitResource;
use Filament\Actions;
use Filament\Resources\Pages\ListRecords;

class ListSplits extends ListRecords
{
    protected static string $resource = SplitResource::class;

    protected function getHeaderActions(): array
    {
        return [
            //Actions\CreateAction::make(),
        ];
    }
}
