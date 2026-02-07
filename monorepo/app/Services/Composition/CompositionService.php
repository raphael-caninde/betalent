<?php

namespace App\Services\Composition;

use App\Models\Composition;
use App\Models\Person;
use App\Models\Company;
use App\Models\CompositionTrail;
use Illuminate\Support\Facades\Log;

class CompositionService
{
    public function createCompositionsFromTrail(array $data, int $trailId): array
    {
        if (isset($data[0]) && is_array($data[0])) {
            $data = $data[0];
        }

        $compositions = [];
        
        if (!empty($data['seller_id']) && is_array($data['seller_id'])) {
            foreach ($data['seller_id'] as $sellerId) {
                $person = Person::find($sellerId);
                if ($person) {
                    $composition = $this->createCompositionFromPerson($person, 'seller');
                    $compositions[] = $composition;
                    
                    $this->createCompositionTrail(
                        $composition->id, 
                        $trailId, 
                        floatval($data['seller_value'] ?? 0)
                    );
                }
            }
        }

        if (!empty($data['agency_commission_repeater']) && is_array($data['agency_commission_repeater'])) {
            foreach ($data['agency_commission_repeater'] as $item) {
                $entity = $this->getEntityFromRepeaterItem($item);
                if ($entity) {
                    $composition = $this->createCompositionFromEntity($entity);
                    $compositions[] = $composition;
                    
                    $this->createCompositionTrail(
                        $composition->id, 
                        $trailId, 
                        floatval($item['agency_commission'] ?? 0)
                    );
                }
            }
        }
        
        if (!empty($data['customer_service_commission_repeater']) && is_array($data['customer_service_commission_repeater'])) {
            foreach ($data['customer_service_commission_repeater'] as $item) {
                $entity = $this->getEntityFromRepeaterItem($item);
                if ($entity) {
                    $composition = $this->createCompositionFromEntity($entity);
                    $compositions[] = $composition;

                    $this->createCompositionTrail(
                        $composition->id, 
                        $trailId, 
                        floatval($item['customer_service_commission'] ?? 0)
                    );
                }
            }
        }
        
        return $compositions;
    }

    private function getEntityFromRepeaterItem(array $item)
    {
        // normalize keys
        $entityType = $item['entity_type'] ?? $item['entityType'];
        
        if ($entityType === 'company') {
            $companyId = $item['company_id'] ?? $item['entityId'];
            if (!empty($companyId)) {
                return Company::find($companyId);
            }
        } elseif ($entityType === 'person') {
            $personId = $item['real_estate_id'] ?? $item['entityId'] ?? $item['entity_id'];
            if (!empty($personId)) {
                try {
                    return Person::findOrFail($personId);
                } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
                    Log::error('Person not found', [
                        'personId' => $personId,
                        'item' => $item,
                        'error' => $e->getMessage(),
                    ]);
                    return null;
                }
            }
        }
        
        return null;
    }
    
    private function createCompositionFromEntity($entity): Composition
    {
        if ($entity instanceof Person) {
            return $this->createCompositionFromPerson($entity, 'real_state_broker');
        } else {
            return $this->createCompositionFromCompany($entity);
        }
    }
    
    private function createCompositionFromPerson(Person $person, string $type): Composition
    {
        $transferData = null;
        
        if ($person->bankAccount) {
            $transferData = [
                'pix' => $person->bankAccount->pix,
                'pix_type' => $person->bankAccount->pix_type,
                'account_number' => $person->bankAccount->account_number,
                'branch_number' => $person->bankAccount->branch_number,
            ];
        }
        
        $compositionData = [
            'name' => $person->name,
            'cpf' => $person->cpf,
            'email' => $person->email,
            'phone' => $person->phone,
            'type' => $type,
            'transfer_type' => 'pix',
            'transfer_data' => $transferData,
        ];
        
        if ($type === 'seller') {
            $compositionData['seller_id'] = $person->id;
        } else if ($type === 'real_state_broker') {
            $compositionData['real_estate_id'] = $person->id;
        }
        
        return Composition::create($compositionData);
    }
    
    private function createCompositionFromCompany(Company $company): Composition
    {
        $type = 'real_state_office';
        $document = $company->cnpj;
        $documentField = 'cpf';
        
        $cleanDocument = preg_replace('/[^0-9]/', '', $document);
        
        if (!empty($cleanDocument)) {
            if (strlen($cleanDocument) === 14) {
                $type = 'real_state_office';
                $documentField = 'cpf';
            } elseif (strlen($cleanDocument) === 11) {
                $type = 'real_state_broker';
                $documentField = 'cpf';
            }
        }
        
        $transferData = null;
        
        if ($company->bankAccount) {
            $transferData = [
                'pix' => $company->bankAccount->pix,
                'pix_type' => $company->bankAccount->pix_type,
                'account_number' => $company->bankAccount->account_number,
                'branch_number' => $company->bankAccount->branch_number,
            ];
        }
        
        $compositionData = [
            'name' => $company->fantasy_name ?: $company->social_reason,
            'email' => $company->email,
            'phone' => $company->phone,
            'type' => $type,
            'transfer_type' => 'pix',
            'transfer_data' => $transferData,
            'company_id' => $company->id,
        ];
        
        $compositionData[$documentField] = $document;
        
        return Composition::create($compositionData);
    }
    
    private function createCompositionTrail(int $compositionId, int $trailId, float $monthlyValue): CompositionTrail
    {
        return CompositionTrail::create([
            'composition_id' => $compositionId,
            'trail_id' => $trailId,
            'monthly_value' => $monthlyValue,
        ]);
    }
    
    private function calculateCompanyMonthlyValue(array $data, int $companyId): float
    {
        $monthlyValue = 0;
        
        if (!empty($data['agency_commission_repeater'])) {
            foreach ($data['agency_commission_repeater'] as $item) {
                if (isset($item['company_id']) && $item['company_id'] == $companyId && isset($item['agency_commission'])) {
                    $monthlyValue += floatval($item['agency_commission']);
                }
            }
        }
        
        if (!empty($data['customer_service_commission_repeater'])) {
            foreach ($data['customer_service_commission_repeater'] as $item) {
                if (isset($item['company_id']) && $item['company_id'] == $companyId && isset($item['customer_service_commission'])) {
                    $monthlyValue += floatval($item['customer_service_commission']);
                }
            }
        }
        
        if (!empty($data['overviewData']['agency_commissions'])) {
            foreach ($data['overviewData']['agency_commissions'] as $commission) {
                if (isset($commission['company_id']) && $commission['company_id'] == $companyId) {
                    $monthlyValue += floatval($commission['commission'] ?? 0);
                }
            }
        }
        
        if (!empty($data['overviewData']['customer_service_commissions'])) {
            foreach ($data['overviewData']['customer_service_commissions'] as $commission) {
                if (isset($commission['company_id']) && $commission['company_id'] == $companyId) {
                    $monthlyValue += floatval($commission['commission'] ?? 0);
                }
            }
        }
        
        return $monthlyValue;
    }

}

