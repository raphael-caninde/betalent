<?php

declare(strict_types = 1);

namespace App\Services\Tools\Appointment;

use App\Enums\FollowUps\FollowUpTypeEnum;
use App\Enums\Tools\Appointments\{AppointmentNotifyStatus, AppointmentTypeEnum};
use App\Enums\Tools\Appointments\AppointmentStatusEnum;
use App\Enums\Tools\Finance\{ToolFinancePaymentRecurrence, ToolFinanceStatusEnum, ToolFinanceTypeEnum};
use App\Enums\Tools\Notifications\ToolNotificationStatusEnum;
use App\Http\Requests\{AppointmentStoreRequest, AppointmentUpdateRequest};
use App\Jobs\{CreateGoogleCalendarEventJob, SendRescheduleNotificationJob};
use App\Jobs\{DeleteGoogleCalendarEventJob, UpdateGoogleCalendarEventJob};
use App\Jobs\HandleCreateEventOnGoogleCalendar;
use App\Models\{Alert, FollowUp};
use App\Models\{Appointment, Finance, Package, PackageAppointment, User};
use App\Models\Patients\Patient;
use App\Services\Patients\{PatientServiceInterface};
use App\Services\Tools\Finance\FinanceServiceInterface;
use App\Services\Tools\GoogleCalendar\{CalendarService, CalendarServiceInterface};
use App\Traits\{CacheableTrait, PackageTrait};
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\{Auth, Log};
use Illuminate\Support\Facades\{Cache, DB};
use Illuminate\Validation\ValidationException;

class AppointmentService implements AppointmentServiceInterface
{
    use CacheableTrait;
    use PackageTrait;

    public $user_id;

    public function __construct(
        protected FinanceServiceInterface $financeService,
        protected PatientServiceInterface $patientService,
        protected CalendarServiceInterface $calendarService,
    ) {
        $this->user_id = Auth::id();
    }

    public function all()
    {
        return $this->rememberCache($this->getCacheKeyAppointmentsAll($this->user_id), 60, function () {
            return Appointment::all();
        });
    }

    public function find(int|string $id)
    {
        try {
            return Appointment::find($id);
        } catch (\Exception $e) {
            Log::error($e->getMessage());

            return null;
        }
    }

    public function createIndividualAppointments(AppointmentStoreRequest $request)
    {

        DB::beginTransaction();

        try {

            $user = Auth::user();

            $patient_id                  = $request['patient_id'];
            $appointment_value           = floatval($request['session_price']);
            $recurrence                  = $request['recurrence'];
            $appointments                = $request['appointments'];
            $automatic_reminder          = $request['automatic_reminder'];
            $synchronize_with_finance    = $request['sync_with_finance'];
            $isSyncEnabledGoogleCalendar = $request['google_calendar_sync_enabled'];
            $meet_conference             = $request['meet_conference'];
            $appointment_type            = $request['appointment_type'];
            $meet                        = $request['meet'];

            if ($isSyncEnabledGoogleCalendar) {
                Alert::updateOrCreate(
                    ['user_id' => $user->id, 'title' => 'Sincronizando...', 'is_read' => false],
                    [
                        'type'    => 'info',
                        'title'   => 'Sincronizando...',
                        'message' => 'Suas sessões estão sendo sincronizadas com o Google Calendar, iremos te notificar assim que estiver tudo estiver pronto.',
                        'url'     => null,
                    ]
                );

                $cacheKey = $this->getCacheKeyAlerts($user->id);
                Cache::forget($cacheKey);
            }

            foreach ($appointments as $appointment) {
                $appointment_data = [
                    'user_id'            => Auth::id(),
                    'patient_id'         => $patient_id,
                    'value'              => $appointment_value,
                    'date'               => $appointment['date'],
                    'start_time'         => $appointment['start_time'],
                    'end_time'           => $appointment['end_time'],
                    'automatic_reminder' => $automatic_reminder,
                    'notify_at'          => $appointment['automatic_reminder_datetime'],
                    'recurrence'         => $recurrence,
                    'type'               => $appointment_type,
                ];

                // Criar cada sessão
                $appointment_created = Appointment::create($appointment_data);
                $appointment_created->load('patient');

                if ($appointment_created && $isSyncEnabledGoogleCalendar && $meet) {
                    $cacheKeyCleanUser = $this->getCacheKeyUserWithRelationships($user->id);
                    $this->forgetCache($cacheKeyCleanUser);

                    // Dispatch do job para criar o evento no Google Calendar de forma assíncrona
                    CreateGoogleCalendarEventJob::dispatch(
                        $appointment_created,
                        $user,
                        $meet,
                    );
                }

                if ($synchronize_with_finance) {

                    $notify_payment_at = $appointment['finance_reminder_datetime'];

                    $payment_recurrence = ToolFinancePaymentRecurrence::APPOINTMENT->value;

                    $appointment_date_custom_format = Carbon::parse($appointment['date'])->format('d/m/Y');

                    $data = [
                        'user_id'            => Auth::id(),
                        'patient_id'         => $patient_id,
                        'appointment_id'     => $appointment_created->id,
                        'date'               => $appointment['date'],
                        'paid_at'            => null,
                        'description'        => "Sessão do dia {$appointment_date_custom_format}",
                        'value'              => floatval($appointment_value),
                        'payment_recurrence' => $payment_recurrence,
                        'recurrence'         => $appointment_created->recurrence,
                        'automatic_reminder' => $request->input('sync_with_finance'),
                        'notify_payment_at'  => $notify_payment_at,
                        'type'               => AppointmentTypeEnum::INDIVIDUAL->value,
                    ];

                    $finance = Finance::create($data);
                }
            }

            // Limpa cache
            $this->cleanCache();

            DB::commit(); // Confirma a transação

        } catch (\Exception $e) {
            Log::channel('appointment')->error(
                $e->getMessage() . ' | Linha: ' . $e->getLine()
            );

            return redirect()->back()->withErrors(['errors' => 'Erro ao criar sessões. Por favor, tente novamente.']);
        }
    }

