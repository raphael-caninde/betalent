<?php

namespace App\Livewire;

use Livewire\Component;
use Livewire\Attributes\On;
use App\Services\TrailFinancialService\TrailFinancialService;

class TrailOverviewComponent extends Component
{

    #[On('trail-calculated')]
    public function refreshTrailData($data = null)
    {
        if ($data) {
            $this->overviewData = $data;
        } else {
            $this->calculateFinancialValues();
        }
    }

    public $record;
    public $installments;
    public $state;
    public $search = '';
    public $sortField;
    public $sortDirection = 'asc';
    public $tickets = [];
    public array $overviewData = [];
    public $calculatedValues = [];
    protected $listeners = [
        'refresh-trail' => '$refresh'
    ];
    
    public function mount(array $overviewData = [], array $state = [])
    {

        $this->overviewData = $overviewData;

        if (!isset($this->overviewData['payments_schedule'])) {
            $this->overviewData['payments_schedule'] = [];
        }

        $this->state = $state;

    }
    
    public function calculateFinancialValues(array $financialData = [], array $businessData = [])
    {

        $financialData = !empty($financialData) ? $financialData : [
            'total_commission' => $this->state['total_commission'] ?? 0,
            'total_commission_percentage' => $this->state['total_commission_percentage'] ?? 0,
            'agency_commission' => $this->state['agency_commission'] ?? 0,
            'agency_commission_percentage' => $this->state['agency_commission_percentage'] ?? 0,
            'customer_service_commission' => $this->state['customer_service_commission'] ?? 0,
            'customer_service_commission_percentage' => $this->state['customer_service_commission_percentage'] ?? 0,
            'management_commission' => $this->state['management_commission'] ?? 0,
            'management_commission_percentage' => $this->state['management_commission_percentage'] ?? 0,
            'reinforcements' => $this->state['reinforcements'] ?? [],
        ];

        $businessData = !empty($businessData) ? $businessData : [
            'balloon_start_month' => $this->state['balloon_start_month'] ?? now()->format('m'),
            'installments' => $this->state['installments'] ?? 12,
            'value' => $this->state['value'] ?? 0,
            'projected_value' => $this->state['projected_value'] ?? 0,
            'balloon_amount' => $this->state['balloon_amount'] ?? 0,
            'value_paid' => $this->state['value_paid'] ?? 0,
            'remaining_value' => $this->state['remaining_value'] ?? 0,
            'seller_value' => $this->state['seller_value'] ?? 0,
            'trail_value' => $this->state['trail_value'] ?? 0,
        ];

        $service = new TrailFinancialService();
        $results = $service->calculateValues($financialData, $businessData);

        $seller_monthly_value = $results['seller_monthly_value'] ?? 0;

        $agency_commissions = [];
        foreach ($financialData['agency_commission_repeater'] as $item) {
            if (!empty($item['company_id']) && isset($item['agency_commission_percentage']) && 
                floatval($item['agency_commission_percentage']) > 0) {
                
                $percentage = floatval($item['agency_commission_percentage']);
                $commission = $seller_monthly_value * ($percentage / 100);
                
                $agency_commissions[] = [
                    'company_id' => $item['company_id'],
                    'commission' => round($commission, 2),
                    'percentage' => $percentage
                ];
            }
        }

        $customer_service_commissions = [];
        foreach ($financialData['customer_service_commission_repeater'] as $item) {
            if (!empty($item['company_id']) && isset($item['customer_service_commission_percentage']) && 
                floatval($item['customer_service_commission_percentage']) > 0) {
                
                $percentage = floatval($item['customer_service_commission_percentage']);
                $commission = $seller_monthly_value * ($percentage / 100);
                
                $customer_service_commissions[] = [
                    'company_id' => $item['company_id'],
                    'commission' => round($commission, 2),
                    'percentage' => $percentage
                ];
            }
        }
    
        $results['agency_commissions'] = $agency_commissions;
        $results['customer_service_commissions'] = $customer_service_commissions;

        $this->overviewData = $results;

        return $this->overviewData;
    }
    
    public function sortBy($field)
    {   
        $field_mapping = [
            'original_number' => 'original_number',
            'payment_type' => 'type',
            'payment_value' => 'value',
            'commission_value' => 'total_commission',
            'management_monthly_commission' =>'management_commission',
            'due_date' => 'due_date'
        ];

        $actual_field = $field_mapping[$field] ?? $field;

        if ($this->sortField === $field) {
            $this->sortDirection = $this->sortDirection === 'asc' ? 'desc' : 'asc';
        } else {
            $this->sortField = $field;
            $this->sortDirection = 'asc';
        }
        
        if (!empty($this->overviewData['payments_schedule'])) {
            $payments = collect($this->overviewData['payments_schedule']);

            if ($field === 'original_number') {
                $sorted = $payments->sortBy('original_number', SORT_NUMERIC, $this->sortDirection === 'desc');
            } else {
                $first_item = $payments->first();
                if ($first_item && array_key_exists($actual_field, $first_item)) {
                    $sorted = $payments->sortBy($actual_field, SORT_REGULAR, $this->sortDirection === 'desc');
                } else {
                    return;
                }
            }
            
            $this->overviewData['payments_schedule'] = $sorted->values()->toArray();

        }
    }
    
    
    public function render()
    {
        return view('livewire.trail-overview', [
            'overviewData' => $this->overviewData,
            'sortField' => $this->sortField,
            'sortDirection' => $this->sortDirection,
        ]);
    }
}
