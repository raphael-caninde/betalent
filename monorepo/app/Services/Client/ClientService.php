<?php

namespace App\Services\Client;

use App\Enums\TicketGateway;
use App\Models\Client;
use App\Models\Person;
use App\Models\Wallet;
use App\Services\Asaas\AsaasServiceContract;
use App\Traits\ResponseJson;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Hash;

class ClientService implements ClientServiceContract
{
    use ResponseJson;

    private Person $model;
    private AsaasServiceContract $asaasService;

    public function __construct(
        Person $client,
        AsaasServiceContract $asaasServiceContract
    ) {
        $this->model = $client;
        $this->asaasService = $asaasServiceContract;
    }

    public function create(array $data): Model
    {
        $data['password'] = Hash::make(config('trail.client.password_default'));


        $modelCreated = $this->model->updateOrCreate(['cpf' => $data['cpf']],  $data);

        if (! empty($data['cpf']) && ! empty($data['birthdate'])) {
            $asaasData = [
                'client_id' => $modelCreated->id,
                'name' => $modelCreated->name,
                'email' => $modelCreated->email,
                'phone' => $data['phone'],
                'cpf' => preg_replace('/[^\dxX]/', '', $data['cpf']),
            ];

            $asaasResponse = $this->asaasService->getCustomerAsaas($asaasData);

            $hasWallet = Wallet::where('gateway', TicketGateway::asaas)
                ->where('gateway_id', $asaasResponse['id'])
                ->first();

            if (! $hasWallet) {
                $modelCreated->wallet()->create([
                    'gateway' => TicketGateway::asaas,
                    'gateway_id' => $asaasResponse['id'],
                    'cpf' => $data['cpf'],
                    'phone' => $data['phone'],
                    'birthdate' => $data['birthdate']
                ]);
            }
        }

        return $modelCreated;
    }
}
