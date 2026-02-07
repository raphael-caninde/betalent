<?php

namespace App\Http\Controllers;

use App\Models\City;
use App\Models\Enterprise;
use App\Services\Enterprise\EnterpriseServiceContract;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class AvailabilitieController extends Controller
{
    private EnterpriseServiceContract $enterpriseService;

    public function __construct(
        EnterpriseServiceContract $enterpriseServiceContract
    ) {
        $this->enterpriseService = $enterpriseServiceContract;
    }

    public function __invoke(Request $request)
    {
        try {

            $search = $request->input('search', '');
            $city = $request->input('city', '');

            $cities = City::all();

            $enterprises = Enterprise::where('show_availabilitie', true)
                                            ->with(['address.city', 'constructionCompany'])  
                                            ->when($search, function ($query, $search) {
                                                $query->where('name', 'LIKE', '%' . $search . '%');
                                            })
                                            ->when($city, function ($query, $city) {
                                                $query->whereHas('address.city', function ($query) use ($city) {
                                                    $query->where('description', 'LIKE', "%$city%");
                                                });
                                            })
                                            ->get();
 
            $enterpriseService = $this->enterpriseService;

            $enterprises->map(function ($enterprise) use ($enterpriseService) {
                $enterprise->showRoute = route('enterprise-details.show', [$enterprise->address->city->slug, $enterprise->address->city->state, $enterprise->slug]);
                return $enterprise;
            });

            return view('site.availabilitie.index', compact('enterprises' ,'cities'));
        } catch (\Exception $exception) {
            Log::error("Error on ". self::class, [
            'exception' => $exception,
            'code' => 'error_availabilitieController_invoke'
            ]);
        }
    }
}
 