    public function create(AppointmentStoreRequest $request)
    {

        DB::beginTransaction(); // Inicia a transação

        try {
            $user_id = Auth::id();
            $package = null;
            $finance = null;

            $patient_id             = $request->input('patient_id');
            $appointment_value      = floatval($request->input('value'));
            $appointment_recurrence = $request->input('recurrence');
            $appointments           = $request->input('appointments');
            $automatic_reminder     = $request->input('automatic_reminder'); // Lembrete de confirmação
            $automatic_billing      = $request->input('automatic_billing');  // Cobrança de pagamento
            $billing_type           = $request->input('billing_type');

            if ($billing_type == ToolFinanceTypeEnum::PACKAGE->value) {
                $qtd_appointments    = count($appointments);
                $package_total_price = $qtd_appointments * $appointment_value;

                // Definindo o título do pacote --> exemplo: "Pacote de Dezembro"
                $explodedAppointmentDate = explode('-', $appointments[0]['appointment_date']);
                $monthString             = $explodedAppointmentDate[1];

                Carbon::setLocale('pt_BR');
                $package_month = Carbon::createFromFormat('m', $monthString)->translatedFormat('F');
                $package_month = strtoupper($package_month[0]) . substr($package_month, 1);

                $package_year  = $explodedAppointmentDate[0];
                $package_title = "Pacote de $package_month - $package_year";

                $package = Package::query()->create([
                    'user_id'           => $user_id,
                    'patient_id'        => $patient_id,
                    'total_price'       => $package_total_price,
                    'title'             => $package_title,
                    'description'       => "Pacote com $qtd_appointments sessões",
                    'automatic_billing' => $automatic_billing,
                    'notify_payment_at' => $request['billing_at'],
                    'payment_date'      => $request['payment_date'] == null ? $request['billing_at'] : $request['payment_date'],
                ]);
            }

            //Cria o evento no calendário
            $user = Auth::user();

            $isSyncEnabledGoogleCalendar = collect($request->input('appointments'))->map(function ($appointment) {
                return $appointment['google_calendar_sync_enabled'];
            })->contains(true);

            if ($isSyncEnabledGoogleCalendar) {
                Alert::updateOrCreate(
                    ['user_id' => $user->id, 'title' => 'Sincronizando...', 'is_read' => false],
                    [
                        'type'    => 'info',
                        'title'   => 'Sincronizando...',
                        'message' => 'Suas sessões estão sendo sincronizadas com o Google Calendar, iremos te notificar assim que estiver tudo estiver pronto.',
                        'url'     => null,
                    ]
                );

                $cacheKey = $this->getCacheKeyAlerts($user->id);
                Cache::forget($cacheKey);
            }

            foreach ($appointments as $appointment) {
                $appointment_data = [
                    'user_id'            => Auth::id(),
                    'patient_id'         => $patient_id,
                    'value'              => $appointment_value,
                    'date'               => $appointment['appointment_date'],
                    'start_time'         => $appointment['appointment_start'],
                    'end_time'           => $appointment['appointment_end'],
                    'automatic_reminder' => $automatic_reminder,
                    'notify_at'          => $appointment['notify_at'],
                    'recurrence'         => $appointment_recurrence,
                    'type'               => ($billing_type == ToolFinanceTypeEnum::PACKAGE->value) ? AppointmentTypeEnum::PACKAGE->value : AppointmentTypeEnum::INDIVIDUAL->value,
                ];

                // Criar cada sessão
                $appointment_created = Appointment::create($appointment_data);
                $appointment_created->load('patient');

                if ($appointment['google_calendar_sync_enabled'] && $appointment_created) {

                    //Cria o evento no calendário
                    $user = Auth::user();

                    $cacheKeyCleanUser = $this->getCacheKeyUserWithRelationships($user->id);
                    $this->forgetCache($cacheKeyCleanUser);

                    // Dispatch do job para criar o evento no Google Calendar de forma assíncrona
                    CreateGoogleCalendarEventJob::dispatch(
                        $appointment_created,
                        $user,
                        $appointment['meet_conference'],
                    );

                    //$this->calendarService->createEvent($appointment_created, $appointment['meet_conference']);

                }

                // Lança no financeiro
                if ($request->input('synchronize_with_finance')) {
                    // $notify_payment_at  = null;
                    $notify_payment_at = $appointment['notify_payment_at'];

                    $payment_recurrence = ToolFinancePaymentRecurrence::APPOINTMENT->value;

                    if ($automatic_billing) {
                        if ($billing_type == ToolFinanceTypeEnum::PACKAGE->value) {
                            $notify_payment_at  = $request->input('billing_at');
                            $payment_recurrence = ToolFinanceTypeEnum::PACKAGE->value;
                        }

                        // Converte para um objeto Carbon
                        $notify_payment_at = Carbon::parse($notify_payment_at)->format('Y-m-d H:i');
                    }

                    $appointment_date_custom_format = Carbon::parse($appointment['appointment_date'])->format('d/m/Y');

                    $data = [
                        'user_id'            => Auth::id(),
                        'patient_id'         => $patient_id,
                        'appointment_id'     => $appointment_created->id,
                        'date'               => $appointment['appointment_date'],
                        'paid_at'            => null,
                        'description'        => "Sessão do dia {$appointment_date_custom_format}",
                        'value'              => floatval($request->input('value')),
                        'payment_recurrence' => $payment_recurrence,
                        'recurrence'         => $appointment_created->recurrence,
                        'automatic_reminder' => $request->input('automatic_billing'),
                        'notify_payment_at'  => $notify_payment_at,
                        'type'               => ($billing_type == ToolFinanceTypeEnum::PACKAGE->value) ? AppointmentTypeEnum::PACKAGE->value : AppointmentTypeEnum::INDIVIDUAL->value,
                    ];

                    $finance = Finance::create($data);
                }

                //cria o relacionamento entre pacote, sessão, financeiro e usuario.
                if ($billing_type == ToolFinanceTypeEnum::PACKAGE->value) {
                    PackageAppointment::create([
                        'package_id'     => $package->id,
                        'appointment_id' => $appointment_created->id,
                        'finance_id'     => $finance->id,
                        'user_id'        => Auth::user()->id,
                    ]);
                }
            }

            // Limpa cache
            $this->cleanCache();

            DB::commit(); // Confirma a transação

        } catch (\Exception $e) {
            DB::rollBack(); // Reverte a transação em caso de erro
            Log::channel('appointment')->error($e->getMessage());
        }
    }

