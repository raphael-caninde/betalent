<?php

namespace App\Console\Commands;

use App\Enums\TicketStatusEnum;
use App\Models\Ticket;
use App\Services\Asaas\AsaasServiceContract;
use Exception;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Log;

class CreateMonthTicketPayments extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'ticket:create-month-payments';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Create month ticket payment';

    public function __construct(protected AsaasServiceContract $asaasService)
    {
        parent::__construct();
    }

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $paymentDate = now()->firstOfMonth();

        $startOfMonth = $paymentDate->format('Y-m-d');
        $endOfMonth = $paymentDate->endOfMonth()->format('Y-m-d');

        Log::info('paymentDate:', [$paymentDate]);
        $tickets = Ticket::whereNull('payment_url')
            ->with('trail')
            ->where('status', TicketStatusEnum::PENDING->value)
            ->whereBetween('due_date', [$startOfMonth, $endOfMonth])
            ->get();

        foreach ($tickets as $ticket) {
            try {
                Log::info('tickets @ month pay tickets:', [$ticket]);
                
                $client = $ticket->trail->client;

                if (!$client) {
                    Log::alert("CLIENT NOT FOUND", [
                        'ticketId' => $ticket->id,
                        'trailId' => $ticket->trail->id
                    ]);
                    continue;
                }

                $customerId = $client->customer_id;

                if (empty($customerId)) {
                    $asaasData = [
                        'client_id' => $client->id,
                        'name' => $client->name,
                        'email' => $client->email,
                        'phone' => $client->phone,
                        'cpf' => preg_replace('/[^\dxX]/', '', $client->cpf),
                    ];

                    $asaasResponse = $this->asaasService->createAsaasCustomer($asaasData);
                    $customerId = $asaasResponse['id'];

                    $client->customer_id = $customerId;
                    $client->save();
                }

                $payment = $this->asaasService->createAsaasPayment($customerId, $ticket->value, "PIX", $ticket->due_date);

                $ticket->status = TicketStatusEnum::WAYT_PAYMENT->value;
                $ticket->gateway_id = $payment->json('id');
                $ticket->payment_url = $payment->json('invoiceUrl');
                $ticket->save();

            } catch (Exception $exception) {
                Log::critical("Error creating monthly tickets to ticketId $ticket->id", [$exception->getMessage()]);
            }
        }
    }
}
