<?php

namespace App\Console;

use Illuminate\Console\Scheduling\Schedule;
use Illuminate\Foundation\Console\Kernel as ConsoleKernel;

class Kernel extends ConsoleKernel
{
    /**
     * Define the application's command schedule.
     */
    protected function schedule(Schedule $schedule): void
    {
        // Renovar webhooks do Google Calendar diariamente
        $schedule->command('google:renew-webhooks')->monthly()->at('03:00')->runInBackground();

        // // Testing notifications
        // $schedule->command('reminders:process')->name('process-reminders')->everyTwoMinutes()->withoutOverlapping(300);
    }

    /**
     * Register the commands for the application.
     */
    protected function commands(): void
    {
        $this->load(__DIR__ . '/Commands');

        require base_path('routes/console.php');
    }
}