    public function update(AppointmentUpdateRequest $request)
    {
        try {

            $appointment = $this->find($request['appointment_id']);

            $old_notify_at = $appointment->notify_at;
            $new_notify_at = $request['notify_at'];

            $appointment->update([
                "date"               => $request['appointment_date'],
                "start_time"         => $request['appointment_start'],
                "end_time"           => $request['appointment_end'],
                "automatic_reminder" => $request['automatic_reminder'],
                "notify_at"          => ($request['automatic_reminder']) ? $request['notify_at'] : null,
                "notify_status"      => ($old_notify_at != $new_notify_at) ? AppointmentNotifyStatus::PROCESSING->value : $appointment->notify_status,
            ]);

            $this->cleanCache();
        } catch (\Exception $e) {
            Log::channel('appointment')->error($e->getMessage());

            return null;
        }
    }

    public function destroy(Appointment $appointment)
    {

        try {

            $user = Auth::user();

            $delete = $appointment->delete();

            if ($delete) {

                if ($appointment->event_id) {
                    DeleteGoogleCalendarEventJob::dispatch($appointment->event_id, $user);
                }

                //se a sessão não pertencer a um pacote, deleta os follow ups
                if (!$appointment->package) {
                    $appointment->followUps()->delete();
                }

                $this->cleanCache();

                return redirect()->back();
            }

            return redirect()->back()->withErrors(['error' => 'Erro ao deletar sessão. Por favor, tente novamente.']);
        } catch (\Exception $e) {
            DB::rollBack();

            Log::channel('appointment')->error($e->getMessage());

            return null;
        }
    }

    public function getAppointmentsByPatient(Patient|int|string $patient)
    {
        // $cacheKey = $this->getCacheKeyAppointmentsByPatient($this->user_id);

        // return $this->rememberCache($cacheKey, null, function () use ($patient) {
        //     return Appointment::where('patient_id', $patient->id)
        //         ->with('patient')
        //         ->orderBy('date', 'asc')
        //         ->orderBy('start_time', 'asc')
        //         ->orderBy('end_time', 'asc')
        //         ->where('type', '=', AppointmentTypeEnum::INDIVIDUAL->value)
        //         ->get();
        // });

        return Appointment::where('patient_id', $patient->id)
            ->with('patient')
            ->orderBy('date', 'asc')
            ->orderBy('start_time', 'asc')
            ->orderBy('end_time', 'asc')
            ->where('type', '=', AppointmentTypeEnum::INDIVIDUAL->value)
            ->get();
    }

    public function getPackagesByPatient(Patient|int|string $patient)
    {
        // $cacheKey = $this->getCacheKeyPackagesByPatientId($this->user_id);

        // return $this->rememberCache($cacheKey, null, function () use ($patient) {

        // });

        return Package::with('patient', 'appointments')
            ->where('patient_id', $patient->id)
            ->get();
    }

