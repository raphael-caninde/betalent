<?php

namespace App\Services\TrailFinancialService;

use Carbon\Carbon;

class TrailFinancialService
{    
    private function convertToFloat($value): float
    {
        return floatval(str_replace(['.', ','], ['', '.'], $value));
    }

    private function determineBalloonStartMonth(array $businessData): array
    {
        if (!empty($businessData['balloon_start_month'])) {
            if (is_string($businessData['balloon_start_month']) && strpos($businessData['balloon_start_month'], '-') !== false) {
                $date = Carbon::parse($businessData['balloon_start_month']);
                return [
                    'month' => (int)$date->format('m'),
                    'year' => (int)$date->format('Y')
                ];
            } else if (is_numeric($businessData['balloon_start_month'])) {
                return [
                    'month' => (int)$businessData['balloon_start_month'],
                    'year' => now()->year
                ];
            }
        }
        
        return [
            'month' => now()->month,
            'year' => now()->year
        ];
    }


    private function extractCommissionPercentages(array $financialData): array
    {
        return [
            'agency' => floatval($financialData['agency_commission_percentage'] ?? 0),
            'customer_service' => floatval($financialData['customer_service_commission_percentage'] ?? 0),
            'management' => floatval($financialData['management_commission_percentage'] ?? 0)
        ];
    }
    
    private function calculateAgencyCommission(array $financialData, float $remaining_to_installments): float
    {
        $agency_commission = 0;
    
        if (!empty($financialData['agency_commission_repeater'])) {
            foreach ($financialData['agency_commission_repeater'] as $item) {
                if (empty($item['company_id']) && empty($item['real_estate_id'])) {
                    continue;
                }
    
                if (isset($item['agency_commission']) && floatval($item['agency_commission']) > 0) {
                    $agency_commission += $this->convertToFloat($item['agency_commission']);
                }
            }
        }
    
        return round($agency_commission, 2);
    }

    private function calculateCustomerServiceCommission(array $financialData, float $remaining_to_installments): float
    {
        $customer_service_commission = 0;
        
        if (!empty($financialData['customer_service_commission_repeater'])) {
            foreach ($financialData['customer_service_commission_repeater'] as $item) {
                if (empty($item['company_id']) && empty($item['real_estate_id'])) {
                    continue;
                }
    
                if (isset($item['customer_service_commission']) && floatval($item['customer_service_commission']) > 0) {
                    $customer_service_commission += $this->convertToFloat($item['customer_service_commission']);
                }
            }
        }
        
        return round($customer_service_commission, 2);
    }
            
    private function calculateReinforcementCommission(array $reinforcement, array $financialData): array
    {
        if (empty($reinforcement['reinforcement_date']) || empty($reinforcement['reinforcement_value'])) {
            return [];
        }
    
        $reinforcement_value = $this->convertToFloat($reinforcement['reinforcement_value']);
        $reinforcement_date = Carbon::parse($reinforcement['reinforcement_date']);
    
        return [
            'date' => $reinforcement_date->format('Y-m-d'),
            'month' => $reinforcement_date->format('m'),
            'year' => $reinforcement_date->format('Y'),
            'value' => round($reinforcement_value, 2),
            'agency_commission' => 0,
            'customer_service_commission' => 0,
            'management_commission' => 0,
            'total_commission' => 0,
        ];
    }
  
    private function generateReinforcementsSchedule(array $reinforcements, array $financialData): array
    {
        $payments_schedule = [];
        $payment_types = [
            'downPayment' => 'ato',
            'installments' => 'mensal',
            'reinforcements' => 'reforço'
        ];

        $transfer_types = [
            'ato' => 'pix',
            'mensal' => 'interna',
            'reforço' => 'pix'
        ];
        
        foreach ($reinforcements as $index => $reinforcement) {
            if (!isset($reinforcement['date']) || !isset($reinforcement['value'])) {
                continue;
            }
            
            $reinforcement_date = Carbon::parse($reinforcement['date']);
            $reinforcement_value = $reinforcement['value'];
            
            $agency_commission = 0;
            $customer_service_commission = 0;
            $management_commission = 0;
            $total_commission = 0;

            $reinforcement_agency_repeater = [];
            $reinforcement_customer_service_repeater = [];
            
            $seller_value = $reinforcement_value;
            $reinforcement_status = 'pending';
            $number = $index + 1;
            
            $payments_schedule[] = [
                'type' => $payment_types['reinforcements'],
                'transfer_type' => $transfer_types[$payment_types['reinforcements']],
                'original_number' => $number,
                'number' => $number,
                //'payment_date' => $reinforcement_date->format('Y-m-d'),
                'due_date' => $reinforcement_date->format('Y-m-d'),
                'value' => round($reinforcement_value, 2),
                'status' => $reinforcement_status,
                'agency_commission' => round($agency_commission, 2),
                'customer_service_commission' => round($customer_service_commission, 2),
                'management_commission' => round($management_commission, 2),
                'total_commission' => round($total_commission, 2),
                'seller_value' => round($seller_value, 2),
                'agency_commission_repeater' => $reinforcement_agency_repeater,
                'customer_service_commission_repeater' => $reinforcement_customer_service_repeater
            ];
        }
        
        return $payments_schedule;
    }

