<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class SimulatorController extends Controller
{
    public function __invoke(Request $request)
    {
        return view('site.client.simulator.index');
    }
}
