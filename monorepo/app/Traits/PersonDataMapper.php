<?php

namespace App\Traits;

use App\Models\Captur;
use App\Models\Person;
use Spatie\Permission\Models\Role;

trait PersonDataMapper
{

     /**
 * Mapeia os dados de uma pessoa e seus relacionamentos (Cônjuge e  conta bancária)
 * para um array.
 *
 * @param Person $person A instância da empresa cujos dados serão mapeados.
 *
 * @return array Retorna um array contendo os dados mapeados de uma pessoa  e seus relacionamentos.
 */
    public function mappersonData(Person $person): array
    {
        $data = [];

        $captur = Captur::where('people_id', $person->id)->first();

        $data = array_merge([
            'cpf' => $person->cpf,
            'name' => $person->name,
            'phone' => $person->phone,
            'email' => $person->email,
            'marital_status' => $person->marital_status,
            'profession' => $person->profession,
            'birthdate' => $person->birthdate,
            'address_id' => $person->address_id,
            'status' => $person->status,
            'rg' => $person->rg,
            'company_id' => $captur->company_id ?? null,
            'spouse_section_visible' => in_array($person->marital_status->value ?? null, ['married', 'stable union']) ? true : false,
        ]); 


        if (!empty($person->spouse)) {
            $data = array_merge($data, [
                'spouse_name' => $person->spouse->name,
                'spouse_profession' => $person->spouse->profession,
                'spouse_cpf' => $person->spouse->cpf,
                'spouse_rg' => $person->spouse->rg,
                'spouse_email' => $person->spouse->email,
                'spouse_phone' => $person->spouse->phone,
                'spouse_marital_status' => $person->spouse->marital_status,
                'spouse_address_id' => $person->spouse->address_id,
            ]);
        }

        if(!empty($person->bankAccount)){

            $data = array_merge($data, [
                'pix' => $person->bankAccount->pix,
                'pix_type' => $person->bankAccount->pix_type,
                'account_number' => $person->bankAccount->account_number,
                'branch_number' => $person->bankAccount->branch_number,
            ]);

        }
        
        return $data;
    }

    /**
 * Aplica os dados do formulário para atualizar ou criar registros no banco de dados
 * relacionados  a uma pessoa, incluindo o cônjuge, a conta bancária.
 *
 * @param array $data Dados provenientes do formulário para preencher os campos de uma pessoa e seus relacionamentos.
 * @param Person $person A instância da empresa para a qual os dados serão aplicados.
 * 
 * @return array Retorna os dados da empresa atualizados como um array.
 *
 * @throws \Exception Se algum erro ocorrer ao tentar salvar ou associar os dados aos modelos.
 */
    
    public function applyFormPersonData(array $data, Person $person): array
    {

        if (!empty($data['spouse_name'])) { 
            $spouseData = [
                'name' => $data['spouse_name'],
                'profession' => $data['spouse_profession'],
                'cpf' => $data['spouse_cpf'],
                'rg' => $data['spouse_rg'],
                'email' => $data['spouse_email'],
                'phone' => $data['spouse_phone'],
                'marital_status' => $data['spouse_marital_status'],
                'address_id' => $data['spouse_address_id'] ?? $data['address_id'],
                'created_by' => $data['created_by'],
            ];
        
            if (!empty($data['seller_spouse_id'])) {
                $spouseData['spouse_id'] = $data['seller_spouse_id'];
            }
        
            $spouse = $person->spouse()->updateOrCreate([], $spouseData);

            $roleId = Role::where('name', 'Spouse')->value('id');
           
            if ($roleId) {
                $spouse->roles()->syncWithoutDetaching([$roleId]);
            }

            $person->spouse()->associate($spouse);

        }

    
        if (!empty($data['pix'])) {
        $bankAccount =  $person->bankAccount()->updateOrCreate([], [
                'pix' => $data['pix'],
                'pix_type' => $data['pix_type'],
                'account_number' => $data['account_number'],
                'branch_number' => $data['branch_number'],
            ]);

            $person->bankAccount()->associate( $bankAccount);

        }   

        if (!empty($data['person_role'])) {
        
            $roleNames = is_array($data['person_role']) ? $data['person_role'] : [$data['person_role']];
        
            $roleIds = Role::whereIn('name', $roleNames)->pluck('id')->toArray();

            $person->roles()->syncWithoutDetaching($roleIds);

        }

        return $person->toArray();

    }
}
