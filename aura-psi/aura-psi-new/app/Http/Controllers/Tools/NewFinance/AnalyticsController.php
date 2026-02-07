<?php

namespace App\Http\Controllers\Tools\NewFinance;

use App\Enums\Patients\Settings\Payment\Recurrence;
use App\Http\Controllers\Controller;
use Inertia\Inertia;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;

class AnalyticsController extends Controller
{
    /**
     * Handle the incoming request.
     */
    public function __invoke(Request $request)
    {
        $user = $request->user();

        // 1. Carregar todos os pagamentos do passado, agrupando por meses. Tudo que for menor que início desse mês, é passado
        $start_of_month = Carbon::now()->startOfMonth();
        $past_payments = $user->calendarEvents()
            ->select(['date', 'patient_id', 'paid', 'payment_group_hash'])
            ->where('date', '<', $start_of_month)
            ->with(['patient.paymentSetting'])
            ->get();

        // Agrupar past_payments por mês e calcular totais
        $past_payments_grouped_by_month = [];
        $processed_payment_groups = [];

        foreach ($past_payments as $event) {
            $month = $event->date->format('Y-m');
            $payment_setting = $event->patient->paymentSetting;
            $payment_group_hash = $event->payment_group_hash;

            if (!isset($past_payments_grouped_by_month[$month])) {
                $past_payments_grouped_by_month[$month] = [
                    'month' => $month,
                    'year' => $event->date->year,
                    'month_number' => $event->date->month,
                    'total_amount' => 0,
                    'total_pending' => 0,
                    'payments_count' => 0,
                    'pending_count' => 0
                ];
            }

            // Se tem payment_group_hash, verificar se já foi processado neste mês
            if ($payment_group_hash) {
                $group_key = $month . '_' . $payment_group_hash;
                if (isset($processed_payment_groups[$group_key])) {
                    continue; // Pular este evento pois já foi contado
                }
                $processed_payment_groups[$group_key] = true;
            }

            // Calcular o preço baseado no tipo de pagamento
            $appointment_price = 0;
            if ($payment_setting) {
                switch ($payment_setting->recurrence) {
                    case Recurrence::PER_APPOINTMENT->value:
                        $appointment_price = $payment_setting->price ?? 0;
                        break;
                    case Recurrence::PACKAGE_OF_APPOINTMENTS->value:
                        // Para pacotes de sessões, contar quantas sessões existem neste grupo
                        $sessions_in_group = $past_payments->where('payment_group_hash', $payment_group_hash)->count();
                        $appointment_price = ($payment_setting->price ?? 0) * $sessions_in_group;
                        break;
                    case Recurrence::MONTHLY_FEE->value:
                        $appointment_price = $payment_setting->price ?? 0;
                        break;
                }
            }

            if ($event->paid) {
                $past_payments_grouped_by_month[$month]['total_amount'] += $appointment_price;
                $past_payments_grouped_by_month[$month]['payments_count']++;
            } else {
                $past_payments_grouped_by_month[$month]['total_pending'] += $appointment_price;
                $past_payments_grouped_by_month[$month]['pending_count']++;
            }
        }

        // 2. Carregar todos os pagamentos do futuro, agrupando por meses. Tudo que for maior que final desse mês, é futuro
        $end_of_month = Carbon::now()->endOfMonth();
        $future_payments = $user->calendarEvents()
            ->select(['date', 'patient_id', 'payment_group_hash'])
            ->where('date', '>', $end_of_month)
            ->with(['patient.paymentSetting'])
            ->get();

        // Agrupar future_payments por mês e calcular totais
        $future_payments_grouped_by_month = [];
        $processed_future_payment_groups = [];

        foreach ($future_payments as $event) {
            $month = $event->date->format('Y-m');
            $payment_setting = $event->patient->paymentSetting;
            $payment_group_hash = $event->payment_group_hash;

            if (!isset($future_payments_grouped_by_month[$month])) {
                $future_payments_grouped_by_month[$month] = [
                    'month' => $month,
                    'year' => $event->date->year,
                    'month_number' => $event->date->month,
                    'total_amount' => 0,
                    'payments_count' => 0
                ];
            }

            // Se tem payment_group_hash, verificar se já foi processado neste mês
            if ($payment_group_hash) {
                $group_key = $month . '_' . $payment_group_hash;
                if (isset($processed_future_payment_groups[$group_key])) {
                    continue; // Pular este evento pois já foi contado
                }
                $processed_future_payment_groups[$group_key] = true;
            }

            // Calcular o preço baseado no tipo de pagamento
            $appointment_price = 0;
            if ($payment_setting) {
                switch ($payment_setting->recurrence) {
                    case Recurrence::PER_APPOINTMENT->value:
                        $appointment_price = $payment_setting->price ?? 0;
                        break;
                    case Recurrence::PACKAGE_OF_APPOINTMENTS->value:
                        // Para pacotes de sessões, contar quantas sessões existem neste grupo
                        $sessions_in_group = $future_payments->where('payment_group_hash', $payment_group_hash)->count();
                        $appointment_price = ($payment_setting->price ?? 0) * $sessions_in_group;
                        break;
                    case Recurrence::MONTHLY_FEE->value:
                        $appointment_price = $payment_setting->price ?? 0;
                        break;
                }
            }

            $future_payments_grouped_by_month[$month]['total_amount'] += $appointment_price;
            $future_payments_grouped_by_month[$month]['payments_count']++;
        }

        return Inertia::render('Tools/NewFinance/Analytics', [
            'overview_rapport' => null,
            'past_payments_grouped_by_month' => $past_payments_grouped_by_month,
            'future_payments_grouped_by_month' => $future_payments_grouped_by_month,
        ]);
    }
}
