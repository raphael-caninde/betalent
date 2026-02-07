<?php

use App\Http\Middleware\{AdminAcess, CheckSubscriptionOrTrial, DriveAccess};
use App\Http\Middleware\{VerifyWebhookToken};
use App\Jobs\Features\Whatsapp\AppointmentNotifications\Confirmations\SendPendingAppointmentConfirmationsJob;
use App\Jobs\Features\Whatsapp\AppointmentNotifications\StartingSoon\SendTenMinuteRemindersJob;
use App\Jobs\Tools\AuraCalendar\GenerateAppointmentConfirmationJob;
use Illuminate\Console\Scheduling\Schedule;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\{Exceptions, Middleware};
use Illuminate\Support\Facades\Log;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__ . '/../routes/web.php',
        api: __DIR__ . '/../routes/api.php',
        commands: __DIR__ . '/../routes/console.php',
        channels: __DIR__ . '/../routes/channels.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware) {
        $middleware->validateCsrfTokens([
            'webhook',
            'stripe/*',
        ]);

        $middleware->web(append: [
            \App\Http\Middleware\HandleInertiaRequests::class,
            \Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets::class,
        ]);

        $middleware->alias([
            'admin'              => AdminAcess::class,
            'verifyWebhookToken' => VerifyWebhookToken::class,
            'drive.access'       => DriveAccess::class,
            'subscription.check' => CheckSubscriptionOrTrial::class,
        ]);
    })
    ->withSchedule(function (Schedule $schedule) {
        $schedule->job(new SendPendingAppointmentConfirmationsJob)
            ->name('send-pending-appointment-confirmations')
            ->everyMinute()
            ->onFailure(function () {
                Log::channel('job')->error('Falha no envio de notificações de agendamentos pendentes');
            });

        $schedule->job(new SendTenMinuteRemindersJob)
            ->name('send-ten-minute-reminders')
            ->everyMinute()
            ->onFailure(function () {
                Log::channel('job')->error('Falha no envio de lembretes do tipo "Faltam 10 minutos"');
            });

        $schedule->job(new GenerateAppointmentConfirmationJob)
            ->name('generate-appointment-confirmations')
            ->monthlyOn(27, '17:00')
            ->onFailure(function () {
                Log::channel('job')->error('Falha no erro de geração das confirmações de presença');
            });
    })
    ->withExceptions(function (Exceptions $exceptions) {
        // Configurações personalizadas de exceções
    })->create();
