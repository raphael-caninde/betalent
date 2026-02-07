<?php

return [

    'staff' => [
        [
            'name'   => 'Samuel',
            'email'  => 'samuelsennevasc@gmail.com',
            'phone'  => '5543988371337',
            'notify' => true,
        ],
    ],

    'pix' => [
        'pixKey'       => env('PIX_KEY'),
        'pixRandomKey' => env('PIX_RANDOM_KEY'),
    ],

    'IA' => [
        'deepseek-apiKey' => env('DEEPSEEK_API_KEY') ?? 'sk-5c641d6268224484802524de3ccf02f1',
    ],

    // PLANO PADRÃO DO STRIPE
    'plans' => [
        [
            'name'       => 'Agilidade',
            'product_id' => env('STRIPE_DEFAULT_PRODUCT_ID'),
            'features'   => [
                'Integração com o Google Agenda.',
                'Financeiro.',
                'Confirmações de presença e cobranças de pagamentos automáticas para os pacientes.',
                'Drive de documentos protegido por senha e criptografia de ponta.',
            ],
            'monthly' => [
                'price'    => env('STRIPE_DEFAULT_MONTHLY_PRICE'),
                'price_id' => env('STRIPE_DEFAULT_MONTHLY_PRICE_ID'),
            ],
            'yearly' => [
                'price'    => env('STRIPE_DEFAULT_YEARLY_PRICE'),
                'price_id' => env('STRIPE_DEFAULT_YEARLY_PRICE_ID'),
            ],
            // 'premium' => false,
            'active' => true,
            // 'popular' => false,
        ],
    ],

    'trial_days' => env('STRIPE_DAYS_OF_FREE_TRIAL', 8),

    'whatsapp' => [
        'phone' => env('WHATSAPP_AURAPSI_PHONE_NUMBER'),
    ]
];
