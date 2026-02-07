<?php

namespace App\Filament\Resources\ClientResource\Pages;

use App\Filament\Resources\ClientResource;
use App\Models\Person;
use App\Traits\PersonDataMapper;
use Filament\Resources\Pages\CreateRecord;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;

class CreateClient extends CreateRecord
{

    use PersonDataMapper;
    protected static string $resource = ClientResource::class;

    public $cpf;

    /**
     * @return string
     */
    protected function getRedirectUrl(): string
    {
        return route('filament.admin.resources.clients.index');
    }

    /**
     * @param array $data
     * @return Model
     */
    protected function handleRecordCreation(array $data): Model
    {   
        $created_by =  auth()->user()->id; 
        $data['created_by']= $created_by;
        
       return  DB::transaction(function () use ($data) {

           $data['person_role']= "Client";

           $client = Person::updateOrCreate(
                ['cpf' => $data['cpf']], 
                $data 
            );

            $data['seller_spouse_id']= $client->id; 
            
            if ($client) {
                $data = array_merge($data, $this->applyFormPersonData($data, $client));
            }

            $client->save();
        
            return $client;
        });
    }

    public function updatedCpf($cpf)
    {

        if (empty($cpf)) {
            $this->form->fill([]);
            return;
        }

        $client = Person::with(['spouse', 'bankAccount', 'roles'])->where('cpf', $cpf)->first();

        if ($client) {
    
            $this->form->fill($this->mapPersonData($client));
        }
    }
    
}