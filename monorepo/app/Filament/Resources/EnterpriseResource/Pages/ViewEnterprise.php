<?php

namespace App\Filament\Resources\EnterpriseResource\Pages;

use App\Filament\Resources\EnterpriseResource;
use App\Traits\DocumentDownloader;
use Filament\Actions;
use Filament\Resources\Pages\ViewRecord;

class ViewEnterprise extends ViewRecord
{
    protected static string $resource = EnterpriseResource::class;

    use DocumentDownloader; 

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
            $seller = $this->record; 
            $collections = [
                'images',
                'presentation', 
                'image'

            ];
            return $this->documentsDownload($seller, $collections);
        }


}
