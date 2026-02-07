<?php

namespace App\Http\Controllers;

use App\Models\Enterprise;
use App\Models\Property;
use App\Services\TrailSimulator\TrailSimulatorServiceContract;
use Illuminate\Contracts\Foundation\Application;
use Illuminate\Contracts\View\Factory;
use Illuminate\Contracts\View\View;
use Illuminate\Http\RedirectResponse;

class ShowPropertiesController extends Controller
{
    private TrailSimulatorServiceContract $trailSimulatorService;

    public function __construct(TrailSimulatorServiceContract $trailSimulatorServiceContract)
    {
        $this->trailSimulatorService = $trailSimulatorServiceContract;
    }

    /**
     * @param string $propertySlug
     * @return View|Factory|RedirectResponse|Application
     */
    public function __invoke(string $propertySlug): View|Factory|RedirectResponse|Application
    {
        $property = Property::whereSlug($propertySlug)
            ->doesntHave('trail')
            ->with('enterprise.address.city')
            ->with('enterprise.features')
            ->with('enterprise.constructionCompany')
            ->first();

        if (empty($property)) {
            return redirect()->route('site');
        }

        $installmentValue = number_format($this->trailSimulatorService->simulateInstallment(0, $property->value, null), 2, ',', '.');

        $features = $this->formatFeatures($property->toArray());

        $enterprises = Enterprise::with('address.city')
            ->where('show_site', true)
            ->orderBy('created_at', 'desc')
            ->get();

        $enterprises->map(function ($enterprise)  {
            $enterprise->showRoute = route('enterprise.show', [$enterprise->slug]);
        });

        return view('site.property.show', compact('property', 'features', 'installmentValue', 'enterprises'));
    }

    private function formatFeatures(array $property): array
    {
        return [
            'square_meter' => [
                'active' => (bool) $property['square_meter'],
                'label' => $property['square_meter'],
            ],
            'solar_position' => [
                'active' => (bool) $property['solar_position'],
                'label' => $property['solar_position']
            ],
            'floor' => [
                'active' => (bool) $property['floor'],
                'label' => $this->formatFeatureFloor((int) $property['floor'])
            ],
            'grill' => [
                'active' => (bool) $property['grill'],
                'label' => ($property['grill'] > 1 ? 'churrasqueiras' : 'churrasqueira')
            ],
            'balcony' => [
                'active' => (bool) $property['balcony'],
                'label' => ($property['balcony'] > 1 ? 'sacadas' : 'sacada')
            ],
            'bedroom_number' => [
                'active' => (bool) $property['bedroom_number'],
                'label' => $property['bedroom_number'] . ($property['bedroom_number'] > 1 ? ' quartos' : ' quarto')
            ],
            'bathroom_number' => [
                'active' => (bool) $property['bathroom_number'],
                'label' => $property['bathroom_number'] . ($property['bathroom_number'] > 1 ? ' banheiros' : ' banheiro')
            ],
            'suites_number' => [
                'active' => (bool) $property['suites_number'],
                'label' => $property['suites_number'] . ($property['suites_number'] > 1 ? ' suites' : ' suite')
            ],
            'parking_number' => [
                'active' => (bool) $property['parking_number'],
                'label' => $property['parking_number'] . ($property['parking_number'] > 1 ? ' vagas' : ' vaga')
            ],
        ];
    }

    private function formatFeatureFloor(int $floor): string
    {
        if ($floor == 0) {
            return "térreo";
        }

        return $floor . "° andar";
    }
}
