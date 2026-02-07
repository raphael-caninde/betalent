<?php

namespace App\Providers;

use App\Services\Asaas\AsaasService;
use App\Services\Asaas\AsaasServiceContract;
use App\Services\Client\ClientService;
use App\Services\Client\ClientServiceContract;
use App\Services\Enterprise\EnterpriseService;
use App\Services\Enterprise\EnterpriseServiceContract;
use App\Services\Payment\PaymentService;
use App\Services\Payment\PaymentServiceContract;
use App\Services\Trail\TrailService;
use App\Services\Trail\TrailServiceContract;
use App\Services\Transfer\TransferService;
use App\Services\Transfer\TransferServiceContract;
use Illuminate\Contracts\Support\DeferrableProvider;
use Illuminate\Support\ServiceProvider;

class ServicesServiceProvider extends ServiceProvider implements DeferrableProvider
{
    /**
     * Register the application services.
     *
     * @return void
     */
    public function register()
    {
        $this->app->bind(AsaasServiceContract::class, AsaasService::class);
        $this->app->bind(TrailServiceContract::class, TrailService::class);
        $this->app->bind(PaymentServiceContract::class, PaymentService::class);
        $this->app->bind(TransferServiceContract::class, TransferService::class);
        $this->app->bind(EnterpriseServiceContract::class, EnterpriseService::class);
        $this->app->bind(ClientServiceContract::class, ClientService::class);
    }

    /**
     * @return array
     */
    public function provides(): array
    {
        return [
            AsaasServiceContract::class,
            TrailServiceContract::class,
            PaymentServiceContract::class,
            TransferServiceContract::class,
            EnterpriseServiceContract::class,
            ClientServiceContract::class,
        ];
    }
}
