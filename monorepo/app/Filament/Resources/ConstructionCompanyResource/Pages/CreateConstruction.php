<?php

namespace App\Filament\Resources\ConstructionCompanyResource\Pages;

use App\Filament\Resources\ConstructionCompanyResource;
use App\Models\ConstructionCompany;
use Filament\Resources\Pages\CreateRecord;
use Illuminate\Support\Facades\DB;
use Illuminate\Database\Eloquent\Model;

class CreateConstruction extends CreateRecord
{
    protected static string $resource = ConstructionCompanyResource::class;
    public $cnpj;

    /**
     * @return string
     */
    protected function getRedirectUrl(): string
    {
        return route('filament.admin.resources.construction-companies.index');
    }

    protected function handleRecordCreation(array $data): Model
    {
        try {
    
            return DB::transaction(function () use ($data) {

                $created_by =  auth()->user()->id; 

                $data['created_by']= $created_by;

                $construction = ConstructionCompany::create($data);
                
                return $construction;
            });
        
        }catch (\Exception $err) {
                DB::rollBack();
                throw $err;
            }
    }
    
}