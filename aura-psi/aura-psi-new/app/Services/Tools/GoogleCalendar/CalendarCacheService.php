<?php

namespace App\Services\Tools\GoogleCalendar;

use App\Traits\CacheableTrait;

class CalendarCacheService
{
    use CacheableTrait;

    public function cleanCache(int $userId): void
    {
        $cacheKey = $this->getCacheKeyAlerts($userId);
        $this->forgetCache($cacheKey);

        $cacheKey = $this->getCacheKeyAppointmentsAll($userId);
        $this->forgetCache($cacheKey);
    }

    public function cleanAllAppointmentCaches(int $userId): void
    {
        $this->forgetCache($this->getCacheKeyAppointmentsFilterByWeekDay($userId));
        $this->forgetCache($this->getCacheKeyAppointmentsByPatient($userId));
        $this->forgetCache($this->getCacheKeyAppointmentsAll($userId));
        $this->forgetCache($this->getCacheKeyAppointmentsFilterOnDashboard($userId));
        $this->forgetCache($this->getCacheKeyAllAppointmentsInAllSessionsPage($userId));
        $this->forgetCache($this->getCacheKeyTodayAppointmentsInTodayPage($userId));
        $this->forgetCache($this->getCacheKeyTodayAppointments($userId));
        $this->forgetCache($this->getCacheKeyAllAppointmentsOrderBy($userId, 'date', 'DESC'));
        $this->forgetCache($this->getCacheKeyUserWithPatientsAndAppointments($userId));
        $this->forgetCache($this->getCacheKeyCalendarAppointments($userId));
    }
}
