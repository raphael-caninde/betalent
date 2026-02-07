<?php

namespace App\Filament\Resources\RealEstateAgencyResource\Pages;

use App\Filament\Resources\RealEstateAgencyResource;
use Filament\Actions;
use Filament\Resources\Pages\EditRecord;

class EditRealEstateAgency extends EditRecord
{
    protected static string $resource = RealEstateAgencyResource::class;

    protected function getHeaderActions(): array
    {
        return [
            Actions\DeleteAction::make(),
        ];
    }
    protected function mutateFormDataBeforeFill(array $data): array
    {

        $data['enrollment_copy'] = $this->record->getFirstMedia('enrollment_copy');
        $data['other_attachments'] = $this->record->getFirstMedia('other_attachments');
        $data['property_photos'] = $this->record->getMedia('property_photos');

        return $data;
    }

    protected function getRedirectUrl(): string
    {
        return route('filament.admin.resources.real-estate-agencies.index');
    }

}
