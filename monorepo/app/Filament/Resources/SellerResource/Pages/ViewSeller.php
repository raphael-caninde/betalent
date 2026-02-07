<?php

namespace App\Filament\Resources\SellerResource\Pages;

use App\Filament\Resources\SellerResource;
use App\Models\Captur;
use App\Models\Person;
use App\Traits\DocumentDownloader;
use App\Traits\PersonDataMapper;
use Filament\Actions;
use Filament\Resources\Pages\ViewRecord;

class ViewSeller extends ViewRecord
{
    use PersonDataMapper;

    use DocumentDownloader; 
    protected static string $resource = SellerResource::class;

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
        
        $seller = Person::with(['spouse', 'bankAccount'])->find($data['id']);

        if ($seller) {
            $data = array_merge($data, $this->mapPersonData($seller));
        }

        $captur = Captur::where('people_id', $seller->id)->first();
        $data['creci'] = $captur->creci ?? null; 
        $data['company_id'] = $captur->company_id ?? null; 

        return $data;
    }

    public function downloadDocuments()
    {
        $seller = $this->record; 
        $collections = [
            'civil_status_doc',
            'cpf_rg_doc',
            'other_docs',
            'spouse_cpf_rg_doc'

        ];
        return $this->documentsDownload($seller, $collections);
    }
    
}
