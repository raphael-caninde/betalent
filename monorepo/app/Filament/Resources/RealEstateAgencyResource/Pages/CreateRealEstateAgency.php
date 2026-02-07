<?php

namespace App\Filament\Resources\RealEstateAgencyResource\Pages;

use App\Enums\PropertyStatusEnum;
use App\Enums\RealEstateAgencyStatusEnum;
use App\Filament\Resources\RealEstateAgencyResource;
use App\Models\Property;
use App\Models\RealEstateAgency;
use Filament\Resources\Pages\CreateRecord;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;

class CreateRealEstateAgency extends CreateRecord
{
    protected static string $resource = RealEstateAgencyResource::class;

    protected function handleRecordCreation(array $data): Model
    {
        return DB::transaction(function () use ($data) {
            try {

              $realEstateAgency =   RealEstateAgency::create([
                'captur_id' =>  $data['captur_id'],
                'enterprise_id' =>  $data['enterprise_id'],
                'property_id' =>  $data['property_id'],
                'company_id' =>  $data['company_id'],
                "status" => RealEstateAgencyStatusEnum::PENDING,
                'created_by' => auth()->user()->id,
              ]);
 

                return $realEstateAgency ; 
            } catch (\Exception $err) {
                DB::rollBack();
                throw $err;
            }
        });
    }

    public function createProperty(array $data): Property
    {
        return DB::transaction(function () use ($data) {
            try {
                return Property::create(attributes: [
                            "enterprise_id" => $data['enterprise_id'],
                            "company_id" => $data['company_id'],
                            "created_by" => auth('web')->user()->id,
                            "unit_number" => $data["unit_number"],
                            "name" => $data["name"],
                            "captur_id" => $data['captur_id'],
                            "value" => $data["value"],
                            "square_meter" => $data["square_meter"],
                            "floor" => $data["floor"],
                            "bedroom_number" => $data["bedroom_number"],
                            "parking_number" => $data["parking_number"],
                            "suites_number" => $data["suites_number"],
                            "registration_number" => $data["registration_number"],
                            "water_register" => $data["water_register"],
                            "solar_position" => $data["solar_position"],
                            "status" => PropertyStatusEnum::PENDING,
                            "condominium_manager" => $data['condominium_manager'], 
                            "type" => $data['type']
                        ]);

        } catch (\Exception $err) {
            DB::rollBack();
            throw $err;
        }
        });
    }
    protected function getRedirectUrl(): string
    {
        return route('filament.admin.resources.real-estate-agencies.index');

    }

}
