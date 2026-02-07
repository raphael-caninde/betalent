<?php

namespace App\Filament\Resources\PropertyResource\Pages;

use App\Filament\Resources\PropertyResource;
use App\Traits\DocumentDownloader;
use Filament\Actions;
use Filament\Resources\Pages\ViewRecord;

class ViewProperty extends ViewRecord
{
    protected static string $resource = PropertyResource::class;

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
                'image',
                'docs',
                'other_docs',
                'registration'

            ];
            return $this->documentsDownload($seller, $collections);
        }


}
