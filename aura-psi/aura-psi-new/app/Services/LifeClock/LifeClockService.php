<?php

declare(strict_types = 1);

namespace App\Services\LifeClock;

use App\Models\LifeClock;
use App\Traits\CacheableTrait;
use Illuminate\Support\Facades\{Auth, Log};

class LifeClockService implements LifeClockServiceInterface
{
    use CacheableTrait;

    public function find(int $id)
    {
        try {
            return LifeClock::find($id);

        } catch (\Exception $e) {
            Log::error($e->getMessage());

            return null;
        }
    }

    public function createOrUpdate(array $appointments, $action = 'increase')
    {

        // try {
        //     $user          = Auth::user();
        //     $userTimeSaved = $user->timeSavedWithAura;
        //     $minutes_saved = count($appointments) * 3;

        //     if ($action == 'increase') {
        //         $minutes = is_null($userTimeSaved) ? $minutes_saved : $userTimeSaved->minutes + $minutes_saved;
        //     } else {
        //         $minutes = is_null($userTimeSaved) ? $minutes_saved : max(0, $userTimeSaved->minutes - $minutes_saved);
        //     }

        //     LifeClock::updateOrCreate(['user_id' => $user->id], ['minutes' => $minutes]);
        //     $this->forgetCache($this->getCacheKeyUserWithRelationships($user->id));

        // } catch (\Exception $e) {
        //     Log::error($e->getMessage());

        //     return null;
        // }
    }

}
