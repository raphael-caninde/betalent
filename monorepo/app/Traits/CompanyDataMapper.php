<?php

namespace App\Traits;

use App\Models\Captur;
use App\Models\Company;
use App\Models\Person;
use Spatie\Permission\Models\Role;

trait CompanyDataMapper
{   

    /**
 * Mapeia os dados da empresa e seus relacionamentos (responsável, conta bancária e captadores)
 * para um array.
 *
 * @param Company $company A instância da empresa cujos dados serão mapeados.
 *
 * @return array Retorna um array contendo os dados mapeados da empresa e seus relacionamentos.
 */
    public function mapCompanyData(Company $company): array
    {
        $data = [];


            $data['cnpj'] = $company->cnpj; 
            $data['social_reason'] = $company->social_reason;
            $data['phone'] = $company->phone;
            $data['email'] = $company->email;
            $data['company_type'] = $company->company_type;
            $data['creci'] = $company->creci;
            $data['address_id'] = $company->address_id;

        if ($company->responsible) {
            $data['responsible_name'] = $company->responsible->name;
            $data['responsible_profession'] = $company->responsible->profession;
            $data['responsible_cpf'] = $company->responsible->cpf;
            $data['responsible_email'] = $company->responsible->email;
            $data['responsible_phone'] = $company->responsible->phone;
            $data['responsible_marital_status'] = $company->responsible->marital_status;
            $data['responsible_address_id'] = $company->responsible->address_id;
            $data['responsible_rg'] = $company->responsible->address_id;
        }

        if ($company->bankAccount) {
            $data['pix'] = $company->bankAccount->pix;
            $data['pix_type'] = $company->bankAccount->pix_type;
            $data['account_number'] = $company->bankAccount->account_number;
            $data['branch_number'] = $company->bankAccount->branch_number;
        }

        if ($company->capturs) {
            $data['capturs'] = $company->capturs->map(function ($captur) {
                $person = $captur->person;
                return [
                    'captur_name' => $person->name,
                    'captur_profession' => $person->profession,
                    'captur_cpf' => $person->cpf,
                    'captur_email' => $person->email,
                    'captur_phone' => $person->phone,
                    'captur_marital_status' => $person->marital_status,
                    'captur_address_id' => $person->address_id,
                    'captur_rg' => $person->rg,
                ];
            })->toArray();
        }

        return $data;
    }

    /**
 * Aplica os dados do formulário para atualizar ou criar registros no banco de dados
 * relacionados à empresa, incluindo o responsável, a conta bancária e os captadores (corretores).
 *
 * @param array $data Dados provenientes do formulário para preencher os campos da empresa e seus relacionamentos.
 * @param Company $company A instância da empresa para a qual os dados serão aplicados.
 * 
 * @return array Retorna os dados da empresa atualizados como um array.
 *
 * @throws \Exception Se algum erro ocorrer ao tentar salvar ou associar os dados aos modelos.
 */
    public function applyFormCompanyData(array $data, Company $company): array
    {
        if (!empty($data['responsible_name'])) {
            $responsible = $company->responsible()->updateOrCreate([], [
                'name' => $data['responsible_name'],
                'profession' => $data['responsible_profession'] ?? null,
                'cpf' => $data['responsible_cpf'],
                'email' => $data['responsible_email'],
                'phone' => $data['responsible_phone'],
                'marital_status' => $data['responsible_marital_status'],
                'address_id' => $data['responsible_address_id'],
                'rg' => $data['responsible_rg'],
                'created_by' => $data['created_by'],
            ]);

            $company->responsible()->associate($responsible);
        }
    
        if (!empty($data['pix'])) {
            $bankAccount = $company->bankAccount()->updateOrCreate([], [
                'pix' => $data['pix'],
                'pix_type' => $data['pix_type'] ?? null,
                'account_number' => $data['account_number'] ?? null,
                'branch_number' => $data['branch_number'] ?? null,
            ]);
    
            $company->bankAccount()->associate($bankAccount);
        }
    
        if (!empty($data['capturs']) && is_array($data['capturs'])) {
            foreach ($data['capturs'] as $capturData) {
                $person = Person::updateOrCreate(
                    ['cpf' => $capturData['captur_cpf']],
                    [
                        'name' => $capturData['captur_name'],
                        'profession' => $capturData['captur_profession'],
                        'cpf' => $capturData['captur_cpf'],
                        'rg' => $capturData['captur_rg'],
                        'email' => $capturData['captur_email'],
                        'phone' => $capturData['captur_phone'],
                        'marital_status' => $capturData['captur_marital_status'],
                        'address_id' => $capturData['captur_address_id'],
                        'created_by' => $data['created_by'],
                    ]
                );

                $role = Role::where('name', 'Capturs')->first();
                    if ($role) {
                        $person->roles()->syncWithoutDetaching([$role->id]);
                    }
    
                Captur::updateOrCreate(
                    ['people_id' => $person->id, 'company_id' => $company->id],
                    [
                        'creci' => $capturData['captur_creci']?? null,
                        'people_id' => $person->id,
                        'company_id' => $company->id,
                        'created_by' => $data['created_by'],
                    ]
                );
            }
        }
        
        return $company->toArray();
    }
    
}
