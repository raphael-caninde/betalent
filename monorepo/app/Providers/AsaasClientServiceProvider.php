<?php

namespace App\Providers;

use App\Services\Asaas\AsaasClientService;
use App\Services\Asaas\AsaasClientServiceContract;
use Illuminate\Support\ServiceProvider;

class AsaasClientServiceProvider extends ServiceProvider
{
    /**
     * Register services.
     *
     * @return void
     */
    public function register()
    {
        $this->app->bind(AsaasClientServiceContract::class, AsaasClientService::class);
    }
}
