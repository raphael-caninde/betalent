<?php

namespace App\Filament\Resources\ConstructionCompanyResource\Pages;

use App\Filament\Resources\ConstructionCompanyResource;
use Filament\Actions;
use Filament\Resources\Pages\EditRecord;

class EditConstruction extends EditRecord
{
    protected static string $resource = ConstructionCompanyResource::class;

    protected function getHeaderActions(): array
    {
        return [
            Actions\DeleteAction::make(),
        ];
    }

    /**
     * @return string
     */
    protected function getRedirectUrl(): string
    {
        return route('filament.admin.resources.construction-companies.index');
        
    }
}
