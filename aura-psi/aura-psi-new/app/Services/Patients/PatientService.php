<?php

declare(strict_types=1);

namespace App\Services\Patients;

use App\Enums\Cache\CacheKeysEnum;
use App\Jobs\DeleteGoogleCalendarEventJob;
use App\Models\Contact;
use App\Models\Patients\{Patient, PatientSetting};
use App\Traits\CacheableTrait;
use Illuminate\Support\Facades\{Auth, Log, Validator};
use Illuminate\Support\Facades\{Cache, DB};

class PatientService implements PatientServiceInterface
{
    use CacheableTrait;

    public function all()
    {
        $cacheKey = CacheKeysEnum::PATIENTS->key();

        $patients = cache()->rememberForever($cacheKey, function () {
            return Patient::with(['settings', 'appointmentSetting', 'paymentSetting'])
                ->orderBy('name', 'asc')
                ->get();
        });

        return $patients;
    }

    public function getPatientsWithAppointments()
    {
        return   Patient::whereHas('appointments')  // Filtra apenas os pacientes que possuem agendamentos
            ->with(['appointments' => function ($query) {
                $query->orderBy('date', 'asc')   // Ordena por data
                    ->orderBy('start_time', 'asc') // Ordena por horário de início
                    ->orderBy('end_time', 'asc');   // Ordena por horário de término
            }])->get();
    }

    public function find(int $id): Patient|null
    {
        return Patient::find($id);
    }

    public function create(array $data)
    {
        DB::beginTransaction(); // Inicia a transação

        try {
            // --- Cria paciente ---
            $patient = Patient::create([
                'user_id'   => $data['patient_data']['user_id'],
                'name'      => $data['patient_data']['name'],
                'country'   => $data['patient_data']['country'],
                'phone'     => $this->sanitizePhone($data['patient_data']['phone']),
                'birthdate' => $this->parseBirthdate($data['patient_data']['birthdate']),
            ]);

            // --- Cria configurações de agendamento ---
            $patient->appointmentSetting()->create([
                'weekday'          => $data['appointment_settings']['weekday'],
                'start_time'       => $data['appointment_settings']['time'],
                'recurrence'       => $data['appointment_settings']['recurrence'],
                'send_reminder'    => $data['appointment_settings']['send_reminder'],
                'send_reminder_at' => $data['appointment_settings']['send_reminder_at'],
            ]);

            // --- Cria configurações de pagamento ---
            $patient->paymentSetting()->create([
                'recurrence'          => $data['payment_settings']['recurrence'],
                'recurrence_cycle'    => $data['payment_settings']['recurrence_cycle'],
                'recurrence_duration' => $data['payment_settings']['recurrence_duration'],
                'price'               => $data['payment_settings']['price'],
                'send_billing'        => $data['payment_settings']['send_billing'],
                'send_billing_at'     => $data['payment_settings']['send_billing_at'],
                'billing_date'        => $data['payment_settings']['billing_date'],
            ]);

            DB::commit();

            $this->cleanThisCache();

            return $patient;
        } catch (\Exception $e) {

            // Reverte a transação em caso de falha
            DB::rollBack();

            Log::channel('patients')->error($e->getMessage());

            return null;
        }
    }

    public function update(Patient $patient, array $data): ?Patient
    {
        try {
            //            $this->createOrUpdatePatientSetting(
            //                [
            //                    'patient_id' => $patient->id, // Critério de busca
            //                ],
            //                [
            //                    'recurrence'               => $data['recurrence'],
            //                    'value'                    => $data['value'],
            //                    'automatic_billing'        => $data['automatic_billing'],
            //                    'automatic_reminder'       => $data['automatic_reminder'],
            //                    'billing_type'             => $data['billing_type'],
            //                    'billing_at'               => $data['billing_at'],
            //                    'synchronize_with_finance' => $data['synchronize_with_finance'],
            //                    'appointment_start'        => $data['appointment_start'],
            //                    'appointment_end'          => $data['appointment_end'],
            //                ]
            //            );

            // Parse birthdate if present
            if (isset($data['birthdate']) && !empty($data['birthdate'])) {
                $data['birthdate'] = $this->parseBirthdate($data['birthdate']);
            }

            $patient->update($data);
            $this->cleanThisCache();

            return $patient;
        } catch (\Exception $e) {
            Log::channel('patients')->error($e->getMessage());

            return null;
        }
    }

