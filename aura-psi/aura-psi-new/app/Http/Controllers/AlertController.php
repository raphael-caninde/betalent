<?php

namespace App\Http\Controllers;

use App\Events\AlertMakeRead;
use App\Models\Alert;
use App\Traits\CacheableTrait;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\{Log};

class AlertController extends Controller
{
    use CacheableTrait;

    public function index()
    {
        $user   = auth()->user();
        $key    = $this->getCacheKeyAlerts($user->id);
        $alerts = $this->rememberCache($key, 60, function () {
            return Alert::where('user_id', auth()->user()->id)->where('is_read', false)->get();

        });

        return response()->json($alerts);
    }

    public function read(Request $request, Alert $alert)
    {
        $user = auth()->user();

        try {
            // $alert->is_read = true;
            // $alert->save();
            $alert->delete();

            $this->forgetCache($this->getCacheKeyAlerts($user->id));
            //event(new AlertMakeRead($user->id, $alert->id));

            return redirect()->back()->with('success', 'Alerta marcado como lido');

        } catch (\Exception $e) {

            Log::error($e->getMessage());

        }
    }

    public function readAll()
    {

        $user = auth()->user();

        try {

            $alerts = Alert::where('user_id', $user->id)->get();

            foreach ($alerts as $alert) {
                $alert->delete();
            }

            $this->forgetCache($this->getCacheKeyAlerts($user->id));

            return redirect()->back()->with('success', 'Todos os alertas foram marcados como lidos');

        } catch (\Exception $e) {
            Log::error($e->getMessage());
        }
    }
}
