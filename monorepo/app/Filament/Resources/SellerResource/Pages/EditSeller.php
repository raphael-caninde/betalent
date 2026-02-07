<?php

namespace App\Filament\Resources\SellerResource\Pages;


use App\Enums\RolePersonEnum;
use App\Filament\Resources\SellerResource;
use App\Models\Captur;
use App\Models\Person;
use App\Traits\PersonDataMapper;
use App\Traits\PersonRoleManager;
use Filament\Actions;
use Filament\Resources\Pages\EditRecord;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;

class EditSeller extends EditRecord
{
    use PersonDataMapper;

    use PersonRoleManager;
    protected static string $resource = SellerResource::class;

    protected function getHeaderActions(): array
    {
        return [
            Actions\DeleteAction::make()
            ->using(function ($record) {
                $this->customDelete($record); 
            }),
        
        ];
    }

    /**
     * @return string
     */
    protected function getRedirectUrl(): string
    {
        return route('filament.admin.resources.sellers.index');
    }

    protected function mutateFormDataBeforeFill(array $data): array
    {
        
        $seller = Person::with(['spouse', 'bankAccount'])->find($data['id']);

        if ($seller) {
            $data = array_merge($data, $this->mapPersonData($seller));

            if($captur = Captur::where('people_id', $seller->id)->first()){
                $data['creci'] = $captur->creci ?? null; 
                $data['company_id'] = $captur->company_id ?? null;
            }
        }
        return $data;
    }

    protected function handleRecordUpdate(Model $record, array $data):Model
    {
        try {
            return DB::transaction(function () use ($data, $record) {

                $created_by =  auth()->user()->id; 
                $data['created_by']= $created_by;
                
                $record->update( $data); 
                $data['seller_spouse_id']= $record->id; 

                $this->applyFormPersonData($data, $record);
                $record->save();
                if (isset($data['company_id'])) {
                    Captur::where('people_id', $record->id)->update([
                        'people_id'=>  $record->id,
                        'company_id'=> $data['company_id']
                    ]);   
                }   

                return $record;
            });
        } catch (\Exception $err) {
            DB::rollBack();
            throw $err;
        }
    }

    protected function customDelete($record)
    {
            $person = Person::find($record->id);
            $this->detachRole($person, RolePersonEnum::SELLER);

            return redirect()->route('filament.admin.resources.sellers.index');
    }    
}
