<?php

namespace App\Services\Tools\Finance;

use App\Models\Finance;
use Illuminate\Http\Request;

interface FinanceServiceInterface
{
    public function create(array $data);
    public function update(Finance $finance, array $request);
    public function updatePaymentStatus(Finance $payment, array $data);
    public function updateDigitsValuesVisibility(array $data);
    public function updatePayment(Request $request);
    public function generatePayment(Request $request);
    public function destroyPayment(Finance $payment);
}
