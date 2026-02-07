<?php

namespace App\Filament\Resources\SplitResource\Pages;

use App\Filament\Resources\SplitResource;
use Filament\Actions;
use Filament\Resources\Pages\EditRecord;

class EditSplit extends EditRecord
{
    protected static string $resource = SplitResource::class;

    protected function getHeaderActions(): array
    {
        return [
            Actions\DeleteAction::make(),
        ];
    }
}
