<?php

namespace App\Filament\Resources\ConstructionCompanyResource\Pages;

use App\Filament\Resources\ConstructionCompanyResource;
use App\Traits\DocumentDownloader;
use Filament\Resources\Pages\ViewRecord;
use Filament\Actions;

class ViewConstruction extends ViewRecord
{
    use DocumentDownloader; 
    protected static string $resource = ConstructionCompanyResource::class;

    protected function getHeaderActions(): array
    {
        return [
            Actions\EditAction::make(),
            Actions\Action::make('downloadDocuments')
                ->label('Baixar Documentos')
                ->icon('heroicon-o-arrow-down-tray') 
                ->action('downloadDocuments'),
        ];
    }


    public function downloadDocuments()
    {
        $construction = $this->record; 
        $collections = [
            'logo',
        ];
        return $this->documentsDownload($construction, $collections);
    }
}
