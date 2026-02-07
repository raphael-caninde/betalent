<?php

namespace App\Filament\Resources\CompanyResource\Pages;

use App\Filament\Resources\CompanyResource;
use App\Models\Company;
use App\Traits\CompanyDataMapper;
use Filament\Actions;
use Filament\Resources\Pages\EditRecord;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;

class Editcompany extends EditRecord
{
    use CompanyDataMapper;

    protected static string $resource = CompanyResource::class;

    protected function getHeaderActions(): array
    {
        return [
            Actions\DeleteAction::make(),
        ];
    }

    protected function getRedirectUrl(): string
    {
        return route('filament.admin.resources.companies.index');
    }

    protected function mutateFormDataBeforeFill(array $data): array
    {
        
        $company = Company::with(['responsible', 'bankAccount', 'capturs'])->find($data['id']);

        if ($company) {
            $data = array_merge($data, $this->mapCompanyData($company));
        }

        return $data;
    }

    protected function handleRecordUpdate(Model $record, array $data): Model
    {
        try {
            return DB::transaction(function () use ($data, $record) {
    
                $created_by = auth()->user()->id;
                $data['created_by'] = $created_by;
    
                $company = $record; 
                $company->update( $data); 

                if ($company) {
                    $this->applyFormCompanyData($data, $company);
                }

                $company->save();
                
                return $company;
            });
        } catch (\Exception $err) {
            DB::rollBack();
            throw $err;
        }
    }
    
}
