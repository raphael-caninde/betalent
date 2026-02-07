<?php

namespace App\Services\Tools\GoogleCalendar;

use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Log;

class CalendarDateUtils
{
    public function formatDateForGoogleCalendar(string $date): string
    {
        if (preg_match('/^\d{4}-\d{2}-\d{2}$/', $date)) {
            return $date;
        }

        $formats = ['d/m/Y', 'Y/m/d', 'd-m-Y', 'Y-m-d', 'j/n/Y', 'j-n-Y'];

        foreach ($formats as $format) {
            $dateObj = \DateTime::createFromFormat($format, $date);

            if ($dateObj !== false) {
                return $dateObj->format('Y-m-d');
            }
        }

        Log::channel('google_calendar')->warning('Não foi possível converter a data para o formato YYYY-MM-DD', [
            'data_original' => $date,
        ]);

        return $date;
    }

    public function calculateEndTime(string $startTime, ?int $duration = null): string
    {
        $durationMinutes = $duration ?? 50;

        try {
            $startCarbon = Carbon::createFromFormat('H:i:s', $startTime);
            $endCarbon   = $startCarbon->copy()->addMinutes($durationMinutes);

            return $endCarbon->format('H:i');
        } catch (\Exception $e) {
            try {
                $startCarbon = Carbon::createFromFormat('H:i', $startTime);
                $endCarbon   = $startCarbon->copy()->addMinutes($durationMinutes);

                return $endCarbon->format('H:i');
            } catch (\Exception $e2) {
                Log::channel('google_calendar')->error('Failed to parse time with Carbon', [
                    'startTime' => $startTime,
                    'duration'  => $duration,
                    'error1'    => $e->getMessage(),
                    'error2'    => $e2->getMessage(),
                ]);

                throw new \InvalidArgumentException("Invalid time format: {$startTime}");
            }
        }
    }

    public function ensureTimeFormat(string $time): string
    {
        return (strlen($time) === 5) ? $time . ':00' : $time;
    }
}
