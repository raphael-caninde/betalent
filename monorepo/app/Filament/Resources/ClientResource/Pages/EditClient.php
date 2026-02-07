<?php

namespace App\Filament\Resources\ClientResource\Pages;

use App\Enums\RolePersonEnum;
use App\Filament\Resources\ClientResource;
use App\Models\Person;
use App\Traits\PersonDataMapper;
use App\Traits\PersonRoleManager;
use Filament\Actions;
use Filament\Resources\Pages\EditRecord;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;

class EditClient extends EditRecord
{
    use PersonDataMapper;

    use PersonRoleManager;
    protected static string $resource = ClientResource::class;

    protected function getHeaderActions(): array
    {
        return [
            Actions\DeleteAction::make()
                ->using(function ($record) {
                $this->customDelete($record); 
            }),
        ];
    }

    protected function handleRecordUpdate(Model $record, array $data): Model
    {
        
        return DB::transaction(function () use ($record, $data){  
            $created_by =  auth()->user()->id; 
            $data['created_by']= $created_by;

            $record->update($data);

            $client = Person::with(['spouse', 'bankAccount'])->find($record->id);
        
            if ($client) {
                $data = array_merge( $data, $this->applyFormPersonData($data, $client));
                $client->save();
            }
            return $record; 
        });
    }

    /**
     * @return string
     */
    protected function getRedirectUrl(): string
    {
        return route('filament.admin.resources.clients.index');
        
    }

    protected function mutateFormDataBeforeFill(array $data): array
    {
        $client = Person::with(['spouse', 'bankAccount'])->find($data['id']);

        if ($client) {
            $data = array_merge($data, $this->mapPersonData($client));
        }
        
        return $data;
    }

    protected function customDelete($record)
    {
            $person = Person::find($record->id);
            $this->detachRole($person, RolePersonEnum::CLIENT);

            return redirect()->route('filament.admin.resources.clients.index'); 
    }
}