    private function generateInstallmentsSchedule(array $basic_values, array $commissions, float $remaining_to_installments, array $financialData): array
    {
        $payments_schedule = [];
        $payment_types = [
            'downPayment' => 'ato',
            'installments' => 'mensal',
            'reinforcements' => 'reforço'
        ];
        
        $transfer_types = [
            'ato' => 'pix',
            'mensal' => 'interna',
            'reforço' => 'pix'
        ];
        
        $total_commission = $commissions['total_commission'] ?? 0;
        $total_reinforcement_commission = 0;
        
        if (isset($commissions['reinforcement_commissions'])) {
            foreach ($commissions['reinforcement_commissions'] as $reinforcement) {
                if (isset($reinforcement['total_commission'])) {
                    $total_reinforcement_commission += $reinforcement['total_commission'];
                }
            }
        }
    
        $installments = $basic_values['installments'];

        $balloon_start_month = $basic_values['balloon_start_month'];
        $balloon_start_year = $basic_values['balloon_start_year'] ?? now()->year;

        $monthly_management_commission = $commissions['management_commission'];
    
        $agency_commission_repeater = $this->calculateIndividualRepeaterValues(
            $financialData['agency_commission_repeater'] ?? [],
            'agency_commission',
            'agency_commission_percentage'
        );
        
        $customer_service_commission_repeater = $this->calculateIndividualRepeaterValues(
            $financialData['customer_service_commission_repeater'] ?? [],
            'customer_service_commission',
            'customer_service_commission_percentage'
        );

        $monthly_agency_commission = 0;
        foreach ($agency_commission_repeater as $item) {
            $monthly_agency_commission += $item['commission_value'];
        }
        
        $monthly_customer_service_commission = 0;
        foreach ($customer_service_commission_repeater as $item) {
            $monthly_customer_service_commission += $item['commission_value'];
        }

        $seller = $financialData['seller_monthly_value'];

        $seller_formatted = str_replace('.', '', $seller);
        $seller_formatted = str_replace(',', '.', $seller_formatted);

        $seller_value = floatval($seller_formatted);

        $monthly_installments_value = $seller_value + $monthly_agency_commission 
            + $monthly_customer_service_commission + $monthly_management_commission;
        
        for ($i = 0; $i < max(1, intval($installments)); ++$i) {
            $paymentDate = Carbon::create($balloon_start_year, max(1, intval($balloon_start_month)), 1)->addMonths($i);
            
            $status = 'pending';
            $number = $i + 1;
            
            $payments_schedule[] = [
                'type' => strtolower($payment_types['installments']),
                'transfer_type' => strtolower($transfer_types[$payment_types['installments']]),
                'original_number' => $number,
                'number' => $number,
                'due_date' => $paymentDate->copy()->addDays(9)->format('Y-m-d'),
                'value' => round(floatval($monthly_installments_value), 2),
                'status' => $status,
                'agency_commission' => round($monthly_agency_commission, 2),
                'agency_commission_repeater' => $agency_commission_repeater,
                'customer_service_commission' => round($monthly_customer_service_commission, 2),
                'customer_service_commission_repeater' => $customer_service_commission_repeater,
                'management_commission' => round($monthly_management_commission, 2),
                'total_commission' => round($total_commission, 2),
                'seller_value' => round($seller_value, 2)
            ];
        }
        
        return $payments_schedule;
    }
        

    private function generatePaymentsSchedule(array $basic_values, array $commissions, array $reinforcements, array $financialData): array
    {
        $payments_schedule = [];
        
        $total_reinforcements_value = 0;
        $total_reinforcement_commission = 0;
        
        foreach ($reinforcements as $reinforcement) {
            if (!isset($reinforcement['value'])) {
                continue;
            }
            
            $total_reinforcements_value += $reinforcement['value'];
            
            if (isset($reinforcement['total_commission'])) {
                $total_reinforcement_commission += $reinforcement['total_commission'];
            }
        }
        
        $remaining_to_installments = $basic_values['down_payment'] - ($total_reinforcements_value - $total_reinforcement_commission);
        if ($remaining_to_installments < 0) {
            $remaining_to_installments = 0;
        }
        
        $payments_schedule = array_merge($payments_schedule, $this->generateInstallmentsSchedule($basic_values, $commissions, $remaining_to_installments, $financialData));
        $payments_schedule = array_merge($payments_schedule, $this->generateReinforcementsSchedule($reinforcements, $financialData));

        $payments_schedule = collect($payments_schedule)->sortBy('due_date')->values()->toArray();

        foreach($payments_schedule as $index => $payment) {
            $payments_schedule[$index]['original_number'] = $index + 1;
        }
        
        return $payments_schedule;
    }
    
