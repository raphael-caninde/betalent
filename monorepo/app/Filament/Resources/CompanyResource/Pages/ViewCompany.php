<?php

namespace App\Filament\Resources\CompanyResource\Pages;

use App\Filament\Resources\CompanyResource;
use App\Models\Company;
use App\Traits\CompanyDataMapper;
use App\Traits\DocumentDownloader;
use Filament\Resources\Pages\ViewRecord;
use Filament\Actions;

class ViewCompany extends ViewRecord
{
    protected static string $resource = CompanyResource::class;

    use CompanyDataMapper;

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

    protected function mutateFormDataBeforeFill(array $data): array
    {
        
        $company = Company::with(['responsible', 'bankAccount', 'capturs'])->find($data['id']);

        if ($company) {
            $data = array_merge($data, $this->mapCompanyData($company));
        }

        return $data;
    }

    public function downloadDocuments()
    {
        $seller = $this->record; 
        $collections = [
            'card_cnpj',
            'file_creci',
            'rg_or_cnpj',
            'other_docs'

        ];
        return $this->documentsDownload($seller, $collections);
    }
}
