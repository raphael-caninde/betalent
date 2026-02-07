<?php

namespace App\Http\Controllers\Tools\Drive\Access;

use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class LockedPageController extends Controller
{
    public function __invoke() 
    {
        $user = Auth::user();

        return Inertia::render('Tools/Document/DocumentAccess', [
            'user' => $user
        ]);
    }
}
