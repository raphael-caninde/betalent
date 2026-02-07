<?php

namespace App\Http\Controllers;

use App\Enums\FollowUps\FollowUpTypeEnum;
use App\Enums\Frequencies\FrequencieStatusEnum;
use App\Enums\Tools\Appointments\{AppointmentNotifyStatus, AppointmentStatusEnum};
use App\Enums\Tools\Appointments\{AppointmentTypeEnum};
use App\Enums\Tools\Finance\{ToolFinanceEnum, ToolFinanceStatusEnum, ToolFinanceTypeEnum};
use App\Enums\Tools\Notifications\ToolNotificationStatusEnum;
use App\Jobs\{CreateGoogleCalendarEventJob, SendUserNotificationJob};
use App\Jobs\{DeleteGoogleCalendarEventJob};
use App\Models\{Alert, FollowUp};
use App\Models\{Appointment, Package, PackageAppointment};
use App\Models\Notification;
use App\Models\Patients\Patient;
use App\Services\Tools\Notification\NotificationService;
use App\Traits\{CacheableTrait, PackageTrait};
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\{Auth, DB, Log};
use Illuminate\Support\Facades\Cache;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class PackageController extends Controller
{
    use CacheableTrait;
    use PackageTrait;

    // Mostra os pacotes de Sessões
    public function index(Package $package)
    {
        $appointments      = $package->appointments()->with('patient')->get();
        $patient           = $package->patient()->with('settings')->first();
        $billing_follow_up = $package->followUps()
            ->where('package_id', $package->id)
            ->where('category', FollowUpTypeEnum::FOLLOW_UP->value)
            ->where('type', ToolFinanceTypeEnum::PACKAGE->value)
            ->first();

        $due_follow_up = $package->followUps()
            ->where('package_id', $package->id)
            ->where('category', FollowUpTypeEnum::CHARGE_DUE_DATE->value)
            ->where('type', ToolFinanceTypeEnum::PACKAGE->value)
            ->first();

        return Inertia::render('Tools/Appointment/ShowPackage', [
            'package'           => $package,
            'patient'           => $patient,
            'appointments'      => $appointments,
            'billing_follow_up' => $billing_follow_up,
            'due_follow_up'     => $due_follow_up,
        ]);
    }

    // Mostra os pacotes de Dígitos
    public function finance($package_id)
    {
        $package = Package::query()
            ->where('id', '=', $package_id)
            ->where('user_id', Auth::id())
            ->first();

        if ($package) {
            $finances = $package->finances;
        } else {
            abort(404);
        }

        return Inertia::render('Tools/Finance/ShowPackage', [
            'package'  => $package,
            'finances' => $finances,
        ]);
    }

    public function notify(Package $package)
    {

        $user    = $package->patient->user;
        $patient = $package->patient;

        if (!$user) {

            Log::error('Usuário não encontrado', ['package_id' => $package->id]);

            return redirect()->back()->withErrors('Usuário não encontrado, se o problema persistir entre em contato com o suporte.', 'error');
        }

        if (!$patient) {
            Log::error('Paciente não encontrado', ['package_id' => $package->id]);

            return redirect()->back()->withErrors('Paciente não encontrado, se o problema persistir entre em contato com o suporte.', 'error');
        }

        try {
            $this->dispatchNotifications($user, $patient, null, null, null, $package);

            return redirect()->back()->with('success', 'Cobrança enviada com sucesso.');
        } catch (\Exception $e) {
            Log::error('Erro ao enviar cobrança', [
                'package_id' => $package->id,
                'file'       => $e->getFile(),
                'line'       => $e->getLine(),
                'error'      => $e->getMessage(),
            ]);

            return redirect()->back()->withErrors('Erro ao enviar cobrança, se o problema persistir entre em contato com o suporte.', 'error');
        }

        // $this->processPackagePaymentNotification($package);

        //return redirect()->back()->with('success', 'Cobrança enviada com sucesso.');

        // $packageAppointments = Package::query()
        //     ->with(['appointments' => function ($query) {
        //         $query->where('presence', '=', FrequencieStatusEnum::PRESENT->value);
        //         $query->where('status', '!=', AppointmentStatusEnum::CANCELLED->value);
        //     }])
        //     ->where('patient_id', $package->patient_id)
        //     ->first();

        // $appointments = $packageAppointments->appointments;

        // //dd($appointments);

        // $dates = $packageAppointments->appointments->map(
        //     fn ($appointment) => Carbon::parse($appointment->date)->format('d/m/Y') . ' ' . $appointment->start_time
        // );

        // $totalPrice = 0;

        // foreach ($appointments as $appointment) {

        //     $totalPrice += $appointment->value;
        // }

        // if (count($appointments) <= 0) {
        //     $dates = $packageAppointments->appointments()->get()->map(
        //         fn ($appointment) => Carbon::parse($appointment->date)->format('d/m/Y') . ' ' . $appointment->start_time
        //     );
        //     $totalPrice = $packageAppointments->total_price;
        // }

        // // Corrigindo o acesso ao paciente e ao user relacionado
        // $patient = Patient::query()->with('user')
        //     ->where('id', $packageAppointments->patient_id)
        //     ->first();

        // // Converte $dates de Collection para array
        // $datesArray = $dates->toArray();

        // $notification = Notification::select(['whatsapp', 'email', 'message'])
        //     ->where('user_id', $patient->user->id)
        //     ->where('type', ToolFinanceEnum::KEY->value)
        //     ->where('message_type', AppointmentTypeEnum::PACKAGE->value)
        //     ->first();

        // $message = NotificationService::FinancePackageMessage(
        //     user_id: $patient->user->id,
        //     patient_name: $patient->name,
        //     name: $patient->user->name,
        //     dates: $datesArray,
        //     notification: $notification,
        //     appointment_package_value: $totalPrice
        // );

        // $responsibleContacts = $package->patient->contacts()
        //     ->where('type', \App\Enums\Patients\PatientContactTypeEnum::RESPONSIBLE->value)
        //     ->where('billing_receiver', true)
        //     ->get(['name', 'phone']);

        // $defaultMessage = NotificationService::FinancePackageMessage(
        //     user_id: $package->patient->user->id,
        //     patient_name: $package->patient->name ?? 'N/A',
        //     name: $package->patient->user->name ?? 'N/A',
        //     dates: $dates->toArray(),
        //     notification: $notification,
        //     appointment_package_value: $totalPrice
        // );

        // $notify = false;

        // $contactsNames = $responsibleContacts->pluck('name')->toArray();

        // if ($responsibleContacts->isNotEmpty()) {
        //     foreach ($responsibleContacts as $contact) {
        //         $message = NotificationService::FinancePackageMessageToResponsible(
        //             user_id: $package->patient->user->id,
        //             user_phone: $package->user->phone,
        //             user_name: $package->user->name,
        //             patient_name: $package->patient->name,
        //             contact_name: $contact->name,
        //             dates: $dates->toArray(),
        //             appointment_package_value: $totalPrice,
        //             package_title: $package->title
        //         );

        //         //envia a mensagem para o contato
        //         SendUserNotificationJob::dispatch($contact['phone'], $message);

        //     }

        //     //envia a mensagem para o psi
        //     NotificationService::sendFollowPackageUpMessageToPsi($package, $totalPrice, $datesArray, $contactsNames, false);
        // } else {

        //     //envia a mensagem para o paciente
        //     $notify = NotificationService::sendNotifyWhatsapp(
        //         $package->patient->phone ?? '',
        //         $defaultMessage
        //     );

        //     //envia a mensagem para o psi
        //     NotificationService::sendFollowPackageUpMessageToPsi($package, (float) $totalPrice, $datesArray, null, false);
        // }

    }

    public function paid(Package $package)
    {
        try {
            DB::beginTransaction();

            $finances              = $package->finances;
            $newStatus             = $package->paid ? ToolFinanceStatusEnum::PENDING->value : ToolFinanceStatusEnum::PAID->value;
            $newNotificationStatus = $package->paid ? ToolNotificationStatusEnum::PENDING->value : ToolNotificationStatusEnum::PAID->value;

            foreach ($finances as $finance) {
                try {
                    $finance->status = $newStatus;
                    $finance->save();
                } catch (\Exception $e) {
                    Log::error('Erro ao atualizar status da finança', [
                        'finance_id' => $finance->id,
                        'package_id' => $package->id,
                        'error'      => $e->getMessage(),
                    ]);

                    throw $e;
                }
            }

            $package->paid     = !$package->paid;
            $package->notified = $newNotificationStatus;
            $package->save();

            $user_id = Auth::id();
            $this->forgetCache($this->getCacheKeyUserWithPatientsAndFinances($user_id));

            DB::commit();

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Falha ao atualizar status de pagamento do pacote', [
                'package_id' => $package->id,
                'error'      => $e->getMessage(),
            ]);

            throw $e;
        }
    }

    public function destroy(\Illuminate\Http\Request $request)
    {
        $user = Auth::user();
        $data = $request->all();

        $package = Package::with('patient:id,name')->where('id', $data['id'])->where('user_id', $user->id)->first();

        if (!$package) {
            return redirect()->back()->with('error', 'Esse pacote não existe ou não é seu...');
        }

        // EXCLUIR AS SESSÕES DE DENTRO DO PACOTE
        $package_appointments = PackageAppointment::where('package_id', $package->id)->get();

        foreach ($package_appointments as $appointment) {
            $appointment = Appointment::find($appointment['appointment_id']);

            if (!is_null($appointment->event_id)) {
                //excluir no google calendar
                DeleteGoogleCalendarEventJob::dispatch($appointment->event_id, $user);
            }

            $appointment->delete();

        }

        //excluir o follow up do pacote
        FollowUp::where('package_id', $data['id'])->delete();

        // EXCLUIR O PACOTE
        Package::destroy($data['id']);

        $this->forgetCache($this->getCacheKeyUserWithPatientsAndAppointments($user->id));
        $this->forgetCache($this->getCacheKeyPackagesByPatientId($user->id));
        $this->forgetCache($this->getCacheKeyAllAppointmentsInAllSessionsPage($user->id));
        $this->forgetCache($this->getCacheKeyTodayAppointmentsInTodayPage($user->id));
        $this->forgetCache($this->getCacheKeyTodayAppointments($user->id));
        $this->forgetCache($this->getCacheKeyAllAppointmentsOrderBy($user->id, 'date', 'DESC'));
        $this->forgetCache($this->getCacheKeyCalendarAppointments($user->id));

        // return redirect()->route('patients.sessions', $data['patient_id']);
        return redirect()->route('patients.sessions', $package->patient->id)->with('success', 'Pacote excluído com sucesso.');
    }

    public function addSession(Request $request, Package $package)
    {
        try {
            $user          = Auth::user();
            $validatedData = $request->validate([
                'package_id'                   => 'required|exists:packages,id',
                'patient_id'                   => 'required|exists:patients,id',
                'date'                         => 'required|date',
                'start_time'                   => 'required|date_format:H:i',
                'end_time'                     => 'required|date_format:H:i|after:start_time',
                'automatic_reminder'           => 'required|boolean',
                'notify_at'                    => 'required_if:automatic_reminder,true|nullable|date',
                'value'                        => 'required|numeric|min:0',
                'sync_with_google_calendar'    => 'required|boolean',
                'generate_google_meet_link'    => 'required_if:sync_with_google_calendar,true|boolean',
                'google_calendar_sync_enabled' => 'required|boolean',
            ], [
                'value.numeric'               => 'O valor da sessão deve ser um número.',
                'value.min'                   => 'O valor da sessão deve ser maior que zero.',
                'package_id.required'         => 'O pacote é obrigatório.',
                'package_id.exists'           => 'O pacote informado não existe.',
                'patient_id.required'         => 'O paciente é obrigatório.',
                'patient_id.exists'           => 'O paciente informado não existe.',
                'date.required'               => 'A data da sessão é obrigatória.',
                'date.date'                   => 'A data da sessão deve ser uma data válida.',
                'start_time.required'         => 'O horário de início da sessão é obrigatório.',
                'start_time.date_format'      => 'O horário de início da sessão deve ser um horário válido.',
                'end_time.required'           => 'O horário de término da sessão é obrigatório.',
                'end_time.date_format'        => 'O horário de término da sessão deve ser um horário válido.',
                'end_time.after'              => 'O horário de término da sessão deve ser maior que o horário de início.',
                'automatic_reminder.required' => 'O lembrete automático é obrigatório.',
                'automatic_reminder.boolean'  => 'O lembrete automático deve ser um valor booleano.',
                'notify_at.required_if'       => 'A data do lembrete é obrigatória.',
                'notify_at.date'              => 'A data e hora do lembrete deve ser uma data e hora válida.',
                'notify_at.datetime'          => 'A data e hora do lembrete deve ser uma data e hora válida.',
                'notify_at.after_or_equal'    => 'A data e hora do lembrete deve ser uma data e hora futura.',
                'value.required'              => 'O valor da sessão é obrigatório.',
            ]);

            DB::beginTransaction();

            // Configura notificação
            $notifyStatus = $validatedData['automatic_reminder']
                ? AppointmentNotifyStatus::PROCESSING->value
                : AppointmentNotifyStatus::CANCELLED->value;

            // Cria appointment
            $appointment = Appointment::create([
                'user_id'            => Auth::id(),
                'patient_id'         => $validatedData['patient_id'],
                'value'              => $validatedData['value'],
                'date'               => $validatedData['date'],
                'start_time'         => $validatedData['start_time'],
                'end_time'           => $validatedData['end_time'],
                'automatic_reminder' => $validatedData['automatic_reminder'],
                'notify_at'          => $validatedData['automatic_reminder'] ? $validatedData['notify_at'] : null,
                'notify_status'      => $notifyStatus,
                'type'               => AppointmentTypeEnum::PACKAGE->value,
                'status'             => AppointmentStatusEnum::PENDING->value,
            ]);

            // Criar evento no Google Calendar
            if ($validatedData['sync_with_google_calendar'] && $validatedData['google_calendar_sync_enabled']) {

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

                $cacheKeyCleanUser = $this->getCacheKeyUserWithRelationships($user->id);
                $this->forgetCache($cacheKeyCleanUser);

                // Dispatch do job para criar o evento no Google Calendar de forma assíncrona
                CreateGoogleCalendarEventJob::dispatch(
                    $appointment,
                    $user,
                    $validatedData['generate_google_meet_link'],
                );

            }

            // Vincula ao pacote
            $package->appointments()->attach($appointment->id, [
                'user_id'    => Auth::id(),
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            $appointmentCount = $package->appointments()
                ->where('status', '!=', AppointmentStatusEnum::CANCELLED->value)
                ->count();

            $totalPrice = $package->total_price + $validatedData['value'];

            // Atualiza pacote
            $package->update([
                'total_price' => $totalPrice,
                'notified'    => ($totalPrice > 0) ? AppointmentStatusEnum::PENDING->value : AppointmentStatusEnum::CANCELLED->value,
                'description' => "Pacote com {$appointmentCount} sessões",
            ]);

            DB::commit();

            return redirect()->route('package.show', $package->id);

        } catch (ValidationException $e) {
            Log::channel('package')->error('Erro de validação ao adicionar sessão', [
                'errors'     => $e->errors(),
                'package_id' => $package->id,
            ]);

            return redirect()->back()
                ->withErrors($e->errors())
                ->withInput();
        } catch (\Exception $e) {
            DB::rollBack();

            Log::channel('package')->error('Erro ao adicionar sessão ao pacote', [
                'error'      => $e->getMessage(),
                'package_id' => $package->id,
                'trace'      => $e->getTraceAsString(),
            ]);

            return redirect()->back()
                ->with('error', 'Erro ao adicionar sessão. Por favor, tente novamente.');
        }
    }

    public function updatePaymentDate(Request $request, Package $package)
    {

        try {
            $validationMessages = [
                'automatic_billing.required'      => 'A cobrança automática é obrigatória.',
                'notify_payment_at.required_if'   => 'A data da cobrança automática é obrigatória.',
                'payment_date.required'           => 'A data do pagamento é obrigatória.',
                'charge_due_date.required_if'     => 'A data de vencimento da cobrança é obrigatória.',
                'notify_follow_up_at.required_if' => 'A data do follow up é obrigatória.',
                'total_price.required'            => 'O valor do pacote é obrigatório.',
            ];

            $validatedData = $request->validate([
                'payment_date'        => 'required|date',
                'automatic_billing'   => 'required|boolean',
                'notify_payment_at'   => 'required_if:automatic_billing,true|nullable|date',
                'charge_due_date'     => 'required_if:automatic_billing,true|nullable|date',
                'notify_follow_up_at' => 'required_if:automatic_billing,true|nullable|date',
                'total_price'         => 'required|numeric|min:1',
            ], $validationMessages);

            DB::beginTransaction();

            $user = Auth::user();

            if ($package->total_price !== $validatedData['total_price']) {
                $package->total_price = $validatedData['total_price'];
                $package->save();
            }

            // Atualiza a data de pagamento
            if ($package->payment_date !== $validatedData['payment_date']) {
                $package->payment_date = $validatedData['payment_date'];
                $package->save();
            }

            if ($package->automatic_billing !== $validatedData['automatic_billing']) {
                $package->automatic_billing = $validatedData['automatic_billing'];
                $package->save();
            }

            if ($package->automatic_billing) {
                //buscar o follow up de reenvio
                $followUpReenvio = $package->followUps()
                    ->where('type', ToolFinanceTypeEnum::PACKAGE->value)
                    ->where('category', FollowUpTypeEnum::FOLLOW_UP->value)
                    ->first();

                //buscar o follow up de vencimento
                $followUpVencimento = $package->followUps()
                    ->where('type', ToolFinanceTypeEnum::PACKAGE->value)
                    ->where('category', FollowUpTypeEnum::CHARGE_DUE_DATE->value)
                    ->first();

                //se a data de pagamento foi alterada, atualizar o follow up de reenvio
                if ($package->notify_payment_at !== $validatedData['notify_payment_at']) {
                    $package->notify_payment_at = $validatedData['notify_payment_at'];
                    $package->notified          = ToolNotificationStatusEnum::PENDING->value;
                    $package->save();

                    if ($followUpReenvio) {
                        $followUpReenvio->notify_status = ToolNotificationStatusEnum::PENDING->value;
                        $followUpReenvio->save();
                    }

                    if ($followUpVencimento) {
                        $followUpVencimento->notify_status = ToolNotificationStatusEnum::PENDING->value;
                        $followUpVencimento->save();
                    }
                }

                //atualizar o follow up de reenvio
                if ($followUpReenvio) {
                    if ($followUpReenvio->notify_follow_up_at !== $validatedData['notify_follow_up_at']) {
                        $followUpReenvio->notify_follow_up_at = $validatedData['notify_follow_up_at'];
                        $followUpReenvio->notify_status       = ToolNotificationStatusEnum::PENDING->value;
                        $followUpReenvio->save();
                    }
                } else {
                    //criar o follow up de reenvio
                    FollowUp::create([
                        'user_id'             => $user->id,
                        'patient_id'          => $package->patient_id,
                        'package_id'          => $package->id,
                        'category'            => FollowUpTypeEnum::FOLLOW_UP->value,
                        'type'                => ToolFinanceTypeEnum::PACKAGE->value,
                        'notify_follow_up_at' => $validatedData['notify_follow_up_at'],
                        'notify_status'       => ToolNotificationStatusEnum::PENDING->value,
                    ]);
                }

                //atualizar o follow up de vencimento
                if ($followUpVencimento) {
                    if ($followUpVencimento->notify_follow_up_at !== $validatedData['charge_due_date']) {
                        $followUpVencimento->notify_follow_up_at = $validatedData['charge_due_date'];

                        $followUpVencimento->notify_status = ToolNotificationStatusEnum::PENDING->value;
                        $followUpVencimento->save();

                        $package->charge_due_date = $validatedData['charge_due_date'];
                        $package->save();
                    }
                } else {
                    //criar o follow up de vencimento
                    FollowUp::create([
                        'user_id'             => $user->id,
                        'patient_id'          => $package->patient_id,
                        'package_id'          => $package->id,
                        'category'            => FollowUpTypeEnum::CHARGE_DUE_DATE->value,
                        'type'                => ToolFinanceTypeEnum::PACKAGE->value,
                        'notify_follow_up_at' => $validatedData['charge_due_date'],
                        'notify_status'       => ToolNotificationStatusEnum::PENDING->value,
                    ]);
                }

            }

            DB::commit();

            return redirect()->route('package.show', $package->id);

        } catch (ValidationException $e) {
            DB::rollBack();

            Log::channel('package')->error('Erro de validação ao atualizar data de pagamento e cobrança automática', [
                'errors'     => $e->errors(),
                'package_id' => $package->id,
            ]);

            return redirect()->back()
                ->withErrors($e->errors())
                ->withInput();

        } catch (\Exception $e) {
            DB::rollBack();

            Log::channel('package')->error('Erro ao atualizar data de pagamento do pacote', [
                'error'      => $e->getMessage(),
                'package_id' => $package->id,
                'trace'      => $e->getTraceAsString(),
            ]);

            return redirect()->back()
                ->with('error', 'Erro ao atualizar data de pagamento. Por favor, tente novamente.');
        }
    }
}
