<?php

namespace App\Http\Controllers\Tools\NewFinance;

use App\Enums\Patients\Settings\Payment\Recurrence;
use App\Http\Controllers\Controller;
use App\Traits\ProcessesPaymentsFromCalendarEventsTrait;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Inertia\Inertia;

class SeeMonthController extends Controller
{
    use ProcessesPaymentsFromCalendarEventsTrait;

    public function __invoke(string $year, string $month, Request $request)
    {
        $interval_start = Carbon::createFromDate($year, $month, 1)->startOfMonth();
        $interval_end   = Carbon::createFromDate($year, $month, 1)->endOfMonth();
        $user = $request->user();

        $events = $user->calendarEvents()
            ->select(['id', 'date', 'time', 'title', 'patient_id', 'paid', 'paid_at', 'payment_hash', 'payment_group_hash', 'payment_proof_url', 'value'])
            ->whereBetween('date', [$interval_start, $interval_end])
            ->with(['patient.paymentSetting'])
            ->get();

        $processed_payments = $this->processPayments($events);

        [$payments_paid, $payments_pending] = $processed_payments->partition('paid');

        $paid_amount = $payments_paid->sum('value');
        $pending_amount = $payments_pending->sum('value');

        $paid_count = $payments_paid->count();
        $pending_count = $payments_pending->count();

        return Inertia::render('Tools/NewFinance/Index', [
            'current_month'    => (int)$month,
            'current_year'     => (int)$year,
            'expected_amount'  => $paid_amount + $pending_amount,
            'payments_pending' => $payments_pending->toArray(),
            'pending_count'    => $pending_count,
            'pending_amount'   => $pending_amount,
            'payments_paid'    => $payments_paid->toArray(),
            'paid_count'       => $paid_count,
            'paid_amount'      => $paid_amount,
        ]);
    }
}