    /**
     * Reagenda sessão que foi alterada no modal do calendário ou nas sessões de hoje
     *
     */
    public function reschedule(Request $request, int $appointment_id)
    {

        try {
            $validationMessages = [
                'date.required'          => 'Obrigatória',
                'date.date'              => 'A data deve ser uma data válida',
                'date.after_or_equal'    => 'A data deve ser igual ou posterior à data atual',
                'start_time.required'    => 'Obrigatório',
                'start_time.date_format' => 'Formato de horário inválido. Por favor, use o formato HH:MM',
                'end_time.required'      => 'Obrigatório',
                'end_time.date_format'   => 'Horário inválido',
                //'end_time.after'                => 'O horário de término deve ser posterior ao horário de início.',
                'notify_at.date'                => 'A data do lembrete deve ser uma data válida',
                'notify_at.required'            => 'Obrigatório.',
                'notify_payment_at.required_if' => 'A data da cobrança é obrigatória.',
                'notify_at.required_if'         => 'A data do lembrete é obrigatória.',
                'automatic_reminder.required'   => 'Obrigatório.',
                'automatic_reminder.boolean'    => 'Valor inválido.',
            ];

            // Validação dos dados
            $validated = $request->validate([
                'date'       => 'required|date',
                'start_time' => 'required|date_format:H:i',
                'end_time'   => 'required|date_format:H:i',
                // 'notify_at'  => [
                //     'required_if:automatic_reminder,true',
                //     'nullable',
                //     'date',
                //     function ($attribute, $value, $fail) use ($request) {
                //         if (!$request->automatic_reminder) {
                //             return;
                //         }

                //         if (!$value) {
                //             return;
                //         }

                //         $notifyDateTime  = Carbon::parse($value);
                //         $sessionDateTime = Carbon::parse($request->date . ' ' . $request->start_time);

                //         if ($notifyDateTime->greaterThan($sessionDateTime)) {
                //             $fail('A data e hora do lembrete não pode ser depois da data e hora de inicio da sessão');
                //         }
                //     },
                // ],
                'notify_at'                  => 'required_if:automatic_reminder,true|date|nullable',
                'automatic_reminder'         => 'required|boolean|nullable',
                'payment_automatic_reminder' => 'required|boolean|nullable',
                'notify_payment_at'          => [
                    'required_if:payment_automatic_reminder,true',
                    'nullable',
                    'date',
                    // function ($attribute, $value, $fail) use ($request) {
                    //     if (!$request->payment_automatic_reminder) {
                    //         return;
                    //     }

                    //     if (!$value) {
                    //         return;
                    //     }

                    //     $notifyDateTime  = Carbon::parse($value);
                    //     $sessionDateTime = Carbon::parse($request->date . ' ' . $request->start_time);

                    //     if ($notifyDateTime->greaterThan($sessionDateTime) && $request->payment['type'] == ToolFinanceTypeEnum::INDIVIDUAL->value) {
                    //         $fail('A data e hora da cobrança não pode ser depois da data e hora de inicio da sessão');
                    //     }
                    // },
                ],
                'old_date'       => 'required|date',
                'old_start_time' => 'required|date_format:H:i',
                'patient.name'   => 'required|string',
                'patient.phone'  => 'required|string',
                'observation'    => 'nullable|string',
                'should_notify'  => 'required|boolean',
                'payment'        => 'nullable|array',
            ], $validationMessages);

            $appointment = Appointment::with('patient.settings')->find($appointment_id);

            if (!$appointment) {
                Log::channel('appointments_reschedule')->error('Agendamento não encontrado', [
                    'appointment_id' => $appointment_id,
                    'user_id'        => $this->user_id,
                ]);

                return redirect()->back()->withErrors(['error' => 'Agendamento não encontrado']);
            }

            //$patientId = $request->input('patient')['id'];
            //$patient   = Patient::find($patientId)->with('settings')->first();
            $patient = $appointment->patient;

            if (empty($patient)) {
                Log::channel('appointments_reschedule')->error('Paciente não encontrado', [
                    'appointment_id' => $appointment_id,
                    'user_id'        => $this->user_id,
                ]);

                return redirect()->back()->withErrors(['error' => 'Paciente não encontrado']);
            }

            // Formata as datas e horários uma única vez
            $dates = [
                'old' => Carbon::parse($request->input('old_date'))->format('d/m/Y'),
                'new' => Carbon::parse($validated['date'])->format('d/m/Y'),
            ];

            $times = [
                'old' => Carbon::parse($request->input('old_start_time'))->format('H:i'),
                'new' => Carbon::parse($validated['start_time'])->format('H:i'),
            ];

            // verifica se a sessão tem cobrança
            $finance     = null;
            $financeData = [];
            $paymentData = null;

            $finance = $appointment->payment;

            if (isset($validated['payment'])) {
                $paymentData = $validated['payment'];
            } else {
                $paymentData = [
                    'value'             => $appointment->value,
                    'notify_payment_at' => null,
                    'type'              => ToolFinanceTypeEnum::INDIVIDUAL->value,
                ];
            }

            if ($paymentData) {
                if ($paymentData['value'] <= 0) {
                    return redirect()->back()->withErrors(['value' => 'O valor do pagamento deve ser maior que zero.']);
                }
            } else {
                $paymentData['value'] = $appointment->value;
            }

            // Prepara dados do agendamento
            $appointmentData = [
                'date'               => $validated['date'],
                'start_time'         => $validated['start_time'],
                'end_time'           => $validated['end_time'],
                'automatic_reminder' => $validated['automatic_reminder'],
                'notify_at'          => $validated['automatic_reminder'] ? $validated['notify_at'] : null,
                'notify_status'      => $validated['automatic_reminder'] ? AppointmentNotifyStatus::PROCESSING->value : AppointmentNotifyStatus::CANCELLED->value,
                'observation'        => $validated['observation'],
            ];

            if ($finance && !is_null($paymentData)) { /** @phpstan-ignore-line */
                $financeData['date']               = $validated['date'];
                $financeData['description']        = "Sessão do dia {$dates['new']}";
                $financeData['automatic_reminder'] = $validated['payment_automatic_reminder'];
                $financeData['notify_payment_at']  = $paymentData['notify_payment_at'];
                $financeData['value']              = $paymentData['value'];
                $financeData['notify_status']      = $validated['payment_automatic_reminder']
                    ? ToolFinanceStatusEnum::PENDING->value
                    : ToolFinanceStatusEnum::CANCELLED->value;
            }

            // Reativa sessão e cobrança se estava cancelada ou realizada
            if ($appointment->status === AppointmentStatusEnum::CANCELLED || $appointment->status === AppointmentStatusEnum::DONE) {
                $appointmentData['status']        = AppointmentStatusEnum::PENDING->value;
                $appointmentData['notify_status'] = AppointmentNotifyStatus::PROCESSING->value;

                if ($finance) {
                    $financeData['status']        = ToolFinanceStatusEnum::PENDING->value;
                    $financeData['notify_status'] = $validated['payment_automatic_reminder']
                        ? ToolFinanceStatusEnum::PENDING->value
                        : ToolFinanceStatusEnum::CANCELLED->value;
                }
            }

            DB::beginTransaction();

            try {
                // Primeiro atualiza o appointment
                if (!$appointment->update($appointmentData)) {
                    throw new \Exception('Falha ao atualizar agendamento');
                }

                $appointment->refresh();

                $appointment_updated = $appointment;
                $appointment_updated->load('user');

                Log::channel('google_calendar')->info('Sessão atualizada no reagendamento: ' . $appointment_updated->id . ' - ' . $appointment_updated->patient->name);

                // Atualiza o evento no Google Calendar
                if (!is_null($appointment_updated->event_id)) {
                    UpdateGoogleCalendarEventJob::dispatch($appointment_updated, $appointment_updated->user);
                }

                // Depois atualiza a cobrança se existir
                if (!is_null($finance)) {
                    if (!$finance->update($financeData)) {
                        throw new \Exception('Falha ao atualizar cobrança');
                    }
                }

                // Por último atualiza o pacote
                if ($appointment->packages()->exists()) {
                    $package = $appointment->packages()->first();
                    $this->addSessionToPackage($package, $appointment, true);
                }

                // Verifica se a data ou o horário de início foram alterados antes de enviar a notificação
                if ($dates['old'] !== $dates['new'] || $times['old'] !== $times['new']) {

                    $user = Auth::user();

                    if ($validated['should_notify']) {
                        // Dispara o job para enviar a notificação
                        SendRescheduleNotificationJob::dispatch(
                            patientName: $patient->name,
                            patientPhone: $patient->phone,
                            userName: $user->name,
                            userPhone: $user->phone,
                            oldDate: $dates['old'],
                            oldTime: $times['old'],
                            newDate: $dates['new'],
                            newTime: $times['new'],
                            automaticReminder: $validated['automatic_reminder']
                        );
                    }
                }

                DB::commit();
                $this->cleanCache();

                return redirect()->back()->with('success', 'Sessão reagendada com sucesso');
            } catch (\Exception $e) {
                DB::rollBack();

                throw $e;
            }
        } catch (ValidationException $e) {
            Log::channel('appointments_reschedule')->warning('Erro de validação', [
                'errors'  => $e->errors(),
                'user_id' => $this->user_id,
            ]);

            return redirect()->back()->withErrors($e->errors())->withInput();
        } catch (\Exception $e) {

            Log::channel('appointments_reschedule')->error('Erro ao reagendar appointment', [
                'appointment_id' => $appointment_id,
                'error'          => $e->getMessage(),
                'stack_trace'    => $e->getTraceAsString(),
                'user_id'        => $this->user_id,
                'request_data'   => $request->all(),
            ]);

            return redirect()->back()->withErrors(['error' => 'Erro ao reagendar sessão. Por favor, tente novamente.']);
        }
    }

