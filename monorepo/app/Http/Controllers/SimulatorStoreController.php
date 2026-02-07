<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Http\Requests\SimulatorRequest;
use App\Models\Client;
use App\Models\ContactClient;
use App\Models\ClientSimulationHistory;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class SimulatorStoreController extends Controller
{
    protected const PERCENTAGE_ENTRY_VALUE = 0.2;
    protected const VALUE_TRAIL = 296.92;

    public function __invoke(SimulatorRequest $request)
    {
        $data = $request->validated();

        $client = Client::updateOrCreate(['name' => $data['name'], 'phone' => $data['phone'], 'password' => Hash::make(config('trail.client.password_default'))]);

        $data['client_id'] = $client->id;

        $data['property_value'] = $this->getPropertyValue($data['monthly_income']);

        $totalEntryValue = $data['property_value'] * pow((1 + 0.0083), $data['installment_number']);
        $totalEntryValue = $totalEntryValue * self::PERCENTAGE_ENTRY_VALUE;
        $totalValueTrail = $totalEntryValue - $data['act_value'];
        $totalBalloon = $data['balloon_total'] > 0 ? $data['balloon_total'] * $data['balloon_value'] : 0;

        $totalInstallments = $totalValueTrail - $totalBalloon;
        $ticketValue = $totalInstallments / $data['installment_number'];
        $value = $ticketValue + self::VALUE_TRAIL;
        $data['installment_expectation'] = $value;

        ClientSimulationHistory::create($data);

        return back()
            ->with(['installment_value' => 'Valor da parcela: R$ ' . number_format($value, 2), 'name' => $client['name'], 'phone' => $client['phone']]);
    }

    private function getPropertyValue(string $monthlyIncome): float
    {
        if ($monthlyIncome < 6000) {
            return 200000;
        }

        if ($monthlyIncome < 7000) {
            return 240000;
        }

        if ($monthlyIncome < 8000) {
            return 270000;
        }

        if ($monthlyIncome < 9000) {
            return 300000;
        }

        if ($monthlyIncome < 10000) {
            return 340000;
        }

        if ($monthlyIncome < 11000) {
            return 370000;
        }

        if ($monthlyIncome < 12000) {
            return 410000;
        }

        if ($monthlyIncome < 13000) {
            return 440000;
        }

        if ($monthlyIncome < 14000) {
            return 470000;
        }

        if ($monthlyIncome < 15000) {
            return 500000;
        }

        if ($monthlyIncome < 16000) {
            return 550000;
        }

        if ($monthlyIncome < 17000) {
            return 580000;
        }

        if ($monthlyIncome < 18000) {
            return 620000;
        }

        if ($monthlyIncome < 19000) {
            return 650000;
        }

        return 690000;
    }
}
