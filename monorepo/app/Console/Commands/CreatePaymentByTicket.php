<?php

namespace App\Console\Commands;

use App\Enums\TicketStatusEnum;
use App\Models\Ticket;
use App\Services\Asaas\AsaasServiceContract;
use Illuminate\Console\Command;

class CreatePaymentByTicket extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'ticket:create-payments {ticketId}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Create payment by ticket';

    public function __construct(protected AsaasServiceContract $asaasService)
    {
        parent::__construct();
    }

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $ticket = Ticket::whereNull('payment_url')
            ->with('trail')
            ->whereStatus(TicketStatusEnum::PENDING->value)
            ->whereId($this->argument('ticketId'))
            ->first();

        if (empty($ticket)) {
            $this->line('Ticket not found');
            exit;
        }

        $customerId = $ticket->trail->client->wallet->gateway_id;
        if (empty($customerId)) {
            $this->line('Customer not found');
            exit;
        }

        $payment = $this->asaasService->createAsaasPayment($customerId, $ticket->value, "PIX", $ticket->due_date);

        $ticket->status = TicketStatusEnum::WAYT_PAYMENT->value;

        $ticket->payment_url = $payment->json('invoiceUrl');
        $ticket->gateway_id = $payment->json('id');
        $ticket->save();
    }
}
