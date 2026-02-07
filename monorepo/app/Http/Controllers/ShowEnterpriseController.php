<?php

namespace App\Http\Controllers;

use App\Models\Enterprise;
use App\Models\Property;
use App\Services\TrailSimulator\TrailSimulatorServiceContract;
use Illuminate\Contracts\Foundation\Application;
use Illuminate\Contracts\View\Factory;
use Illuminate\Contracts\View\View;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Log;

class ShowEnterpriseController extends Controller
{
    private TrailSimulatorServiceContract $trailSimulatorService;

    public function __construct(TrailSimulatorServiceContract $trailSimulatorServiceContract)
    {
        $this->trailSimulatorService = $trailSimulatorServiceContract;
    }

    /**
     * @param string $enterpriseSlug
     * @return View|Factory|RedirectResponse|Application
     */
    public function __invoke(string $enterpriseSlug): View|Factory|RedirectResponse|Application
    {
        try {
            $enterprise = Enterprise::where('slug', $enterpriseSlug)
                ->with('address.city')
                ->with('features')
                ->with('properties')
                ->with('constructionCompany')
                ->first();

            if (empty($enterprise)) {
                return redirect()->route('site');
            }

            $installmentValue = number_format($this->trailSimulatorService->simulateInstallment(0, $enterprise->unity_media_value, null), 2, ',', '.');

            $features = $this->formatFeatures($enterprise->toArray());

            $whatsappMessage = "Ola, tenho interesse no $enterprise->name e quero mais informações!";


            $enterprises = Enterprise::with('address.city')
                ->where('show_site', true)
                ->orderBy('created_at', 'desc')
                ->get();

            $enterprises->map(function ($enterprise)  {
                $enterprise->showRoute = route('enterprise.show', [$enterprise->slug]);
            });

            $properties = Property::with('enterprise.address.city')
                ->whereHas('enterprise', function ($query) {
                    $query->where('show_site', true);
                })
                ->doesntHave('trail')
                ->limit(6)
                ->orderBy('created_at', 'desc')
                ->get();

            $properties->map(function ($property) {
                $property->showRoute = route('property.show', [$property->slug]);
            });

            return view('site.enterprise', compact('enterprise', 'features', 'installmentValue', 'whatsappMessage', 'enterprises', 'properties'));
        } catch (\Exception $exception) {
            Log::error("Error on ". self::class, [
                'exception' => $exception,
                'code' => 'error_showEnterpriseController_invoke'
            ]);

            return redirect()->route('site');

        }
    }

    private function formatFeatures(array $enterprise): array
    {
        return [
            'size' => [
                'active' => (bool) $enterprise['units_min_size'] != 0 && $enterprise['units_max_size'] != 0,
                'label' => $enterprise['units_min_size'] . " a " . $enterprise['units_max_size'] . "m²",
            ],
            'bedroom' => [
                'active' => (bool) $enterprise['units_min_bedroom'] != 0 || $enterprise['units_max_bedroom'] != 0,
                'label' => $this->formatFeatureGeneric($enterprise['units_min_bedroom'], $enterprise['units_max_bedroom'], 'quarto', 'quartos')
            ],
            'bathroom' => [
                'active' => (bool) $enterprise['units_min_bedroom'] != 0 || $enterprise['units_max_bedroom'] != 0,
                'label' => $this->formatFeatureGeneric($enterprise['units_min_bedroom'], $enterprise['units_max_bedroom'], 'banheiro', 'banheiros')
            ],
            'bathroom_suites' => [
                'active' => (bool) $enterprise['units_min_bathroom_suites'] != 0 || $enterprise['units_min_bathroom_suites'] != 0,
                'label' => $this->formatFeatureGeneric($enterprise['units_min_bathroom_suites'], $enterprise['units_max_bathroom_suites'], 'suite', 'suites')
            ],
            'parking' => [
                'active' => (bool) $enterprise['units_min_parking'] != 0 || $enterprise['units_max_parking'] != 0,
                'label' => $this->formatFeatureParking($enterprise['units_min_parking'], $enterprise['units_max_parking'])
            ],
        ];
    }

    private function formatFeatureParking(string $minValue, string $maxValue)
    {
        if ($maxValue == 1) {
            return "até 1 vaga";
        }

        return "até $maxValue vagas";
    }

    private function formatFeatureGeneric(string $minValue, string $maxValue, string $singular, string $plural): string
    {
        if ($minValue == $maxValue) {
            if ($maxValue == 1) {
                return "1 $singular";
            }

            return "$minValue $plural";
        }

        return "$minValue e $maxValue $plural";
    }
}
