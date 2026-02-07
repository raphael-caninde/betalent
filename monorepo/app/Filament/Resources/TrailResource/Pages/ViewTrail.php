<?php

namespace App\Filament\Resources\TrailResource\Pages;

use App\Filament\Resources\TrailResource;
use App\Filament\Resources\TrailResource\Widgets\TrailStatsOverview;
use Filament\Actions;
use Filament\Resources\Pages\ViewRecord;

class ViewTrail extends ViewRecord
{
    protected static string $resource = TrailResource::class;

    protected function getHeaderActions(): array
    {
        return [
            Actions\Action::make('planner')
                ->label('Editar Trilha')
                ->color('success')
                ->url(TrailResource::getUrl('edit', ['record' => $this->record]))
        ];
    }

    protected function getHeaderWidgets(): array
    {
        return [
            TrailStatsOverview::class
        ];
    }

}
