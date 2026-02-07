<?php

namespace App\Services\Asaas;

use Carbon\Carbon;
use GuzzleHttp\Promise\PromiseInterface;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Log;

class AsaasService implements AsaasServiceContract
{
    protected AsaasClientServiceContract $asaasClientService;

    public function __construct(AsaasClientServiceContract $asaasClientServiceContract)
    {
        $this->asaasClientService = $asaasClientServiceContract;
    }

    /**
     * @param array $data
     * @return mixed
     */
    public function getCustomerAsaas(array $data): mixed
    {
        $customer = $this->asaasClientService->get('/v3/customers?cpfCnpj=' . $data['cpf']);

        if (empty($customer->json('data'))) {
            $this->asaasClientService->post('/v3/customers', [
                'name' => $data['name'],
                'email' => $data['email'],
                'mobilePhone' => $data['phone'] ?? '',
                'address' => $data['address'] ?? '',
                'cpfCnpj' => $data['cpf'],
                'externalReference' =>  "client | " . $data['client_id'],
                'notificationDisabled' => false
            ]);
            $customer = $this->asaasClientService->get('/v3/customers?cpfCnpj=' . $data['cpf']);
        }
        return $customer->json('data')[0] ?? null;
    }

    public function createAsaasCustomer(array $data): array
    {

        $clientType = $data['client_type'] ?? 'client';

        try{
            $response = $this->asaasClientService->post('/v3/customers', [
                'name' => $data['name'],
                'email' => $data['email'],
                'mobilePhone' => $data['phone'] ?? '',
                'address' => $data['address'] ?? '',
                'cpfCnpj' => $data['cpf'],
                'externalReference' =>  $clientType . " | " . $data['client_id'],
                'notificationDisabled' => false
            ]);

            if ($response->successful()) {
                return $response->json() ?: [];
            }

            return json_decode($response, true);
        } catch (\Exception $e) {
            Log::error('error @ create AsaasCustomer', [
                $e->getMessage(),
                'data' => $data
            ]);
            return [];
        }
        return ['error' => true, 'message' => $e->getMessage()];
    }

    /**
     * @param string $paymentId
     * @return PromiseInterface|Response
     */

    public function getAsaasPayment($paymentId): PromiseInterface|Response
    {
        return $this->asaasClientService->get('/v3/payments/'. $paymentId);
    }

    /**
     * @param $customerId
     * @param $value
     * @param $billingType
     * @return PromiseInterface|Response
     */
    public function createAsaasPayment($customerId, $value, $billingType, $dueDate): PromiseInterface|Response
    {
        return $this->asaasClientService->post('/v3/payments', [
            'customer' => $customerId,
            'billingType' => $billingType,
            'value' => $value,
            'dueDate' => $dueDate,
            'interest' => config('trail.payment_gateway.interest'),
            'fine' => config('trail.payment_gateway.fine'),
            'description' => 'Boleto/Pix de deposito na carteira da Trilha',
        ]);
    }

    /**
     * @param $customerId
     * @param $value
     * @param $installmentCount
     * @return PromiseInterface|Response
     */
    public function createInstallmentAsaasPayment($customerId, $value, $installmentCount): PromiseInterface|Response
    {
        return $this->asaasClientService->post('/v3/payments', [
            'customer' => $customerId,
            'billingType' => 'CREDIT_CARD',
            'installmentCount' => $installmentCount,
            'totalValue' => $value,
            'dueDate' => Carbon::now()->addDays('1')->format('Y-m-d'),
            'description' => 'Boleto de deposito na carteira da Trilha',
        ]);
    }

    /**
     * @param array $data
     * @return PromiseInterface|Response
     */
    public function createAsaasTransfer(array $data): PromiseInterface|Response
    {
        return $this->asaasClientService->transfer('/v3/transfers', [
            "value" => $data['value'],
            "pixAddressKeyType" => strtoupper($data['pix_type']),
            "pixAddressKey" => trim($data['key_pix_transfer']),
            "scheduleDate" => null,
            "description" => "Trilha, pagamento do apartamento: " . $data['property_name']
        ]);
    }

    /**
     * @return mixed
     */
    public function getBalance(): mixed
    {
        return $this->asaasClientService->get('/v3/finance/getCurrentBalance')
            ->json('totalBalance');
    }

    /**
     * @param string $asaasId
     * @return mixed
     */
    public function getAsaasTransfer(string $asaasId): mixed
    {
        return $this->asaasClientService->get('/v3/transfers/' . $asaasId);
    }

    /**
     * @param array $data
     * @return PromiseInterface|Response
     */
    public function createAsaasAccount(array $data): PromiseInterface|Response
    {
        return $this->asaasClientService->post('/v3/accounts', $data);
    }
}
