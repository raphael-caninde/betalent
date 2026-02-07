<?php

namespace App\Filament\Resources\PropertyResource\Pages;

use App\Filament\Resources\PropertyResource;
use App\Filament\Resources\CityResource;
use App\Filament\Resources\EnterpriseResource;
use App\Filament\Resources\ConstructionCompanyResource;
use Filament\Actions;
use Filament\Actions\Action;
use Filament\Actions\ActionGroup;
use Filament\Resources\Pages\ListRecords;

class ListProperties extends ListRecords
{
    protected static string $resource = PropertyResource::class;

    protected function getHeaderActions(): array
    {
        return [
            Actions\CreateAction::make(),

            ActionGroup::make([
                Action::make('manage_features')
                    ->label('Gerenciar Características')
                    ->url(fn () => route('filament.admin.resources.enterprise.features.index')),

                Action::make('manage_cities')
                    ->label('Gerenciar Cidades')
                    ->url(fn () => CityResource::getUrl('index')),

                Action::make('manage_enterprises')
                    ->label('Gerenciar Empreendimentos')
                    ->url(fn () => EnterpriseResource::getUrl('index')),

                Action::make('manage_construction_companies')
                    ->label('Gerenciar Construtoras')
                    ->url(fn () => ConstructionCompanyResource::getUrl('index')),
            ])
            ->label('Gerenciar')
            ->button(),
        ];
    }
}
