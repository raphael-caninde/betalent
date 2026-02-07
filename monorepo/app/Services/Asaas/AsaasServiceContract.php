<?php

namespace App\Services\Asaas;

use GuzzleHttp\Promise\PromiseInterface;
use Illuminate\Http\Client\Response;

interface AsaasServiceContract
{
    /**
     * @param array $data
     * @return mixed
     */
    public function getCustomerAsaas(array $data): mixed;

    /**
     * @param $customerId
     * @param $value
     * @param $billingType
     * @return PromiseInterface|Response
     */
    public function createAsaasPayment($customerId, $value, $billingType, $dueDate): PromiseInterface|Response;

    public function createAsaasCustomer(array $data): array;

    /**
     * @param $customerId
     * @param $value
     * @param $installmentCount
     * @return PromiseInterface|Response
     */
    public function createInstallmentAsaasPayment($customerId, $value, $installmentCount): PromiseInterface|Response;

    /**
     * @param array $data
     * @return PromiseInterface|Response
     */
    public function createAsaasTransfer(array $data): PromiseInterface|Response;

    /**
     * @param string $paymentId
     * @return PromiseInterface|Response
     */
    public function getAsaasPayment(string $paymentId): PromiseInterface|Response;


    /**
     * @return mixed
     */
    public function getBalance(): mixed;

    /**
     * @param string $asaasId
     * @return mixed
     */
    public function getAsaasTransfer(string $asaasId): mixed;


    /**
     * @param array $data
     * @return PromiseInterface|Response
     */
    public function createAsaasAccount(array $data): PromiseInterface|Response;
}
