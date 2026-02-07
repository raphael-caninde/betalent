<?php

namespace App\Providers;

use App\Repositories\CompositionRepository;
use App\Repositories\Contracts\CompositionContractRepository;
use App\Services\PropertySimulator\PropertyService;
use App\Services\PropertySimulator\PropertyServiceContract;
use App\Services\RDStation\RDStationClientService;
use App\Services\RDStation\RDStationClientServiceContract;
use App\Services\RDStation\RDStationService;
use App\Services\RDStation\RDStationServiceContract;
use App\Services\TrailSimulator\TrailSimulatorService;
use App\Services\TrailSimulator\TrailSimulatorServiceContract;
use Illuminate\Support\Facades\App;
use Illuminate\Support\ServiceProvider;
use Spatie\CpuLoadHealthCheck\CpuLoadCheck;
use Spatie\Health\Checks\Checks\CacheCheck;
use Spatie\Health\Checks\Checks\DatabaseCheck;
use Spatie\Health\Checks\Checks\DebugModeCheck;
use Spatie\Health\Checks\Checks\EnvironmentCheck;
use Spatie\Health\Checks\Checks\HorizonCheck;
use Spatie\Health\Checks\Checks\ScheduleCheck;
use Spatie\Health\Checks\Checks\UsedDiskSpaceCheck;
use Spatie\Health\Facades\Health;
use Illuminate\Support\Facades\URL;

class AppServiceProvider extends ServiceProvider
{
    public array $bindings = [
        TrailSimulatorServiceContract::class => TrailSimulatorService::class,
        PropertyServiceContract::class => PropertyService::class,
        RDStationClientServiceContract::class => RDStationClientService::class,
        RDStationServiceContract::class => RDStationService::class,
        CompositionContractRepository::class => CompositionRepository::class
    ];

    /**
     * Register any application services.
     *
     * @return void
     */
    public function register()
    {
        Health::checks([
            CacheCheck::new(),
            CpuLoadCheck::new()
                ->failWhenLoadIsHigherInTheLast5Minutes(2.0)
                ->failWhenLoadIsHigherInTheLast15Minutes(1.5),
            DatabaseCheck::new(),
            DebugModeCheck::new(),
            EnvironmentCheck::new(),
            HorizonCheck::new(),
            UsedDiskSpaceCheck::new()
                ->warnWhenUsedSpaceIsAbovePercentage(70)
                ->failWhenUsedSpaceIsAbovePercentage(90),
            //RedisCheck::new(),
            ScheduleCheck::new(),
        ]);
    }

    /**
     * Bootstrap any application services.
     *
     * @return void
     */
    public function boot()
    {
        if (App::environment('production') || App::environment('stage')) {
            $this->app['request']->server->set('HTTPS', 'on');
            URL::forceScheme('https');
        }
    }
}