    private function processReinforcements(array $financialData): array
    {
        $reinforcement_commissions = [];
        if (!empty($financialData['reinforcements'])) {
            foreach ($financialData['reinforcements'] as $reinforcement) {
                $reinforcement_commission = $this->calculateReinforcementCommission($reinforcement, $financialData);
                if (!empty($reinforcement_commission)) {
                    $reinforcement_commissions[] = $reinforcement_commission;
                }
            }
        }
        return $reinforcement_commissions;
    }

    private function calculateCommissions(array $financialData, array $basic_values): array
    {
        $commission_percentages = $this->extractCommissionPercentages($financialData);
        
        $total_reinforcements_value = 0;

        $total_reinforcement_commission = 0;
        
        if (!empty($financialData['reinforcements'])) {
            foreach ($financialData['reinforcements'] as $reinforcement) {
                if (!empty($reinforcement['reinforcement_value'])) {
                    $reinforcement_value = $this->convertToFloat($reinforcement['reinforcement_value']);
                    $total_reinforcements_value += $reinforcement_value;
                }
            }
        }
    
        $remaining_to_installments = $basic_values['down_payment'] - $total_reinforcements_value;
        if ($remaining_to_installments < 0) {
            $remaining_to_installments = 0;
        }
        
        $agency_commission = $this->calculateAgencyCommission($financialData, $remaining_to_installments);
        $customer_service_commission = $this->calculateCustomerServiceCommission($financialData, $remaining_to_installments);
        $management_commission = $this->convertToFloat($financialData['management_monthly_commission']);
        
        $total_commission = $agency_commission + $customer_service_commission;
        $total_commission_percentage = array_sum($commission_percentages);
        
        $reinforcement_commissions = [];
        if (!empty($financialData['reinforcements'])) {
            foreach ($financialData['reinforcements'] as $reinforcement) {
                $reinforcement_commission = $this->calculateReinforcementCommission($reinforcement, $financialData);
                if (!empty($reinforcement_commission)) {
                    $reinforcement_commissions[] = $reinforcement_commission;
                }
            }
        }
        
        return [
            'agency_commission' => round($agency_commission, 2),
            'customer_service_commission' => round($customer_service_commission, 2),
            'management_commission' => round($management_commission, 2),
            'total_commission' => round($total_commission, 2),
            'total_commission_percentage' => round($total_commission_percentage, 2),
            'remaining_to_installments' => round($remaining_to_installments, 2),
            'reinforcement_commissions' => $reinforcement_commissions,
        ];
    }        

    private function calculateBasicValues(array $businessData): array
    {

        $value = $this->convertToFloat($businessData['value'] ?? 0);
        $installments = intval($businessData['installments'] ?? 0);
        $balloon_start = $this->determineBalloonStartMonth($businessData);
        $down_payment = $this->convertToFloat($businessData['down_payment']);
        
        return [
            'value' => $value,
            'installments' => $installments,
            'balloon_start_month' => $balloon_start['month'],
            'balloon_start_year' => $balloon_start['year'],
            'down_payment' => $down_payment
        ];
    }

