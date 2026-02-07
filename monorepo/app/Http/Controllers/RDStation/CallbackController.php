<?php

namespace App\Http\Controllers\RDStation;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class CallbackController extends Controller
{
    public function __invoke(Request $request)
    {
        Log::debug("CALLBACK", [$request->all()]);
    }
}
