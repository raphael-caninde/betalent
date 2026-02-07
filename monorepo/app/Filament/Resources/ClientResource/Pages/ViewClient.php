<?php

namespace App\Filament\Resources\ClientResource\Pages;

use App\Filament\Resources\ClientResource;
use App\Models\Person;
use App\Traits\DocumentDownloader;
use App\Traits\PersonDataMapper;
use Filament\Resources\Pages\ViewRecord;
use Filament\Actions;

class ViewClient extends ViewRecord
{
    use PersonDataMapper; 

    use DocumentDownloader; 

    protected static string $resource = ClientResource::class;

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

    protected function mutateFormDataBeforeFill(array $data): array
    {
        
        $client = Person::with(['spouse', 'bankAccount'])->find($data['id']);

        if ($client) {
            $data = array_merge($data, $this->mapPersonData($client));
        }

        return $data;
    }

    public function downloadDocuments()
    {
        $seller = $this->record; 
        $collections = [
            'civil_status_doc',
            'proof_income',
            'cpf_rg_doc',
            'spouse_cpf_rg_doc',
            'other_docs'

        ];
        return $this->documentsDownload($seller, $collections);
    }
}
