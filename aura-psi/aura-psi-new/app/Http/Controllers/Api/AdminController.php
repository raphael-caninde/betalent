<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;

class AdminController extends Controller
{
    public function growthPercentage()
    {
        $growthPercentage = 11.01;

        return response()->json(['growthPercentage' => $growthPercentage]);
    }
}
