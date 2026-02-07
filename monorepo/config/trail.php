<?php

return [
    'client' => [
        'password_default' => env('CLIENT_PASSWORD_DEFAULT', 'minhatrilha'),
    ],

    'parameters' => [
        'monthly_adjustments' => 0.0042,
        'percentage_entry_value' => 0.2,
        'trail_tax_value' => 296.00,
        'default_percentage_commission' => 0.06
    ],

    'notifications' => [
        'new_client_alert' => env('SLACK_NOTIFICATION_NEW_CLIENT')
    ],

    'trail_data' => [
        'cnpj' => '51.291.976/0001-00'
    ],

    'payment_gateway' => [
        'interest' => [
            'value' => 1
        ],
        'fine' => [
            'value' => 10,
            'type' => 'PERCENTAGE'
        ],
    ]

];
