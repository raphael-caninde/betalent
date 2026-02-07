<?php

namespace App\Http\Controllers;

use App\Models\Enterprise;
use App\Services\TrailSimulator\TrailSimulatorServiceContract;
use Illuminate\Contracts\Foundation\Application;
use Illuminate\Contracts\View\Factory;
use Illuminate\Contracts\View\View;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Log;

class ShowEnterpriseDetailsController extends Controller
{
    private TrailSimulatorServiceContract $trailSimulatorService;

    public function __construct(TrailSimulatorServiceContract $trailSimulatorServiceContract)
    {
        $this->trailSimulatorService = $trailSimulatorServiceContract;
    }

    /**
     * @param string $entepriseSlug
     * @param string $propertySlug
     * @return View|Factory|RedirectResponse|Application
     */
    public function __invoke(string $citySlug, $stateSlug, $enterpriseSlug): View|Factory|RedirectResponse|Application
    {
        try {
            $enterprise = Enterprise::where('slug', $enterpriseSlug)
                ->with('address.city')
                ->with('properties', (function ($query) {
                    $query->where('status', 'active')->with('company');
                }))
                ->first();

            if (empty($enterprise)) {
                return redirect()->route('site');
            }
            
            $instalments = 24 ;
            $properties = $enterprise->properties->toArray(); 

            foreach ($properties as &$property) {
               
                // cauluar os valores por propriedades
                $projected_sale_value = $this->trailSimulatorService->calculatePropertyValueProjected($property['value'], $instalments);
                $average_monthly_value = $this->trailSimulatorService->calculateInstallmentValue($projected_sale_value, 0, $instalments);
                $amount_received_balance = $average_monthly_value * $instalments ;
                $incomeRequired = (0.011 * $property['value']) * 3 ; 
                
                // formatar e salvar 
                $property['averageMonthlyValue']= number_format($average_monthly_value, 2, ',', '.');
                $property['amountReceivedBalance'] = number_format($amount_received_balance, 2, ',', '.');
                $property['incomeRequired'] = number_format($incomeRequired, 2, ',', '.');
                $property['companyPhone'] = $property['company']['phone'] ?? 'N/A';
                $property['companyName'] = $property['company']['fantasy_name'] ?: $property['company']['social_reason'];

            }

            return view('site.availabilitie.details-enterprise', compact('enterprise',    'properties' ,  'instalments'));
        } catch (\Exception $exception) {
            Log::error("Error on ". self::class, [
                'exception' => $exception,
                'code' => 'error_showEnterpriseDetailsController_invoke'
            ]);

            return redirect()->route('site');

        }
    }

}