    private function prepareReturnData(array $basic_values, array $commissions, array $reinforcements, array $payments_schedule): array
    {
        $value = $basic_values['value'];
        $down_payment = $basic_values['down_payment'];
        $installments = $basic_values['installments'];
        $remaining_to_finance = $value - $down_payment;
        
        $agency_monthly_commission = $commissions['agency_commission'];
        $customer_service_monthly_commission = $commissions['customer_service_commission'];
        $management_monthly_commission = $commissions['management_commission'];
        
        $total_reinforcements_value = 0;

        $total_reinforcement_commission = 0;
        $total_reinforcement_agency_commission = 0;
        $total_reinforcement_customer_service_commission = 0;
        $total_reinforcement_management_commission = 0;

        foreach ($reinforcements as $reinforcement) {
            if (!isset($reinforcement['value'])) {
                continue;
            }

            $total_reinforcements_value += $reinforcement['value'];

        }

        $agency_total_commission = $commissions['agency_commission'];
        $customer_service_total_commission = $commissions['customer_service_commission'];
        $management_total_commission = $commissions['management_commission'];
        
        $total_commission = $agency_total_commission + $customer_service_total_commission + $management_total_commission;
        
        $total_commission_percentage = $commissions['total_commission_percentage'];

        $remaining_to_installments = $down_payment - $total_reinforcements_value;
        if ($remaining_to_installments < 0) {
            $remaining_to_installments = 0;
        }
        
        $monthly_commission_total = $total_commission;
        $monthly_installment_value = ($remaining_to_installments + $monthly_commission_total) / $installments;
        $total_monthly_commission = $monthly_commission_total / $installments;
        $seller_monthly_value = ($monthly_installment_value - $total_monthly_commission);
        $projected_final_value = $value + $total_commission;

        $seller_total_value = ($seller_monthly_value * $installments);

        foreach ($payments_schedule as $payment) {
            if ($payment['type'] === 'reforço') {
                $seller_total_value += $payment['seller_value'];
            }
        }

        $total_trail_value = $down_payment + $total_commission;
        
        $monthly_commissions = [];
        foreach ($reinforcements as $commission) {
            if(!isset($commission['year']) && !isset($commission['month'])) {
                continue;
            }

            $monthKey = $commission['year'] . '-' . $commission['month'];
            
            if (!isset($monthly_commissions[$monthKey])) {
                $monthly_commissions[$monthKey] = [
                    'agency_commission' => 0,
                    'customer_service_commission' => 0,
                    'management_commission' => 0,
                    'total_commission' => 0
                ];
            }
            
        }

        return [
            'value' => round($value, 2),
            'down_payment' => round($down_payment, 2),
            'total_reinforcements_value' => round($total_reinforcements_value, 2),
            'remaining_to_installments' => round($remaining_to_installments, 2),
            'agency_total_commission' => round($agency_total_commission, 2),
            'customer_service_total_commission' => round($customer_service_total_commission, 2),
            'management_total_commission' => round($management_total_commission, 2),
            'agency_monthly_commission' => round($agency_monthly_commission, 2),
            'customer_service_monthly_commission' => round($customer_service_monthly_commission, 2),
            'management_monthly_commission' => round($management_monthly_commission, 2),
            'total_commission' => round($total_commission, 2),
            'total_commission_percentage' => round($total_commission_percentage, 2),
            'total_trail_value' => round($total_trail_value, 2),
            'monthly_installment_value' => round($monthly_installment_value, 2),
            'projected_final_value' => round($projected_final_value, 2),
            'seller_monthly_value' => round($seller_monthly_value, 2),
            'seller_total_value' => round($seller_total_value, 2),
            'installments' => intval($installments),
            'remaining_to_finance' => round($remaining_to_finance, 2),
            'total_monthly_commission' => round($total_monthly_commission, 2),
            'reinforcementCommissions' => $reinforcements,
            'monthly_commissions' => $monthly_commissions,
            'payments_schedule' => $payments_schedule,
        ];
    }

    private function calculateIndividualRepeaterValues(array $repeater, string $commissionField, string $percentageField): array
    {
        if (empty($repeater)) {
            return [];
        }

        $result = [];

        $totalPercentage = 0;
        foreach ($repeater as $item) {
            $totalPercentage += floatval($item[$percentageField] ?? 0);
        }

        foreach ($repeater as $index => $item) {
            $entityType = $item['entity_type'] ?? null;
            $entityId = null;
            
            if ($entityType === 'company') {
                $entityId = $item['company_id'] ?? null;
            } elseif ($entityType === 'person') {
                $entityId = $item['real_estate_id'] ?? null;
            }
            
            if (!$entityId) {
                continue;
            }

            $commissionValue = isset($item[$commissionField]) ? $this->convertToFloat($item[$commissionField]) : 0;
            $percentage = floatval($item[$percentageField] ?? 0);
            
            $result[] = [
                'entity_type' => $entityType,
                'entity_id' => $entityId,
                'company_id' => $item['company_id'] ?? null,
                'real_estate_id' => $item['real_estate_id'] ?? null,
                'percentage' => $percentage,
                'commission_value' => round($commissionValue, 2)
            ];
        }

        return $result;
    }

    public function calculateValues(array $financialData, array $businessData): array
    {
        $basic_values = $this->calculateBasicValues($businessData);
        $commissions = $this->calculateCommissions($financialData, $basic_values);
        $reinforcements = $this->processReinforcements($financialData);
        $payments_schedule = $this->generatePaymentsSchedule($basic_values, $commissions, $reinforcements, $financialData);
        
        return $this->prepareReturnData($basic_values, $commissions, $reinforcements, $payments_schedule);
    }

}
