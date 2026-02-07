<?php

return [
    'asaas' => [
        'uri_api' => env('ASAAS_URI_API', 'https://sandbox.asaas.com/'),
        'uri_api_transfer' => env('ASAAS_URI_API_TRANSFER', 'https://sandbox.asaas.com'),
        'time_out' => env('ASAAS_TIME_OUT', 5),
        'token' => env('ASAAS_TOKEN', '123123'),
        'webhook_token' => env('ASAAS_WEBHOOK_TOKEN', '123123'),
        'deposit_fee_amount' => 1.99,
        'withdraw_fee_amount' => 5,
        'sandbox_pix_type' => env('ASAAS_SANDBOX_PIX_TYPE', 'EVP'),
        'sandbox_pix_key' => env('ASAAS_SANDBOX_PIX_KEY', 'e8755000-1a2a-4109-a077-581b197efb00'),
    ],
];
