<?php

declare(strict_types = 1);

namespace App\Services\Frequencies;

use App\Models\{Appointment, Frequencies};
use App\Traits\CacheableTrait;
use Illuminate\Support\Facades\{DB, Log, Redirect};

class FrequencieService implements FrequenciesServiceInterface
{
    use CacheableTrait;
    public function update(array $data)
    {
        DB::beginTransaction(); // Inicia a transação

        try {

            $appointment_id = $data['appointment_id'];
            $presence       = $data['presence'];

            $appointment = Appointment::query()
                ->select(['id', 'presence'])
                ->where('id', $appointment_id)
                ->first();

            if (!$appointment) {
                return Redirect::back()->withErrors('error', 'Sessão não encontrada');
            }

            //dd($appointment);

            $setPresence = !$presence;

            $appointment->presence = $setPresence;
            $appointment->save();

            Frequencies::updateOrCreate(
                ['appointment_id' => $appointment_id],
                [
                    'appointment_id' => $appointment_id,
                    'presence'       => $setPresence,
                ]
            );

            $this->forgetCache($this->getCacheKeyAppointmentsByPatient(auth()->id()));
            $this->forgetCache($this->getCacheKeyAppointmentsFilterOnDashboard(auth()->id()));

            DB::commit(); // Confirma a transação

        } catch (\Throwable $th) {

            Log::error('Erro ao atualizar frequência.', [
                'appointment_id' => $appointment_id,
                'presence'       => $presence,
                'setPresence'    => !$presence,
            ]);

            DB::rollBack(); // Reverte a transação em caso de erro

        }

    }
}
