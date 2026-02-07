<?php

namespace App\Filament\Resources\TrailResource\Pages;

use App\Filament\Resources\TrailResource;
use App\Services\Composition\CompositionService;
use App\Services\TicketService\TicketService;
use App\Traits\Money as MoneyTrait;
use Filament\Forms\Form;
use Filament\Resources\Pages\EditRecord;

class EditTrail extends EditRecord
{
    use MoneyTrait;
    
    protected static string $resource = TrailResource::class;

    protected array $seller_ids = [];
    protected array $real_estate_ids = [];

    public function form(Form $form): Form
    {
        return TrailResource::editForm($form);
    }

    protected function mutateFormDataBeforeFill(array $data): array
    {

        if (isset($data['data']) && is_array($data['data'])) {
            return array_merge($data, $data['data']);
        }
        
        return $data;
    }

    public function mutateFormDataBeforeSave(array $data): array
    {
        $normalizeArray = function($value) {
            if (is_array($value) && isset($value[0]) && isset($value[1]) && isset($value[1]['s']) && $value[1]['s'] === 'arr') {
                return $value[0];
            }
            return $value;
        };

        foreach ($data['data'] as $key => $value) {
            if (is_array($value)) {
                $data['data'][$key] = $normalizeArray($value);
            }
        }
        
        if (isset($data['data']['agency_commission_repeater']) && is_array($data['data']['agency_commission_repeater'])) {
            foreach ($data['data']['agency_commission_repeater'] as $index => $item) {
                if (is_array($item)) {
                    foreach ($item as $itemKey => $itemValue) {
                        if (is_array($itemValue)) {
                            $data['data']['agency_commission_repeater'][$index][$itemKey] = $normalizeArray($itemValue);
                        }
                    }
                }
            }
        }
        
        if (isset($data['data']['customer_service_commission_repeater']) && is_array($data['data']['customer_service_commission_repeater'])) {
            foreach ($data['data']['customer_service_commission_repeater'] as $index => $item) {
                if (is_array($item)) {
                    foreach ($item as $itemKey => $itemValue) {
                        if (is_array($itemValue)) {
                            $data['data']['customer_service_commission_repeater'][$index][$itemKey] = $normalizeArray($itemValue);
                        }
                    }
                }
            }
        }
        
        if (isset($data['data']['reinforcements']) && is_array($data['data']['reinforcements'])) {
            foreach ($data['data']['reinforcements'] as $index => $item) {
                if (is_array($item)) {
                    foreach ($item as $itemKey => $itemValue) {
                        if (is_array($itemValue)) {
                            $data['data']['reinforcements'][$index][$itemKey] = $normalizeArray($itemValue);
                        }
                    }
                }
            }
        }
        
        $this->seller_ids = isset($data['data']['seller_id']) 
            ? (is_array($data['data']['seller_id']) ? $data['data']['seller_id'] : [$data['data']['seller_id']])
            : [];
    
        $this->real_estate_ids = isset($data['data']['real_estate_id']) 
            ? (is_array($data['data']['real_estate_id']) ? $data['data']['real_estate_id'] : [$data['data']['real_estate_id']])
            : [];
    
        $jsonData = $data['data'];
        
        $getFloatValue = function($value) {
            if (is_string($value)) {
                return floatval(str_replace(['.',','], ['','.'], $value));
            }
            return floatval($value);
        };
        
        $balloonValue = 0;
        $balloonAmount = 0;
        
        if (isset($jsonData['reinforcements']) && is_array($jsonData['reinforcements']) && !empty($jsonData['reinforcements'])) {
            if (isset($jsonData['reinforcements'][0]['reinforcement_value'])) {
                $balloonValue = $getFloatValue($jsonData['reinforcements'][0]['reinforcement_value']);
            }
            
            $balloonAmount = collect($jsonData['reinforcements'])->sum(function($item) use ($getFloatValue) {
                return isset($item['reinforcement_value']) ? $getFloatValue($item['reinforcement_value']) : 0;
            });
        }
        
        return [
            'client_id' => $jsonData['client_id'] ?? null,
            'enterprise_id' => $jsonData['enterprise_id'] ?? null,
            'property_id' => $jsonData['property_id'] ?? null,
            'balloon_start_month' => $jsonData['balloon_start_month'] ?? 4,
            'installments' => intval($jsonData['installments'] ?? 24),
            'value_paid' => $getFloatValue($jsonData['down_payment'] ?? 0),
            'balloon_value' => $balloonValue,
            'balloon_amount' => $balloonAmount,
            'balloon_interval_month' => 1,
            'trail_tax' => floatval($jsonData['total_commission_percentage'] ?? 5),
            'commission_tax' => floatval($jsonData['total_commission_percentage'] ?? 5),
            'generic_tax' => 0,
            'tickets_total_value' => $getFloatValue($jsonData['total_trail_value'] ?? 0),
            'data' => $jsonData,
        ];
    }
        

    protected function afterSave(): void
    {
        $this->record->sellers()->detach();
        $this->record->realEstates()->detach();

        if (!empty($this->seller_ids)) {
            foreach ($this->seller_ids as $seller_id) {
                if ($seller_id) {
                    $this->record->sellers()->attach($seller_id, ['role_id' => 4]);
                }
            }
        }

        if (!empty($this->real_estate_ids)) {
            foreach ($this->real_estate_ids as $real_estate_id) {
                if ($real_estate_id) {
                    $this->record->realEstates()->attach($real_estate_id, ['role_id' => 2]);
                }
            }
        }

        if (isset($this->data['data']) && !empty($this->data['data'])) {
            $this->updateCompositions();
            $this->updateTickets();
        }
    }


    protected function updateTickets(): void
    {
        $data = $this->data;


        $ticket_service = app(TicketService::class);

        foreach ($this->record->ticket as $ticket) {
            $ticket->split()->delete();
        }
        
        $this->record->ticket()->delete();
        
        $ticket_service->createTicketsFromPaymentSchedule(
            $data['data']['overviewData']['payments_schedule'],
            $this->record->id
        );
        
    }

    protected function updateCompositions(): void
    {
            $data = $this->data['data'] ?? [];
            
            $this->record->compositions()->delete();
            
            $compositionService = new CompositionService();
            $compositionService->createCompositionsFromTrail($data, $this->record->id);
    }

    protected function getFormActions(): array
    {
        return [
            $this->getSaveFormAction()->label('Atualizar Trilha')->color('success'),
            $this->getCancelFormAction(),
        ];
    }

    protected function getRedirectUrl(): string
    {
        return TrailResource::getUrl('view', ['record' => $this->record]);
    }
}
