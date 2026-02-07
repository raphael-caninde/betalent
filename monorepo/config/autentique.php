<?php

return [
    'url' => env('AUTENTIQUE_URL', 'https://api.autentique.com.br/v2/graphql'),
    'api_token' => env('AUTENTIQUE_API_TOKEN') ?: throw new \RuntimeException('AUTENTIQUE_API_TOKEN is not set'),
    'dev_mode' => env('AUTENTIQUE_DEV_MODE', false),
];


