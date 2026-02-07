<?php

namespace App\Http\Controllers\Tools\Drive\Access;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Cache;

class LockDriveController extends Controller
{
    public function __invoke(Request $request)
    {
        $user = Auth::user();

        Cache::forget('document_access_' . $user->id);

        return redirect()->route('tool.drive.locked')
            ->with('success', 'Acesso bloqueado');
    }
}
