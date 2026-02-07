<?php

namespace App\Console\Commands;

use App\Jobs\ProcessClientPaymentJob;
use Illuminate\Console\Command;

class ReprocessSpecificPayment extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'app:reprocess-specific-payment --ticketId={ticketId}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Generate monthly splits';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $ticketId = (int) $this->argument('ticketId');

        ProcessClientPaymentJob::dispatch($ticketId);

        $this->line('JOB ProcessClientPaymentJob queued!');
    }
}
