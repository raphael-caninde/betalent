<?php

namespace App\Http\Controllers;

class AgencyController extends Controller
{
    public function __invoke()
    {
        return view('site.lp.agency');
    }
}
