<?php

namespace App\Filament\Resources\SellerResource\Pages;

use App\Filament\Resources\SellerResource;
use App\Models\Captur;
use App\Models\Person;
use App\Traits\PersonDataMapper;
use Filament\Resources\Pages\CreateRecord;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;

class CreateSeller extends CreateRecord
{
    use PersonDataMapper;
    protected static string $resource = SellerResource::class;

    public $cpf;

    /**
     * @return string
     */
    protected function getRedirectUrl(): string
    {
        return route('filament.admin.resources.sellers.index');
    }

    protected function handleRecordCreation(array $data): Model
    {
        try {
    
            return DB::transaction(function () use ($data) {

                $created_by =  auth()->user()->id; 

                $data['created_by']= $created_by;
                $data['person_role']= "Seller";

                $seller = Person::updateOrCreate(['cpf' => $data['cpf']],  $data);
                
                $data['seller_spouse_id']= $seller->id; 

                if ($seller) {
                    $data = array_merge($data, $this->applyFormPersonData($data, $seller));
                }

                $seller->save();

                $data['people_id'] = $seller->id;
                
                Captur::updateOrCreate(['people_id' => $data['people_id']], $data);

                return $seller;
            });
        
        }catch (\Exception $err) {
                DB::rollBack();
                throw $err;
            }
    }

    public function updatedCpf($cpf)
    {

        if (empty($cpf)) {
            $this->form->fill([]);
            return;
        }

        $seller = Person::with(['spouse', 'bankAccount', 'roles'])->where('cpf', $cpf)->first();

        if ($seller) {
            $this->form->fill($this->mapPersonData($seller));
        }
    }
}
