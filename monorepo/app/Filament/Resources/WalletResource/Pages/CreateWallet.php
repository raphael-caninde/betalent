<?php

namespace App\Filament\Resources\WalletResource\Pages;

use App\Filament\Resources\WalletResource;
use App\Models\Client;
use App\Services\Asaas\AsaasServiceContract;
use Filament\Actions;
use Filament\Resources\Pages\CreateRecord;
use Illuminate\Support\Str;

class CreateWallet extends CreateRecord
{
    protected static string $resource = WalletResource::class;

    /**
     * @return string
     */
    protected function getRedirectUrl(): string
    {
        return route('filament.admin.resources.wallets.index');
    }

    protected function mutateFormDataBeforeCreate(array $data): array
    {
        $client = Client::find($data['client_id']);
        $asaasData = [
            'client_id' => $client->id,
            'name' => $client->name,
            'email' => $client->email,
            'phone' => $data['phone'],
            'cpf' => preg_replace('/[^\dxX]/', '', $data['cpf']),
        ];
        $asaasResponse = app()->make(AsaasServiceContract::class)->getCustomerAsaas($asaasData);

        $data['gateway_id'] = $asaasResponse['id'];
        $data['gateway'] = 'asaas';

        return parent::mutateFormDataBeforeCreate($data);

    }
}
