<?php

namespace App\Filament\Resources\CompanyResource\Pages;

use App\Filament\Resources\CompanyResource;
use App\Models\Company;
use App\Models\Person;
use App\Traits\CompanyDataMapper;
use App\Traits\PersonDataMapper;
use Filament\Resources\Pages\CreateRecord;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;


class CreateCompany extends CreateRecord
{   

    use CompanyDataMapper;
    
    use PersonDataMapper;

    protected static string $resource = CompanyResource::class;

    public $cnpj;

    protected function handleRecordCreation(array $data): Model
    {
        try {
    
            return DB::transaction(function () use ($data) {

                $created_by =  auth()->user()->id; 

                $data['created_by']= $created_by;

                $company = Company::updateOrCreate(
                    ['cnpj' => $data['cnpj']],
                     $data);
                
                if ($company) {
                    $data = array_merge($data, $this->applyFormCompanyData($data, $company));
                }
                $company->save();
                return $company;
            });
        
        }catch (\Exception $err) {
                DB::rollBack();
                throw $err;
            }
    }

    public function updatedCnpj($cnpj)
    {

        if (empty($cnpj)) {
            // Limpar form
            $this->form->fill([]);
            return;
        }
        $company = Company::with(['responsible', 'bankAccount', 'capturs'])->where('cnpj', $cnpj)->first();

        if ($company){
    
            $this->form->fill( $this->mapCompanyData($company));
        }
    }

    
}