    public function destroy(Patient $patient): bool
    {
        try {
            // EXCLUIR AS SESSÕES NO GOOGLE CALENDAR
            $appointments = $patient->appointments;

            $user = $patient->user;

            if ($appointments->isNotEmpty()) {
                $this->cleanThisCache();
                $patient->delete();

                return true;
            }

            foreach ($appointments as $appointment) {
                if (!is_null($appointment->event_id)) {
                    //excluir no google calendar
                    DeleteGoogleCalendarEventJob::dispatch($appointment->event_id, $user);
                }
            }

            // Limpar cache e excluir o paciente
            $this->cleanThisCache();
            $patient->delete();

            return true;
        } catch (\Exception $e) {
            Log::channel('patients')->error($e->getMessage());

            return false;
        }
    }

    public function storeContact(Patient $patient, array $data)
    {

        $validateData = Validator::make($data, [
            'name'             => 'required|string|max:100',
            'type'             => 'required|string|max:100',
            'phone'            => 'required|string|max:100',
            'billing_receiver' => 'boolean',
        ]);

        if ($validateData->fails()) {
            return redirect()->back()->withErrors($validateData->errors(), 'error');
        }

        try {
            $patient->contacts()->create($validateData->validated());

            return redirect()->back();
        } catch (\Exception $e) {
            Log::channel('patients')->error($e->getMessage());

            return redirect()->back()->withErrors('Não foi possivel criar o contato', 'error');
        }
    }

    public function updateContact(Contact $contact, array $data)
    {
        try {

            $validateData = Validator::make($data, [
                'name'             => 'required|string|max:100',
                'type'             => 'required|string|max:100',
                'phone'            => 'required|string|max:100',
                'billing_receiver' => 'boolean',
            ]);

            if ($validateData->fails()) {
                return redirect()->back()->withErrors($validateData->errors());
            }

            $contact->update($validateData->validated());

            return redirect()->back();
        } catch (\Exception $e) {
            Log::channel('patients')->error($e->getMessage());

            return redirect()->back()->withErrors('Não foi possivel editar o contato', 'error');
        }
    }

    public function destroyContact(Contact $contact)
    {
        try {
            $contact->delete();

            return redirect()->back();
        } catch (\Exception $e) {
            Log::error($e->getMessage());

            return redirect()->back()->withErrors('Não foi possivel deletar o contato', 'error');
        }
    }

    public function updateInfo(Patient $patient, array $data)
    {
        try {
            $patient->update($data);

            return redirect()->back();
        } catch (\Exception $e) {
            Log::error($e->getMessage());

            return redirect()->back()->withErrors('Não foi possivel atualizar as informações do paciente', 'error');
        }
    }

    public function cleanThisCache(): void
    {
        $cacheKey = CacheKeysEnum::PATIENTS->key();
        Cache::forget($cacheKey);
        $key = $this->getCacheKeyPatientsInCreateWithIA(Auth::user()->id);
        Cache::forget($key);
    }

    public function createOrUpdatePatientSetting(array $criteria, array $data)
    {
        try {
            PatientSetting::updateOrCreate(
                $criteria,
                $data
            );
        } catch (\Exception $e) {
            Log::error($e->getMessage());
        }
    }

    private function parseBirthdate(string $birthdate): string
    {
        // Convert Brazilian date format (DD/MM/YYYY) to MySQL date format (YYYY-MM-DD)
        if (preg_match('/^(\d{2})\/(\d{2})\/(\d{4})$/', $birthdate, $matches)) {
            return $matches[3] . '-' . $matches[2] . '-' . $matches[1]; // YYYY-MM-DD
        }

        // If already in correct format or other format, return as is
        return $birthdate;
    }

    private function sanitizePhone(?string $phone): string
    {
        return $phone ? preg_replace('/\D+/', '', $phone) : '';
    }
}
