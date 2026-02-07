<?php

namespace App\Filament\Resources\RealEstateAgencyResource\Pages;

use App\Enums\RealEstateAgencyStatusEnum;
use App\Filament\Resources\RealEstateAgencyResource;
use Filament\Actions;
use Filament\Resources\Pages\ListRecords;

class ListRealEstateAgency extends ListRecords
{
    protected static string $resource = RealEstateAgencyResource::class;

    protected function getHeaderActions(): array
    {
        return [
            Actions\CreateAction::make(),
        ];
    }

    public function getTabs(): array 
    {
        return [
            'Ativos' => ListRecords\Tab::make()->query(fn ($query) => $query
                ->where('status', RealEstateAgencyStatusEnum::ACTIVE->value)
            ),
    
            'Pendente' => ListRecords\Tab::make()->query(fn ($query) => $query
                ->where('status', RealEstateAgencyStatusEnum::PENDING->value)
            ),
    
            'Assinatura Pendente' => ListRecords\Tab::make()->query(fn ($query) => $query
                ->where('status', RealEstateAgencyStatusEnum::PENDING_SUBSCRIPTION->value)
            ),
    
            'Inativos' => ListRecords\Tab::make()->query(fn ($query) => $query
                ->where('status', RealEstateAgencyStatusEnum::INACTIVE->value)
            ),
        ];
    }

}
