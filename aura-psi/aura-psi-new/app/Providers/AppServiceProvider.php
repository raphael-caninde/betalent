<?php

namespace App\Providers;

use App\Enums\UserRoleEnum;
use App\Services\Frequencies\{FrequencieService, FrequenciesServiceInterface};
use App\Services\LifeClock\{LifeClockService, LifeClockServiceInterface};
use App\Services\MedicalRecord\{MedicalRecordService, MedicalRecordServiceInterface};
use App\Services\Patients\PatientService;
use App\Services\Patients\{PatientServiceInterface};
use App\Services\Render\RenderDriveService;
use App\Services\Tools\Appointment\{AppointmentService, AppointmentServiceInterface};
use App\Services\Tools\Finance\{FinanceService, FinanceServiceInterface};
use App\Services\Tools\GoogleCalendar\{CalendarService, CalendarServiceInterface};
use App\Services\Tools\{
    Notification\NotificationService,
    Notification\NotificationServiceInterface,
    ToolService,
    ToolServiceInterface
};
use App\Services\Tools\AuraCalendar\Events\CalendarEventService as AuraCalendarEventService;
use App\Services\Tools\AuraCalendar\Events\CalendarEventServiceInterface as AuraCalendarEventServiceInterface;
use App\Services\User\{UserService, UserServiceInterface};
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\ServiceProvider;
use Opcodes\LogViewer\Facades\LogViewer;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Facades\App;
use Illuminate\Support\Facades\URL;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        $this->app->bind(ToolServiceInterface::class, ToolService::class);
        $this->app->bind(UserServiceInterface::class, UserService::class);
        $this->app->bind(PatientServiceInterface::class, PatientService::class);
        $this->app->bind(AppointmentServiceInterface::class, AppointmentService::class);
        $this->app->bind(LifeClockServiceInterface::class, LifeClockService::class);
        $this->app->bind(FinanceServiceInterface::class, FinanceService::class);
        $this->app->bind(NotificationServiceInterface::class, NotificationService::class);
        $this->app->bind(FrequenciesServiceInterface::class, FrequencieService::class);
        $this->app->bind(MedicalRecordServiceInterface::class, MedicalRecordService::class);
        // Registra o CalendarService (Google Calendar) com o usuário autenticado
        $this->app->bind(CalendarServiceInterface::class, CalendarService::class);
        $this->app->bind(AuraCalendarEventServiceInterface::class, AuraCalendarEventService::class);
        $this->app->singleton(RenderDriveService::class);
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        if (App::environment('production') || App::environment('stage')) {
            $this->app['request']->server->set('HTTPS', 'on');
            URL::forceScheme('https');
        }

        Model::unguard();
        Model::preventLazyLoading(!app()->isProduction());
        // Auth::loginUsingId(1);

        $this->authorizeLogViewer();

        RateLimiter::for('ddd', function (Request $request) {
            // 30 por minuto por IP
            return \Illuminate\Cache\RateLimiting\Limit::perMinute(30)->by($request->ip());
        });
    }

    private function authorizeLogViewer(): void
    {
        LogViewer::auth(function ($request) {
            if (!$request->user()) return false;
            if ($request->user()->role === UserRoleEnum::ADMIN) return true;
        });
    }
}
