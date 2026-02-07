<?php

namespace App\Console\Commands;

use App\Jobs\{CheckAppointmentRemindersJob, CheckPaymentRemindersJob};
use Carbon\Carbon;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Log;

class ProcessRemindersCommand extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'reminders:process {--async : Execute jobs asynchronously in queue}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Processa lembretes de pagamento e consultas';

    /**
     * Execute the console command.
     */
    public function handle(): int
    {
        $startTime = Carbon::now();
        $async     = $this->option('async');

        try {
            // if ($async) {
            // CheckPaymentRemindersJob::dispatch();
            // CheckAppointmentRemindersJob::dispatch();

            // } else {
            // $paymentJob = new CheckPaymentRemindersJob();
            // $paymentJob->handle();
            //
            // $appointmentJob = new CheckAppointmentRemindersJob();
            // $appointmentJob->handle();
            // }

            $executionTime = Carbon::now()->diffInSeconds($startTime);

            Log::channel('job')->info('Command de lembretes executado com sucesso', [
                'execution_time' => $executionTime,
                'async'          => $async,
                'timestamp'      => Carbon::now()->format('Y-m-d H:i:s'),
            ]);

            return Command::SUCCESS;

        } catch (\Exception $e) {
            Log::channel('job')->error('Falha no command de lembretes', [
                'error'     => $e->getMessage(),
                'trace'     => $e->getTraceAsString(),
                'timestamp' => Carbon::now()->format('Y-m-d H:i:s'),
            ]);

            return Command::FAILURE;
        }
    }
}