    /**
     * Reagenda uma sessão que foi arrastada e solta no calendário
     *
     */
    public function rescheduleSessionInCalendarWeek(Request $request, int $appointment_id)
    {

        try {
            //$appointment = $this->find($appointment_id);

            $appointment = Appointment::with('patient.settings')->find($appointment_id);

            if (!$appointment) {
                Log::channel('appointments_calendar_reschedule')
                    ->error('Tentativa de reagendar sessão com ID inválido', [
                        'appointment_id' => $appointment_id,
                        'user_id'        => $this->user_id,
                    ]);

                return redirect()->back()->withErrors('error', 'Agendamento não encontrado');
            }

            // Validar dados de entrada
            $validated = $request->validate([
                'date'       => 'required|date',
                'start_time' => 'required|date_format:H:i',
                'end_time'   => 'required|date_format:H:i|after:start_time',
            ]);

            $oldData = [
                'date'       => Carbon::parse($appointment->date)->format('d/m/Y'),
                'start_time' => Carbon::parse($appointment->start_time)->format('H:i'),
                'end_time'   => Carbon::parse($appointment->end_time)->format('H:i'),
            ];

            $new_notify_at = Carbon::parse($validated['date'] . ' ' . $validated['start_time'])->subDay()->subHour();

            $appointment->update([
                'date'       => $validated['date'],
                'start_time' => $validated['start_time'],
                'end_time'   => $validated['end_time'],
                'notify_at'  => ($appointment->automatic_reminder) ? $new_notify_at : $appointment->notify_at,
            ]);

            $appointment->refresh();

            $appointment_updated = $appointment;
            $user                = User::find($this->user_id);

            Log::channel('google_calendar')->info('Sessão atualizada no reagendamento do calendário: ' . $appointment_updated->id . ' - ' . $appointment_updated->patient->name);

            // Atualiza o evento no Google Calendar
            if (!is_null($appointment_updated->event_id)) {
                UpdateGoogleCalendarEventJob::dispatch($appointment_updated, $user);
            }

            // Verifica se a data ou o horário de início foram alterados antes de enviar a notificação
            if (
                $oldData['date'] !== Carbon::parse($validated['date'])->format('d/m/Y') ||
                $oldData['start_time'] !== Carbon::parse($validated['start_time'])->format('H:i')
            ) {

                $user = Auth::user();
                // Dispara o job para enviar a notificação
                SendRescheduleNotificationJob::dispatch(
                    patientName: $appointment->patient->name,
                    patientPhone: $appointment->patient->phone,
                    userName: $user->name,
                    userPhone: $user->phone,
                    oldDate: $oldData['date'],
                    oldTime: $oldData['start_time'],
                    newDate: Carbon::parse($validated['date'])->format('d/m/Y'),
                    newTime: Carbon::parse($validated['start_time'])->format('H:i'),
                    automaticReminder: $appointment->automatic_reminder
                );
            }

            $this->cleanCache();
        } catch (ValidationException $e) {
            Log::channel('appointments_calendar_reschedule')
                ->error('Erro de validação ao reagendar sessão', [
                    'appointment_id' => $appointment_id,
                    'errors'         => $e->errors(),
                    'user_id'        => $this->user_id,
                ]);

            throw $e;
        } catch (\Exception $e) {
            Log::channel('appointments_calendar_reschedule')
                ->error('Erro ao reagendar sessão no calendário', [
                    'appointment_id' => $appointment_id,
                    'error'          => $e->getMessage(),
                    'stack_trace'    => $e->getTraceAsString(),
                    'user_id'        => $this->user_id,
                ]);

            throw $e;
        }
    }

    public function cancel(Request $request, int $appointment_id)
    {
        try {
            $appointment = Appointment::with('patient.settings')
                ->find($appointment_id);

            if (!$appointment) {
                Log::channel('appointments_cancel')
                    ->error('Tentativa de cancelar agendamento inexistente', [
                        'appointment_id' => $appointment_id,
                        'user_id'        => $this->user_id,
                    ]);

                return redirect()->back()->withErrors('error', 'Agendamento não encontrado');
            }

            // Verifica se o agendamento já está cancelado
            if ($appointment->status === AppointmentStatusEnum::CANCELLED) {
                Log::channel('appointments_cancel')
                    ->warning('Tentativa de cancelar agendamento já cancelado', [
                        'appointment_id' => $appointment_id,
                        'user_id'        => $this->user_id,
                    ]);

                return redirect()->back()->withErrors('warning', 'Este agendamento já está cancelado');
            }

            DB::beginTransaction();

            if ($appointment->packages()->exists()) {
                $this->cancelAppointmentFromPackage($appointment->packages()->first(), $appointment);
            }

            // Verifica e atualiza cobranças relacionadas
            $finance = $appointment->payment()
                ->where('date', '=', $appointment->date)
                ->where('appointment_id', '=', $appointment_id)
                ->first();

            if ($finance) {
                // Atualiza o status da cobrança para cancelado
                $finance->update([
                    'value'              => 0.00,
                    'automatic_reminder' => false,
                    'status'             => ToolFinanceStatusEnum::CANCELLED->value,
                    'notify_status'      => ToolNotificationStatusEnum::CANCELLED->value,
                ]);
            }

            // Atualiza o status da sessõ para cancelado
            $appointment->update([
                'status'             => AppointmentStatusEnum::CANCELLED->value,
                'notify_status'      => AppointmentNotifyStatus::CANCELLED->value,
                'automatic_reminder' => false,
            ]);

            $this->cleanCache();

            DB::commit();
        } catch (\Exception $e) {
            DB::rollBack();

            Log::channel('appointments_cancel')
                ->error('Erro ao cancelar agendamento', [
                    'appointment_id' => $appointment_id,
                    'error'          => $e->getMessage(),
                    'stack_trace'    => $e->getTraceAsString(),
                    'user_id'        => $this->user_id,
                ]);

            return redirect()
                ->back()
                ->withErrors('error', 'Ocorreu um erro ao cancelar a sessão. Por favor, tente novamente.');
        }
    }

    public function toggleDone(Request $request, int $appointment_id)
    {

        //dd($request->all());
        $appointment = $this->find($appointment_id);

        $appointment->update([
            'status'        => $request->input('status') === 'done' ? AppointmentStatusEnum::DONE->value : AppointmentStatusEnum::PENDING->value,
            'notify_status' => $request->input('status') === 'done' ? AppointmentNotifyStatus::CANCELLED->value : AppointmentNotifyStatus::PROCESSING->value,
            'presence'      => $request->input('status') === 'done' ? true : false,
        ]);

        $this->cleanCache();
    }

