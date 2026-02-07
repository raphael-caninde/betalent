<?php

namespace App\Services\Payment;

use GuzzleHttp\Promise\PromiseInterface;
use Illuminate\Http\Client\Response;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

interface PaymentServiceContract
{
    /**
     * @param $customerId
     * @param $value
     * @param $billingType
     * @return PromiseInterface|Response
     */
    public function createAsaasPayment($customerId, $value, $billingType): PromiseInterface|Response;


    /**
     * @param Request $data
     * @return JsonResponse
     */
    public function verifyPaymentAsaas(Request $data): JsonResponse;
}
