<?php

namespace App\Jobs;

use App\Models\Appointment;
use App\Services\Tools\GoogleCalendar\CalendarService;
use App\Traits\CacheableTrait;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\{Log};
use Throwable;

class HandleCreateEventOnGoogleCalendar implements ShouldQueue
{
    use Queueable;
    use CacheableTrait;

    public array $appointment_ids;

    public int $user_id;

    public $tries = 3;

    public $backoff = 60; // 1 minuto entre tentativas

    /**
     * Create a new job instance.
     */
    public function __construct(array $appointment_ids, $user_id)
    {
        $this->appointment_ids = $appointment_ids;
        $this->user_id         = $user_id;
    }

    /**
     * Execute the job.
     */
    public function handle(CalendarService $calendarService): void
    {
        Log::channel('google_calendar')->info('Iniciando job para criar os eventos no Google Calendar', [
            'appointment_ids' => $this->appointment_ids,
        ]);

        $cacheKey = $this->getCacheKeyAppointmentsAll($this->user_id);
        $this->forgetCache($cacheKey);

        //fazer uma requisição post enviando o array de appointment_ids e o user_id para https://n8n.tresweb.com.br/webhook-test/3917b2a1-3ea6-4575-8400-d8e933a38de6
        // $response = Http::post('https://n8n.tresweb.com.br/webhook-test/3917b2a1-3ea6-4575-8400-d8e933a38de6', [
        //     'appointment_ids' => $this->appointment_ids,
        //     'user_id'         => $this->user_id,
        // ]);

        foreach ($this->appointment_ids as $appointment_id) {
            try {

                // Buscar o agendamento pelo ID com suas relações
                $appointment = Appointment::with(['patient', 'user'])->find($appointment_id);

                if (!$appointment) {
                    Log::channel('google_calendar')->warning('Agendamento não encontrado', [
                        'appointment_id' => $appointment_id,
                        'user_id'        => $this->user_id,
                        'time'           => now()->format('Y-m-d H:i:s'),
                    ]);

                }

                Log::channel('google_calendar')->info('Agendamento encontrado com sucesso', [
                    'appointment_id' => $appointment_id,
                    'patient_id'     => $appointment->patient_id,
                    'date'           => $appointment->date,
                    'user_id'        => $this->user_id,
                    'time'           => now()->format('Y-m-d H:i:s'),
                ]);

                if (empty($appointment->user->google_calendar_access_token)) {
                    Log::channel('google_calendar')->warning('Usuário não autenticado no Google Calendar', [
                        'appointment_id' => $appointment_id,
                        'user_id'        => $this->user_id,
                        'time'           => now()->format('Y-m-d H:i:s'),
                    ]);

                    continue;
                }

                // Criar evento no Google Calendar
                $result = $calendarService->createEvent($appointment, $appointment->user);

                if ($result) {
                    Log::channel('google_calendar')->info('Evento criado com sucesso no Google Calendar', [
                        'appointment_id' => $appointment_id,
                        'event_id'       => $appointment->event_id,
                        'user_id'        => $this->user_id,
                        'time'           => now()->format('Y-m-d H:i:s'),
                    ]);
                } else {
                    Log::channel('google_calendar')->error('Falha ao criar evento no Google Calendar', [
                        'appointment_id' => $appointment_id,
                        'user_id'        => $this->user_id,
                        'time'           => now()->format('Y-m-d H:i:s'),
                    ]);
                }
            } catch (Throwable $e) {
                Log::channel('google_calendar')->error('Exceção ao criar evento no Google Calendar', [
                    'appointment_id' => $appointment_id,
                    'error'          => $e->getMessage(),
                    'file'           => $e->getFile(),
                    'line'           => $e->getLine(),
                    'user_id'        => $this->user_id,
                    'time'           => now()->format('Y-m-d H:i:s'),
                ]);
            }
        }
    }

    public function failed(Throwable $exception): void
    {
        Log::channel('google_calendar')->error('Erro ao criar eventos no Google Calendar', [
            'appointment_ids' => $this->appointment_ids,
            'error'           => $exception->getMessage(),
            'file'            => $exception->getFile(),
            'line'            => $exception->getLine(),
            'user_id'         => $this->user_id,
            'time'            => now()->format('Y-m-d H:i:s'),
        ]);
    }
}
