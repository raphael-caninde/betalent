<?php

namespace App\Http\Controllers;

use App\Models\City;
use App\Models\Enterprise;
use App\Services\Enterprise\EnterpriseServiceContract;
use App\Services\TrailSimulator\TrailSimulatorServiceContract;
use Illuminate\Support\Facades\Log;
use App\Models\Property;

class HomeController extends Controller
{
    private TrailSimulatorServiceContract $trailSimulatorService;
    private EnterpriseServiceContract $enterpriseService;

    public function __construct(
        TrailSimulatorServiceContract $trailSimulatorServiceContract,
        EnterpriseServiceContract $enterpriseServiceContract
    ) {
        $this->trailSimulatorService = $trailSimulatorServiceContract;
        $this->enterpriseService = $enterpriseServiceContract;
    }

    public function __invoke()
    {
        $enterprises = Enterprise::with('address.city')
            ->where('show_site', true)
            ->orderBy('created_at', 'desc')
            ->get();

        $trailService = $this->trailSimulatorService;
        $enterpriseService = $this->enterpriseService;

        $enterprises->map(function ($enterprise) use ($trailService, $enterpriseService) {
            $enterprise->calculatedInstallment = number_format($trailService->simulateInstallment(0, $enterprise->unity_media_value, null), 2, ',', '.');
            $enterprise->showRoute = route('enterprise.show', [$enterprise->slug]);
            $enterprise->features = $enterpriseService->formatFeatures($enterprise->toArray());

            return $enterprise;
        });

        $properties = Property::with('enterprise.address.city')
            ->whereHas('enterprise', function ($query) {
                $query->where('show_site', true);
            })
            ->doesntHave('trail')
            ->limit(6)
            ->orderBy('created_at', 'desc')
            ->get();

        $properties->map(function ($property) use ($trailService, $enterpriseService) {
            $property->address = $property->enterprise->address;
            unset($property->enterprise);
            $property->calculatedInstallment = number_format($trailService->simulateInstallment(0, $property->value, null), 2, ',', '.');
            $property->showRoute = route('property.show', [$property->slug]);

            return $property;
        });

        $cities = City::query()->select('id', 'description')->get();

        return view('site.home', compact('enterprises', 'properties', 'cities'));
    }
}
