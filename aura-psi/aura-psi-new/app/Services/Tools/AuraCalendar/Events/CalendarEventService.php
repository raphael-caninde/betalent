<?php

declare(strict_types = 1);

namespace App\Services\Tools\AuraCalendar\Events;

use Carbon\Carbon;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\Auth;

class CalendarEventService implements CalendarEventServiceInterface
{
    public $user_id;

    public function __construct()
    {
        $this->user_id = Auth::id();
    }

    public function allEvents(): Collection
    {
        // Retornar com o paciente do evento
        return auth()->user()->calendarEvents()->with('patient')->get();
    }

    /**
     * Busca todos os eventos de um usuário para um determinado mês e ano.
     *
     * @param int $year O ano desejado.
     * @param string|int $month O mês desejado (ex: '8' ou 8 para Agosto).
     * @return \Illuminate\Database\Eloquent\Collection
     */
    public function getEventsFrom(int $year, $month): Collection
    {
        $startDate = Carbon::createFromDate($year, $month, 1)->startOfDay();
        $endDate   = Carbon::createFromDate($year, $month, 1)->endOfMonth()->endOfDay();

        return auth()->user()->calendarEvents()
            ->whereBetween('date', [$startDate, $endDate])
            ->get();
    }
}
