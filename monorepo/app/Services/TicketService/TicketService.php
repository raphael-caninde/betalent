<?php

namespace App\Services\TicketService;

use App\Models\Ticket;
use App\Enums\TicketStatusEnum;
use App\Enums\TicketGateway;
use App\Models\TicketType;
use App\Services\SplitService\SplitService;

class TicketService
{
    protected $split_service;

    public function __construct(SplitService $splitService)
    {
        $this->split_service = $splitService ?? new SplitService();
    }

    public function createTicketsFromPaymentSchedule(array $paymentsSchedule, int $trailId): array
    {
        $createdTickets = [];

        foreach ($paymentsSchedule as $payment) {
            $ticket = Ticket::create([
                'trail_id' => $trailId,
                'ticket_type_id' => $this->determineTicketType($payment['type']),
                'value' => $payment['value'],
                'number' => $payment['original_number'] ?? null,
                // 'payment_date' => $payment['payment_date'],
                'due_date' => $payment['due_date'],
                'status' => $this->mapPaymentStatusToTicketStatus($payment['status']),
                'gateway' => TicketGateway::asaas,
                'data' => json_encode($payment)
            ]);

            $this->split_service->createSplitsForTicket($ticket);
            
            $createdTickets[] = $ticket;
        }
        
        return $createdTickets;
    }
    
    private function determineTicketType(string $paymentType): int
    {
        return match ($paymentType) {
            'ato' => TicketType::ACT_ID,
            'mensal' => TicketType::INSTALMENTS_ID,
            'reforço' => TicketType::BALLOON_ID,
            default => TicketType::INSTALMENTS_ID,
        };
    }
    
    private function mapPaymentStatusToTicketStatus(string $paymentStatus): TicketStatusEnum
    {
        return match ($paymentStatus) {
            'confirmed' => TicketStatusEnum::CONFIRMED,
            'canceled' => TicketStatusEnum::CANCELED,
            'pending' => TicketStatusEnum::PENDING,
            'wait_payment' => TicketStatusEnum::WAYT_PAYMENT,
            'settled' => TicketStatusEnum::SETTLED,
        };
    }
}
