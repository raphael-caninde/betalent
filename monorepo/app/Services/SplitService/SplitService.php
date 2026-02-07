<?php

namespace App\Services\SplitService;

use App\Enums\SplitMethodEnum;
use App\Enums\SplitStatusEnum;
use App\Enums\SplitTypeEnum;
use App\Models\CompositionTrail;
use App\Models\Split;
use App\Models\Ticket;

class SplitService
{
    public function createSplitsForTicket(Ticket $ticket): void
    {
        $ticketData = json_decode($ticket->data, true);
        if (!$ticketData) {
            return;
        }
      
        $trail = $ticket->trail;
        $compositionTrails = CompositionTrail::where('trail_id', $trail->id)->with('composition')->get();
        
        if (isset($ticketData['seller_value']) && $ticketData['seller_value'] > 0) {
            $sellerCompositions = $compositionTrails->filter(function ($ct) {
                return $ct->composition && $ct->composition->type === 'seller';
            });
            
            $sellerCount = $sellerCompositions->count();
            
            if ($sellerCount > 0) {
                $sellerValuePerPerson = $ticketData['seller_value'] / $sellerCount;
                
                foreach ($sellerCompositions as $sellerComposition) {
                    $this->createSplit(
                        $ticket,
                        SplitTypeEnum::TRANSFER,
                        $sellerValuePerPerson,
                        'pix',
                        $sellerComposition->composition_id
                    );
                }
            }
        }
        
        if (isset($ticketData['management_commission']) && $ticketData['management_commission'] > 0) {
            $this->createSplit(
                $ticket,
                SplitTypeEnum::TRANSFER,
                $ticketData['management_commission'],
                'interna',
                null
            );
        }

        if (isset($ticketData['agency_commission_repeater']) && is_array($ticketData['agency_commission_repeater'])) {
            foreach ($ticketData['agency_commission_repeater'] as $item) {
                $this->processRepeaterItem($ticket, $item, 'commission_value', $compositionTrails);
            }
        }
        
        if (isset($ticketData['customer_service_commission_repeater']) && is_array($ticketData['customer_service_commission_repeater'])) {
            foreach ($ticketData['customer_service_commission_repeater'] as $item) {
                $this->processRepeaterItem($ticket, $item, 'commission_value', $compositionTrails);
            }
        }
    }

    private function processRepeaterItem(Ticket $ticket, array $item, string $commissionField, $compositionTrails): void
    {
        $entityType = $item['entity_type'] ?? $item['entityType'] ?? null;
        $entityId = $item['entity_id'] ?? $item['entityId'] ?? null;
        
        if (!$entityId || !$entityType) {
            return;
        }
        
        $commissionValue = floatval($item[$commissionField] ?? 0);
        
        if ($commissionValue <= 0) {
            return;
        }
        
        $composition = $this->findCompositionForEntity($compositionTrails, $entityType, $entityId);
        
        if ($composition) {
            $this->createSplit(
                $ticket,
                SplitTypeEnum::TRANSFER,
                $commissionValue,
                'pix',
                $composition->composition_id
            );
        }
    } 

    public function createSplitsForTrail(int $trailId): void
    {
        $tickets = Ticket::where('trail_id', $trailId)->get();
        
        foreach ($tickets as $ticket) {
            $this->createSplitsForTicket($ticket);
        }
        
    }
    
    private function createSplit(
        Ticket $ticket, 
        SplitTypeEnum $type, 
        float $value, 
        string $transferType,
        ?int $compositionId
    ): Split {
        return Split::create([
            'status' => SplitStatusEnum::PENDING,
            'type' => $type,
            'method' => $this->mapTransferType($transferType),
            'value' => round($value, 2),
            'ticket_id' => $ticket->id,
            'trail_id' => $ticket->trail_id,
            'composition_id' => $compositionId,
        ]);
    }

    private function mapTransferType(string $transferType): SplitMethodEnum
    {
        return match (strtolower($transferType)) {
            'pix' => SplitMethodEnum::PIX,
            'interna' => SplitMethodEnum::INTERNAL,
            default => SplitMethodEnum::INTERNAL,
        };
    }

    private function findCompositionForEntity($compositionTrails, $entityType, $entityId)
    {
        return $compositionTrails->first(function ($ct) use ($entityType, $entityId) {
            if (!$ct->composition) {
                return false;
            }
            
            if ($entityType === 'company') {
                return ($ct->composition->type === 'real_state_office') && ($ct->composition->company_id == $entityId);
            } else {
                return ($ct->composition->type === 'real_state_broker') && ($ct->composition->real_estate_id == $entityId);
            }
        });
    }
}