    public function cleanCache()
    {
        $this->forgetCache($this->getCacheKeyAppointmentsFilterByWeekDay($this->user_id));
        $this->forgetCache($this->getCacheKeyAppointmentsByPatient($this->user_id));
        $this->forgetCache($this->getCacheKeyAppointmentsAll($this->user_id));
        $this->forgetCache($this->getCacheKeyAppointmentsFilterOnDashboard($this->user_id));
        $this->forgetCache("days_of_week_$this->user_id");
        $this->forgetCache($this->getCacheKeyPackagesByPatientId($this->user_id));
        $this->forgetCache($this->getCacheKeyAppointmentsByPatient($this->user_id));
        $this->forgetCache($this->getCacheKeyAllAppointmentsInAllSessionsPage($this->user_id));
        $this->forgetCache($this->getCacheKeyTodayAppointmentsInTodayPage($this->user_id));
        $this->forgetCache($this->getCacheKeyTodayAppointments($this->user_id));
        $this->forgetCache($this->getCacheKeyCalendarAppointments($this->user_id));
        $this->forgetCache($this->getCacheKeyAllAppointmentsOrderBy($this->user_id, 'date', 'DESC'));
        $this->forgetCache($this->getCacheKeyPatientsAllByUser($this->user_id));
        $this->forgetCache($this->getCacheKeyUserWithPatientsAndAppointments($this->user_id));
        //limpa os caches de pagamentos pendentes na verificação de comprovantes de pagamento
        $this->forgetCache($this->getCacheKeyPendingPaymentsPatientProcessPaymentProof($this->user_id));
        $this->forgetCache($this->getCacheKeyPendingPaymentsForProof($this->user_id));
        $this->forgetCache($this->getCacheKeyPatientsWithAppointments($this->user_id));
        $this->forgetCache($this->getCacheKeyReviewData($this->user_id));
        $this->forgetCache($this->getCacheKeyExistingReview($this->user_id));
    }

    /**
     * Retorna todos os agendamentos do usuário
     * Relaciona paciente, cobrança e pacote
     *
     */
    public function calendarAppointments($user)
    {
        $cacheKey = $this->getCacheKeyCalendarAppointments($user->id);

        return $this->rememberCache($cacheKey, null, function () use ($user) {
            return $user->appointments()
                ->with(['patient', 'payment', 'packages'])
                ->get();
        });
    }

    /**
     * Retorna todos os agendamentos ordenados pela coluna especificada
     *
     * @param string $column
     * @param string $direction (desc ou asc) default é desc
     */
    public function allAppointmentsOrderBy($column = 'date', $direction = 'desc')
    {
        $cacheKey = $this->getCacheKeyAllAppointmentsOrderBy($this->user_id, $column, $direction);

        return $this->rememberCache($cacheKey, null, function () use ($column, $direction) {
            return Appointment::where('user_id', Auth::id())
                ->orderBy($column, $direction)
                ->get()
                ->groupBy(function ($appointment) {
                    return \Carbon\Carbon::parse($appointment->date)->format('Y-m');
                });
        });
    }

    /**
     * Retorna todos os agendamentos do dia atual

     */
    public function todayAppointments(User $user)
    {
        $cacheKey = $this->getCacheKeyTodayAppointments($this->user_id);

        return $this->rememberCache($cacheKey, null, function () use ($user) {
            $today = Carbon::today();

            return $user->appointments()
                ->with('patient', 'packages', 'payment')
                ->whereDate('date', $today)
                ->orderBy('start_time', 'asc')
                ->get();
        });
    }

    /**
     * Retorna todas as sessões do dia atual na pagina /sessions-today
     *
     */
    public function todayAppointmentsInTodayPage($user_id, $date, $orderBy = 'start_time', $direction = 'ASC')
    {
        $cacheKey = $this->getCacheKeyTodayAppointmentsInTodayPage($user_id);

        return $this->rememberCache($cacheKey, null, function () use ($user_id, $date, $orderBy, $direction) {
            return Appointment::with(['patient'])
                ->where('user_id', $user_id)
                ->whereDate('date', $date)
                ->orderBy($orderBy, $direction)
                ->get();
        });
    }

    public function allAppointmentsInAllSessionsPage($user_id)
    {
        $cacheKey = $this->getCacheKeyAllAppointmentsInAllSessionsPage($user_id);

        return $this->rememberCache($cacheKey, null, function () use ($user_id) {
            return Appointment::where('user_id', $user_id)
                ->orderBy('date', 'DESC') // Ordena do mais recente para o mais antigo
                ->get()
                ->groupBy(function ($appointment) {
                    return \Carbon\Carbon::parse($appointment->date)->format('Y-m');
                });
        });
    }

