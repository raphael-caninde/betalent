<?php

namespace App\Traits;

use Illuminate\Support\Collection;
use Carbon\Carbon;

trait ProcessesPaymentsFromCalendarEventsTrait
{
    /**
     * Processa todos os pagamentos, separando agrupados dos avulsos.
     * Este é o método principal a ser chamado pelo controller.
     */
    public function processPayments(Collection $events): Collection
    {
        // Separar eventos com e sem payment_group_hash usando partition para mais eficiência
        [$grouped_events, $individual_events] = $events->partition(fn ($event) => !is_null($event->payment_group_hash));

        $processed_payments = collect();

        // Processar pagamentos agrupados
        if ($grouped_events->isNotEmpty()) {
            $grouped_payments = $this->processGroupedPayments($grouped_events);
            $processed_payments = $processed_payments->merge($grouped_payments);
        }

        // Processar pagamentos avulsos
        if ($individual_events->isNotEmpty()) {
            $individual_payments = $this->processIndividualPayments($individual_events);
            $processed_payments = $processed_payments->merge($individual_payments);
        }

        // Retorne em ordem crescente por billing_due_date
        $processed_payments = $processed_payments->sortBy('billing_due_date')->values();

        return $processed_payments;
    }

    /**
     * Processa os pagamentos agrupados por payment_group_hash.
     */
    private function processGroupedPayments(Collection $events): Collection
    {
        return $events
            ->groupBy('payment_group_hash')
            ->map(function (Collection $group) {
                $first_item = $group->first();
                $setting = $first_item->patient->paymentSetting;

                $total_value = $group->sum('value');

                return [
                    'id'                 => $first_item->id,
                    'patient_id'         => $first_item->patient_id,
                    'paid'               => $first_item->paid,
                    'paid_at'            => $first_item->paid_at,
                    'payment_hash'       => $first_item->payment_hash,
                    'payment_group_hash' => $first_item->payment_group_hash,
                    'payment_proof_url'  => $first_item->payment_proof_url,
                    'value'              => $total_value,
                    'patient'            => [
                        'name'            => $first_item->patient->name,
                        'phone'           => $first_item->patient->phone,
                        'payment_setting' => [
                            'recurrence'  => $setting->recurrence,
                            'final_price' => $total_value,
                            'unit_price'  => $group->count() > 0 ? $total_value / $group->count() : 0,
                        ],
                    ],
                    'is_payment_late'     => $first_item->is_payment_late,
                    'count_days_late'     => $first_item->count_days_late,
                    'billing_due_date'    => $first_item->billing_due_date,
                    'billing_date_is_today' => $first_item->billing_date_is_today,
                    'is_group'            => true,
                    'appointments'        => $group->map(fn ($item) => [
                        'id'         => $item->id,
                        'datetime'   => Carbon::parse($item->date->format('Y-m-d') . ' ' . $item->time)->toISOString(),
                        'patient_id' => $item->patient_id,
                        'title'      => $item->title,
                        'value'      => $item->value ?? 0,
                    ])->all(),
                ];
            })
            ->values();
    }

    /**
     * Processa os pagamentos avulsos (sem payment_group_hash).
     */
    private function processIndividualPayments(Collection $events): Collection
    {
        return $events->map(function ($event) {
            $setting = $event->patient->paymentSetting;
            $event_value = $event->value ?? 0;

            $result = [
                'id'                 => $event->id,
                'patient_id'         => $event->patient_id,
                'paid'               => $event->paid,
                'paid_at'            => $event->paid_at,
                'payment_hash'       => $event->payment_hash,
                'payment_group_hash' => null,
                'payment_proof_url'  => $event->payment_proof_url,
                'value'              => $event_value,
                'patient'            => [
                    'name'            => $event->patient->name,
                    'phone'           => $event->patient->phone,
                    'payment_setting' => [
                        'recurrence'  => $setting->recurrence,
                        'final_price' => $event_value,
                        'unit_price'  => $event_value,
                    ],
                ],
                'is_payment_late'     => $event->is_payment_late,
                'count_days_late'     => $event->count_days_late,
                'billing_due_date'    => $event->billing_due_date,
                'billing_date_is_today' => $event->billing_date_is_today,
                'is_group'            => false,
                'appointments'        => [[
                    'id'         => $event->id,
                    'datetime'   => Carbon::parse($event->date->format('Y-m-d') . ' ' . $event->time)->toISOString(),
                    'patient_id' => $event->patient_id,
                    'title'      => $event->title,
                    'value'      => $event_value,
                ]],
            ];

            return $result;
        });
    }
}
