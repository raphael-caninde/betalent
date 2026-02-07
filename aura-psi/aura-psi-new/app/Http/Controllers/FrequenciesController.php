<?php

namespace App\Http\Controllers;

use App\Services\Frequencies\{FrequenciesServiceInterface};
use App\Traits\CacheableTrait;
use Illuminate\Http\Request;

class FrequenciesController extends Controller
{
    use CacheableTrait;
    public function __construct(
        protected FrequenciesServiceInterface $frequencieService
    ) {

    }
    public function update(Request $request)
    {

        $this->frequencieService->update($request->all());
        $this->forgetCache($this->getCacheKeyAppointmentsFilterOnDashboard(auth()->id()));
    }
}
