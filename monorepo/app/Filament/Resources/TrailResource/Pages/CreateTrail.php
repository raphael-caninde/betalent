<?php

namespace App\Filament\Resources\TrailResource\Pages;

use App\Filament\Resources\TrailResource;
use App\Models\Company;
use App\Models\Person;
use App\Services\Composition\CompositionService;
use App\Services\TicketService\TicketService;
use App\Traits\Money as MoneyTrait;
use Filament\Resources\Pages\CreateRecord;

class CreateTrail extends CreateRecord
{
    use MoneyTrait;
    protected static string $resource = TrailResource::class;

    protected array $seller_ids = [];
    protected array $real_estate_ids = [];

    public function mutateFormDataBeforeCreate(array $data): array
    {
        $this->seller_ids = isset($data['seller_id']) 
            ? (is_array($data['seller_id']) ? $data['seller_id'] : [$data['seller_id']])
            : [];

        $this->real_estate_ids = isset($data['real_estate_id']) 
            ? (is_array($data['real_estate_id']) ? $data['real_estate_id'] : [$data['real_estate_id']])
            : [];
        
        $jsonData = $data;

        unset($data['seller_id'], $data['real_estate_id']);

        $data['value_paid'] = floatval($data['down_payment'] ?? 0);

        if (isset($jsonData['agency_commission_repeater']) && is_array($jsonData['agency_commission_repeater'])) {
            foreach ($jsonData['agency_commission_repeater'] as $key => $item) {
                if (($item['entity_type'] ?? '') === 'company' && !empty($item['company_id'])) {
                    $company = Company::find($item['company_id']);
                    $jsonData['agency_commission_repeater'][$key]['entity_name'] = 
                        $company?->fantasy_name ?: $company?->social_reason ?: 'Empresa';
                } elseif (($item['entity_type'] ?? '') === 'person' && !empty($item['real_estate_id'])) {
                    $person = Person::find($item['real_estate_id']);
                    $jsonData['agency_commission_repeater'][$key]['entity_name'] = 
                        $person?->name ?: 'Corretor';
                }
            }
        }
        
        if (isset($jsonData['customer_service_commission_repeater']) && is_array($jsonData['customer_service_commission_repeater'])) {
            foreach ($jsonData['customer_service_commission_repeater'] as $key => $item) {
                if (($item['entity_type'] ?? '') === 'company' && !empty($item['company_id'])) {
                    $company = Company::find($item['company_id']);
                    $jsonData['customer_service_commission_repeater'][$key]['entity_name'] = 
                        $company?->fantasy_name ?: $company?->social_reason ?: 'Empresa';
                } elseif (($item['entity_type'] ?? '') === 'person' && !empty($item['real_estate_id'])) {
                    $person = Person::find($item['real_estate_id']);
                    $jsonData['customer_service_commission_repeater'][$key]['entity_name'] = 
                        $person?->name ?: 'Corretor';
                }
            }
        }

        return [
            'client_id' => $data['client_id'],
            'enterprise_id' => $data['enterprise_id'],
            'property_id' => $data['property_id'],
            'balloon_start_month' => $data['balloon_start_month'] ?? 4,
            'installments' => intval($data['installments'] ?? 24),
            'value_paid' => floatval($data['down_payment'] ?? 0),
            'balloon_value' => floatval($data['reinforcements'][0]['reinforcement_value'] ?? 0),
            'balloon_amount' => floatval(collect($data['reinforcements'])->sum(floatval('reinforcement_value')) ?? 0),
            'balloon_interval_month' => 1,
            'trail_tax' => floatval($data['total_commission_percentage'] ?? 5),
            'commission_tax' => floatval($data['total_commission_percentage'] ?? 5),
            'generic_tax' => 0,
            'tickets_total_value' => floatval($data['total_trail_value'] ?? 0),
            'data' => $jsonData,
        ];
    }

    protected function afterCreate(): void
    {
        if (!empty($this->seller_ids)) {
            foreach ($this->seller_ids as $seller_id) {
                $this->record->sellers()->attach($seller_id, ['role_id' => 4]);
            }
        }

        if (!empty($this->real_estate_ids)) {
            foreach ($this->real_estate_ids as $real_estate_id) {
                $this->record->realEstates()->attach($real_estate_id, ['role_id' => 2]);
            }
        }

        $this->createCompositions();
        $this->createTickets();
    }

    protected function createTickets(): void
    {
        $data = $this->data;

        if (!isset($data['overviewData']['payments_schedule']) 
            || empty($data['overviewData']['payments_schedule'])) {
            return;
        }

        $ticket_service = app(TicketService::class);

        $ticket_service->createTicketsFromPaymentSchedule(
            $data['overviewData']['payments_schedule'],
            $this->record->id
        );  
    }

    protected function createCompositions(): void
    {
        $data = $this->data;
        
        if (empty($data['seller_id']) && empty($data['company_id'])) {
            return;
        }
        
        $compositionService = new CompositionService();
        
        $compositionService->createCompositionsFromTrail($data, $this->record->id);
    }

    protected function getFormActions(): array
    {
        return [
            $this->getCreateFormAction()->label('Planejar Trilha')->color('success'),
            $this->getCancelFormAction(),
        ];
    }
}