    /**
       * Cria agendamentos tanto manualmente quanto via IA
       *
       * @param array $data
       * @return bool
       */
    public function createAppointments(array $data): bool
    {

        Log::channel('appointment')->info('Iniciando criação de agendamento', [
            'user_id'          => Auth::id(),
            'patient_id'       => $data['patient_id'],
            'appointment_type' => $data['appointment_type'],
            'num_appointments' => count($data['appointments']),
        ]);

        DB::beginTransaction();

        try {
            $user    = Auth::user();
            $package = null;
            $finance = null;

            $patient_id                  = $data['patient_id'];
            $appointment_value           = floatval($data['session_price']);
            $appointment_type            = $data['appointment_type'];
            $recurrence                  = $data['recurrence'];
            $appointments                = $data['appointments'];
            $automatic_reminder          = $data['automatic_reminder'];
            $isSyncEnabledGoogleCalendar = $data['google_calendar_sync_enabled'];
            $meet_conference             = $data['meet_conference'];
            $package                     = null;
            $manual_creation             = $data['create_manually'] ? true : false;

            // Criar pacote se o tipo de agendamento for pacote
            if ($appointment_type == 'package') {
                Log::channel('appointment')->info('Criando pacote de agendamentos', [
                    'user_id'          => $user->id,
                    'patient_id'       => $patient_id,
                    'qtd_appointments' => count($appointments),
                    'package_price'    => $data['package_price'],
                ]);

                $qtd_appointments    = count($appointments);
                $package_total_price = floatval($data['package_price']);

                // Definindo o título do pacote
                $firstAppointmentDate = Carbon::parse($appointments[0]['date']);

                Carbon::setLocale('pt_BR');
                $package_month = $firstAppointmentDate->translatedFormat('F');
                $package_month = strtoupper($package_month[0]) . substr($package_month, 1);
                $package_year  = $firstAppointmentDate->format('Y');
                $package_title = "Pacote de $package_month - $package_year";

                $notify_payment_at             = $data['package_charge_date'];
                $package_charge_due_date       = $data['package_charge_due_date'];
                $notify_payment_two_days_after = $notify_payment_at;

                if (!$manual_creation) {
                    $notify_payment_two_days_after = Carbon::parse($notify_payment_at)->addDays(2);
                }

                $sync_with_finance = $data['sync_with_finance'];

                $package = Package::create([
                    'user_id'           => $user->id,
                    'patient_id'        => $patient_id,
                    'total_price'       => $package_total_price,
                    'title'             => $package_title,
                    'description'       => "Pacote com $qtd_appointments sessões",
                    'automatic_billing' => $sync_with_finance,
                    'charge_due_date'   => $data['package_charge_due_date'] ?? null,
                    'notify_payment_at' => $notify_payment_at,
                    'notified'          => ($sync_with_finance) ? ToolNotificationStatusEnum::PENDING->value : ToolNotificationStatusEnum::NO_FINANCE->value,
                    'payment_date'      => $data['package_charge_date'] ?? $data['package_charge_due_date'] ?? null,
                    'sync_with_finance' => $sync_with_finance,
                ]);

                if ($package) {
                    Log::channel('appointment')->info('Pacote criado com sucesso', [
                        'user_id'           => $user->id,
                        'patient_id'        => $patient_id,
                        'package_id'        => $package->id,
                        'package_title'     => $package_title,
                        'total_price'       => $package_total_price,
                        'notify_payment_at' => $notify_payment_at,
                        'charge_due_date'   => $package_charge_due_date,
                    ]);

                    if ($sync_with_finance) {
                        FollowUp::create([
                            'user_id'             => $user->id,
                            'patient_id'          => $patient_id,
                            'package_id'          => ($appointment_type == 'package') ? $package->id : null,
                            'finance_id'          => null,
                            'appointment_id'      => null,
                            'notify_follow_up_at' => $notify_payment_two_days_after,
                            'notify_status'       => ToolNotificationStatusEnum::PENDING->value,
                            'type'                => ToolFinanceTypeEnum::PACKAGE->value,
                            'category'            => FollowUpTypeEnum::FOLLOW_UP,
                        ]);

                        Log::channel('appointment')->info('FollowUp de reenvio de cobrança do pacote criado com sucesso', [
                            'user_id'             => $user->id,
                            'patient_id'          => $patient_id,
                            'package_id'          => $package->id,
                            'notify_follow_up_at' => $notify_payment_two_days_after,
                        ]);

                        FollowUp::create([
                            'user_id'             => $user->id,
                            'patient_id'          => $patient_id,
                            'package_id'          => ($appointment_type == 'package') ? $package->id : null,
                            'finance_id'          => null,
                            'appointment_id'      => null,
                            'notify_follow_up_at' => $package_charge_due_date,
                            'notify_status'       => ToolNotificationStatusEnum::PENDING->value,
                            'type'                => ToolFinanceTypeEnum::PACKAGE->value,
                            'category'            => FollowUpTypeEnum::CHARGE_DUE_DATE,
                        ]);

                        Log::channel('appointment')->info('FollowUp de vencimento de cobrança do pacote criado com sucesso', [
                            'user_id'             => $user->id,
                            'patient_id'          => $patient_id,
                            'package_id'          => $package->id,
                            'notify_follow_up_at' => $notify_payment_two_days_after,
                        ]);
                    }

                } else {
                    Log::channel('appointment')->error('Erro ao criar pacote', [
                        'user_id'    => $user->id,
                        'patient_id' => $patient_id,
                    ]);
                }
            }

            // Cria alerta de sincronização com Google Calendar se necessário
            if ($isSyncEnabledGoogleCalendar) {
                Log::channel('appointment')->info('Criando alerta de sincronização com Google Calendar', [
                    'user_id' => $user->id,
                ]);

                Alert::updateOrCreate(
                    ['user_id' => $user->id, 'title' => 'Sincronizando...', 'is_read' => false],
                    [
                        'type'    => 'info',
                        'title'   => 'Sincronizando...',
                        'message' => 'Suas sessões estão sendo sincronizadas com o Google Calendar, iremos te notificar assim que estiver tudo estiver pronto.',
                        'url'     => null,
                    ]
                );

                $cacheKey = $this->getCacheKeyAlerts($user->id);
                Cache::forget($cacheKey);
            }

            Log::channel('appointment')->info('Iniciando criação de agendamentos individuais', [
                'user_id'            => $user->id,
                'patient_id'         => $patient_id,
                'total_appointments' => count($appointments),
            ]);

            $list_appointments_created = [];

            // Cria cada agendamento
            foreach ($appointments as $appointment) {

                $appointment_created = Appointment::create([
                    'user_id'            => $user->id,
                    'patient_id'         => $patient_id,
                    'value'              => $appointment_value,
                    'date'               => $appointment['date'],
                    'start_time'         => $appointment['start_time'],
                    'end_time'           => $appointment['end_time'],
                    'automatic_reminder' => $automatic_reminder,
                    'notify_at'          => $appointment['automatic_reminder_datetime'],
                    'recurrence'         => $recurrence,
                    'type'               => ($appointment_type == 'package') ?
                    AppointmentTypeEnum::PACKAGE->value : AppointmentTypeEnum::INDIVIDUAL->value,
                    'online'      => $appointment['meet'],
                    'observation' => ($manual_creation) ? $appointment['observation'] : null,
                ]);

                // Log::channel('google_calendar')->info('Agendamento criado com sucesso', [
                //     'appointment_id' => $appointment_created->id,
                // ]);

                $list_appointments_created[] = $appointment_created->id;

                // Lança no financeiro se necessário
                if ($data['sync_with_finance']) {
                    Log::channel('createWithAi')->info('Criando registro financeiro para agendamento', [
                        'user_id'        => $user->id,
                        'patient_id'     => $patient_id,
                        'appointment_id' => $appointment_created->id,
                        'value'          => $appointment_value,
                    ]);

                    $notify_payment_at = "";

                    if ($manual_creation) {
                        $notify_payment_at             = $appointment['notify_payment_at'] ?? null;
                        $notify_payment_two_days_after = $appointment['charge_followup_datetime'] ?? null;
                    } else {
                        $notify_payment_at             = $appointment['finance_reminder_datetime'] ?? null;
                        $notify_payment_two_days_after = $notify_payment_at ? Carbon::parse($notify_payment_at)->addDays(3) : null;
                    }

                    $payment_recurrence = ToolFinancePaymentRecurrence::APPOINTMENT->value;

                    if ($appointment_type == 'package') {
                        $notify_payment_at  = $data['package_charge_date'] ?? null;
                        $payment_recurrence = ToolFinanceTypeEnum::PACKAGE->value;
                    }

                    $appointment_date_custom_format = Carbon::parse($appointment['date'])->format('d/m/Y');

                    $finance_data = [
                        'user_id'            => $user->id,
                        'patient_id'         => $patient_id,
                        'appointment_id'     => $appointment_created->id,
                        'date'               => $appointment['date'],
                        'paid_at'            => null,
                        'description'        => "Sessão do dia {$appointment_date_custom_format}",
                        'value'              => floatval($appointment_value),
                        'payment_recurrence' => $payment_recurrence,
                        'recurrence'         => $appointment_created->recurrence,
                        'automatic_reminder' => $automatic_reminder,
                        'charge_due_date'    => $appointment['charge_due_date'] ?? null,
                        'notify_payment_at'  => $notify_payment_at,
                        'type'               => ($appointment_type == 'package') ? AppointmentTypeEnum::PACKAGE->value : AppointmentTypeEnum::INDIVIDUAL->value,
                    ];

                    $finance = Finance::create($finance_data);

                    Log::channel('appointment')->info('Registro financeiro criado com sucesso', [
                        'user_id'           => $user->id,
                        'patient_id'        => $patient_id,
                        'appointment_id'    => $appointment_created->id,
                        'finance_id'        => $finance->id,
                        'value'             => $finance->value,
                        'notify_payment_at' => $notify_payment_at,
                    ]);

                    //     //cria os follow ups para sessões avulsas
                    if ($finance && $appointment_type != 'package') {
                        Log::channel('appointment')->info('Criando FollowUps para sessão individual', [
                            'user_id'        => $user->id,
                            'patient_id'     => $patient_id,
                            'appointment_id' => $appointment_created->id,
                            'finance_id'     => $finance->id,
                        ]);

                        // Cria o follow up de reenvio de cobrança
                        FollowUp::create([
                            'user_id'             => $user->id,
                            'patient_id'          => $patient_id,
                            'package_id'          => ($appointment_type == 'package') ? $package->id : null,
                            'finance_id'          => $finance->id,
                            'appointment_id'      => $appointment_created->id,
                            'notify_follow_up_at' => $notify_payment_two_days_after,
                            'notify_status'       => ToolNotificationStatusEnum::PENDING->value,
                            'type'                => ToolFinanceTypeEnum::INDIVIDUAL->value,
                            'category'            => FollowUpTypeEnum::FOLLOW_UP,
                        ]);

                        $charge_due_date = $appointment['charge_due_date'];

                        // Cria o follow up de vencimento de cobrança
                        FollowUp::create([
                            'user_id'             => $user->id,
                            'patient_id'          => $patient_id,
                            'package_id'          => ($appointment_type == 'package') ? $package->id : null,
                            'finance_id'          => $finance->id,
                            'appointment_id'      => $appointment_created->id,
                            'notify_follow_up_at' => $charge_due_date,
                            'notify_status'       => ToolNotificationStatusEnum::PENDING->value,
                            'type'                => ToolFinanceTypeEnum::INDIVIDUAL->value,
                            'category'            => FollowUpTypeEnum::CHARGE_DUE_DATE,
                        ]);

                        Log::channel('appointment')->info('FollowUps criados com sucesso', [
                            'user_id'        => $user->id,
                            'patient_id'     => $patient_id,
                            'appointment_id' => $appointment_created->id,
                            'finance_id'     => $finance->id,
                            'notify_dates'   => [
                                (!$manual_creation) ? $notify_payment_two_days_after->format('Y-m-d H:i:s') : $notify_payment_at,
                            ],
                        ]);
                    }
                }

                // Cria o relacionamento entre pacote, sessão, financeiro e usuário
                if ($appointment_type == 'package' && $package) {
                    Log::channel('appointment')->info('Vinculando agendamento ao pacote', [
                        'user_id'        => $user->id,
                        'patient_id'     => $patient_id,
                        'appointment_id' => $appointment_created->id,
                        'package_id'     => $package->id,
                        'finance_id'     => $finance ? $finance->id : null,
                    ]);

                    PackageAppointment::create([
                        'package_id'     => $package->id,
                        'appointment_id' => $appointment_created->id,
                        'finance_id'     => $finance ? $finance->id : null,
                        'user_id'        => $user->id,
                    ]);
                }
            }

            Log::channel('google_calendar')->info('Todos os agendamentos foram criados com sucesso', [
                'appointment_ids' => $list_appointments_created,
            ]);

            // Limpa cache
            $this->cleanCache();

            Log::channel('appointment')->info('Criação de agendamentos concluída com sucesso', [
                'user_id'            => $user->id,
                'patient_id'         => $patient_id,
                'total_appointments' => count($appointments),
                'package_id'         => $package ? $package->id : null,
            ]);

            DB::commit();

            // Cria evento no Google Calendar de forma assíncrona
            HandleCreateEventOnGoogleCalendar::dispatch($list_appointments_created, $user->id);

            return true;
        } catch (\Exception $e) {
            DB::rollBack();
            Log::channel('createWithAi')->error('Erro na criação de agendamentos via IA', [
                'user_id'    => Auth::id(),
                'patient_id' => $data['patient_id'] ?? null,
                'error'      => $e->getMessage(),
                'line'       => $e->getLine(),
                'file'       => $e->getFile(),
                'trace'      => $e->getTraceAsString(),
            ]);

            return false;

            // return redirect()->route('create.withAi')
            //     ->withErrors('error', 'Ocorreu um erro ao criar o agendamento. Por favor, tente novamente.');
        }
    }
}
