<?php

namespace App\Http\Controllers\Tools;

use App\Enums\Tools\Appointments\{AppointmentNotifyStatus, AppointmentStatusEnum, ToolAppointmentEnum};
use App\Enums\Tools\Notifications\{ToolNotificationStatusEnum};
use App\Http\Controllers\Controller;
use App\Http\Requests\{AppointmentStoreRequest, AppointmentUpdateRequest};
use App\Jobs\{SendNotifyWhatsapp,
    SendWhatsAppMessageOnSessionCancelled,
    SendWhatsAppMessageOnSessionConfirmation};
use App\Models\{Appointment, Finance, Package};
use App\Models\Patients\Patient;
use App\Services\LifeClock\LifeClockServiceInterface;
use App\Services\Patients\PatientServiceInterface;
use App\Services\Tools\Appointment\{AppointmentServiceInterface};
use App\Services\Tools\Notification\NotificationService;
use App\Services\User\UserServiceInterface;
use App\Traits\{CacheableTrait, PackageTrait};
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\{Auth, Cache, Log};
use Inertia\Inertia;

class AppointmentController extends Controller
{
    use CacheableTrait;
    use PackageTrait;

    public function __construct(
        protected PatientServiceInterface $patientService,
        protected AppointmentServiceInterface $appointmentService,
        protected UserServiceInterface $userService,
        protected LifeClockServiceInterface $lifeClockService,
    ) {
    }

    public function index()
    {
        // Busca os dados para o calendário
        $user                 = $this->userService->userWithPatientsAndAppointments();
        $calendarAppointments = $this->appointmentService->calendarAppointments($user);
        $allAppointments      = $this->appointmentService->allAppointmentsOrderBy('date', 'DESC');
        $todaysAppointments   = $this->appointmentService->todayAppointments($user);

        $patients = $this->patientService->all();

        return Inertia::render('Tools/Appointment/Index', [
            'allAppointments'      => $allAppointments,
            'calendarAppointments' => $calendarAppointments,
            'todaysAppointments'   => $todaysAppointments,
            'patients'             => $patients,
        ]);
    }

    // Página de criar sessões (default)
    public function create()
    {
        $user           = Auth::user();
        $existingReview = Cache::get($this->getCacheKeyExistingReview($user->id));
        $reviewData     = Cache::get($this->getCacheKeyReviewData($user->id));

        $patients = $this->patientService->all();

        $isGenerating = Cache::get($this->getCacheKeyJobStatus($user->id));

        return Inertia::render('Tools/Appointment/Create', [
            'patients'       => $patients,
            'existingReview' => $existingReview ?? null,
            'reviewData'     => $reviewData ?? null,
            'isGenerating'   => $isGenerating ?? false,
        ]);
    }

    public function createManually()
    {
        // dd('createManually');
        $patients = Patient::with('settings')->where('user_id', Auth::id())->get();

        return Inertia::render('Tools/Appointment/Components/Create/CreateManually', [
            'patients' => $patients,
        ]);
    }

    // Página de criar sessões com as configurações do paciente escolhido
    public function createWithPatient(Patient $patient)
    {
        $patientSettings = $patient->settings;

        $patients = $this->patientService->all();

        return Inertia::render('Tools/Appointment/Create', [
            'patients'         => $patients,
            'patient_settings' => $patientSettings,
        ]);
    }

    public function store(AppointmentStoreRequest $request)
    {

        $status = $this->appointmentService->createAppointments($request->all());

        if (!$status) {
            return redirect()
                ->back()
                ->withErrors('error', 'Erro ao criar sessão!');
        }

        return redirect()
            ->route('sessions.index')
            ->with('success', 'Boa! Deu tudo certo e já salvei aqui ;)');
    }

    public function edit($appointment_id)
    {
        $appointment = Appointment::findOrFail($appointment_id);

        return Inertia::render('Tools/Appointment/Edit', [
            'appointment' => $appointment,
            'patient'     => $appointment->patient,
            'notify'      => true,
        ]);

    }

    public function update(AppointmentUpdateRequest $request)
    {
        $this->appointmentService->update($request);
    }

    public function toggleDone(Request $request, $appointment_id)
    {
        $this->appointmentService->toggleDone($request, $appointment_id);
    }

    public function notify(Appointment $appointment)
    {

        $appointment = $appointment->load([
            'patient:id,name,phone,email',
            'user.notifications' => function ($query) {
                $query->where('type', ToolAppointmentEnum::KEY->value);
            },
        ]);

        $user         = $appointment->user;
        $notification = $user->notifications->first();

        $appointment_date = $appointment->date;
        $start_time       = $appointment->start_time;

        $message = NotificationService::AppointmentMessage(
            user_id: $user->id,
            patient_name: $appointment->patient->name,
            name: $user->name,
            date: $appointment_date,
            start_time: $start_time,
            meet_conference_link: $appointment->meet_url,
        );

        if ($notification && $notification->whatsapp) {
            SendNotifyWhatsapp::dispatch(
                user_id: $user->id,
                appointment_id: $appointment->id,
                finance_id: null,
                phone: $appointment->patient->phone,
                message: $message,
                patient_id: $appointment->patient->id
            );
        }

    }

    public function allAppointments()
    {
        $user_id      = Auth::id();
        $appointments = $this->appointmentService->allAppointmentsInAllSessionsPage($user_id);

        return Inertia::render('Tools/Appointment/AllAppointments', [
            'appointments' => $appointments,
        ]);
    }

    public function seeMonthAppointments($year, $month)
    {
        $user_id = Auth::id();

        $startDate = Carbon::createFromDate($year, $month, 1)->startOfDay();
        $endDate   = Carbon::createFromDate($year, $month, 1)->endOfMonth()->endOfDay();

        $appointments = Appointment::with(['patient', 'payment', 'packages:id,title'])
            ->where('user_id', $user_id)
            ->whereBetween('date', [$startDate, $endDate])
            ->orderBy('date', 'ASC')
            ->get();

        return Inertia::render('Tools/Appointment/SeeMonthAppointments', [
            'appointments' => $appointments,
            'month'        => $month,
            'year'         => $year,
        ]);
    }

    // Lista todas as sessões de hoje do usuário autenticado
    public function appointmentsToday()
    {
        $user_id      = Auth::id();
        $today        = Carbon::today();
        $appointments = $this->appointmentService->todayAppointmentsInTodayPage($user_id, $today);

        return Inertia::render('Tools/Appointment/Today', [
            'appointments' => $appointments,
        ]);
    }

    // Busca as sessões de um paciente específico
    public function sessionsByPatient(Patient $patient)
    {
        // Não é necessário fazer findOrFail quando já temos o modelo injetado
        // $patient já está disponível como parâmetro da função

        // Usar o serviço para obter as sessões do paciente
        $appointments = $this->appointmentService->getAppointmentsByPatient($patient);

        // Não exibir as sessões que pertencem a um pacote
        $appointments = $appointments->load('packages')->filter(function ($appointment) {
            return $appointment->packages->isEmpty();
        });

        // Obter os pacotes do paciente
        $packages = $this->appointmentService->getPackagesByPatient($patient);

        return Inertia::render('Tools/Appointment/PatientAppointments', [
            'patient'      => $patient,
            'packages'     => $packages,
            'appointments' => $appointments,
        ]);
    }

    // buscar o appointment por token
    private function findAppointmentByToken(string $token, array $fields)
    {
        return Appointment::query()
            ->with(['patient:id,name', 'user:id,name'])
            ->select($fields)
            ->where('confirmation_token', $token)
            ->first();
    }

    public function confirmAppointmentPage(string $token): \Inertia\Response
    {
        // Busca o appointment com os campos necessários
        $appointment = $this->findAppointmentByToken($token, ['id', 'user_id', 'patient_id', 'date', 'start_time']);

        // Define o status da página com base na existência do appointment
        $data = $appointment ? 'pending' : 'not_found';

        return Inertia::render('Tools/Appointment/Confirmation', [
            'appointment' => $appointment,
            'token'       => $token,
            'data'        => $data,
        ]);
    }

    public function confirmedOrCancelAppointment(Request $request): \Inertia\Response
    {
        $token = $request->input('token');

        // Valida o token
        if (!$token) {
            return Inertia::render('Tools/Appointment/Confirmation', [
                'appointment' => [],
                'token'       => null,
                'data'        => 'not_found',
            ]);
        }

        // Busca o appointment com os campos necessários
        $appointment = $this->findAppointmentByToken($token, [
            'id', 'user_id', 'patient_id', 'date', 'start_time', 'status', 'confirmed', 'confirmation_token',
        ]);

        if (!$appointment) {
            return Inertia::render('Tools/Appointment/Confirmation', [
                'appointment' => [],
                'token'       => null,
                'data'        => 'not_found',
            ]);
        }

        try {
            // Confirma ou cancela o appointment
            if ($request->input('confirm')) {
                $appointment->confirmed          = true;
                $appointment->status             = AppointmentStatusEnum::CONFIRMED;
                $appointment->confirmation_token = null;
                $data                            = 'confirmed';

                // Notifica confirmação via WhatsApp
                SendWhatsAppMessageOnSessionConfirmation::dispatch($appointment);
            } else {
                $appointment->status             = AppointmentStatusEnum::CANCELLED;
                $appointment->confirmation_token = null;
                $appointment->notify_status      = AppointmentNotifyStatus::CANCELLED->value;
                $data                            = 'cancelled';

                // Busca o registro financeiro da sessão para cancelar a notificação
                $finance = Finance::query()
                    ->select('id', 'appointment_id', 'notify_status')
                    ->where('appointment_id', '=', $appointment->id)
                    ->first();

                if ($finance) {
                    $finance->notify_status = ToolNotificationStatusEnum::CANCELLED->value;
                    $finance->save();
                }

                // Notifica cancelamento via WhatsApp
                SendWhatsAppMessageOnSessionCancelled::dispatch($appointment);
            }

            // Salva as alterações no appointment
            $appointment->save();

            // Retorna a resposta com sucesso
            return Inertia::render('Tools/Appointment/Confirmation', [
                'appointment' => $appointment,
                'token'       => $token,
                'data'        => $data,
            ]);

        } catch (\Exception $e) {
            // Trate o erro, talvez logando ou retornando uma mensagem de erro
            return Inertia::render('Tools/Appointment/Confirmation', [
                'appointment' => [],
                'token'       => null,
                'data'        => 'error_occurred',
            ]);
        }
    }

    public function destroy($appointment_id)
    {

        $user_id     = Auth::id();
        $appointment = $this->appointmentService->find($appointment_id);

        if ($appointment === null) {
            return redirect()->back()->with('error', 'Não consegui encontrar essa sessão...');
        }

        // Sessão pertence à um pacote?
        if ($appointment->packages()->exists()) {

            $totalSessions = $appointment
                ->packages()
                ->withCount('appointments')
                ->get()
                ->sum('appointments_count');

            // Sessão é a única do pacote?
            if ($totalSessions == 1) {

                Package::destroy($appointment->packages[0]->id);
                $this->appointmentService->destroy($appointment);

                $this->forgetCache($this->getCacheKeyPackagesByPatientId($user_id));

                return redirect()->back()->with('success', 'Sessão removida com sucesso!');
            }

            $package = $appointment->packages()->first();

            $this->removeSessionFromPackage($package, $appointment);

        }

        // Recalcula o lifeClock e exclui a sessão
        $this->lifeClockService->createOrUpdate([$appointment], 'decrease'); /** @phpstan-ignore-line */
        $this->appointmentService->destroy($appointment);
        $this->forgetCache($this->getCacheKeyPackagesByPatientId($user_id));

    }

    public function reschedule(Request $request, $appointment_id)
    {
        $this->appointmentService->reschedule($request, $appointment_id);
    }

    public function rescheduleSessionInCalendarWeek(Request $request, $appointment_id)
    {
        $this->appointmentService->rescheduleSessionInCalendarWeek($request, $appointment_id);
    }

    public function cancel(Request $request, $appointment_id)
    {
        $this->appointmentService->cancel($request, $appointment_id);
    }

    public function bulkDestroy(Request $request)
    {

        try {
            $user_id = Auth::id();

            $validateDate = $request->validate([
                'data' => 'required|array',
            ]);

            $session_ids = $validateDate['data']['session_ids'];

            foreach ($session_ids as $session_id) {
                $appointment = $this->appointmentService->find($session_id);

                if ($appointment === null) {
                    continue;
                }

                // Sessão pertence à um pacote?
                if ($appointment->packages()->exists()) {
                    $totalSessions = $appointment
                        ->packages()
                        ->withCount('appointments')
                        ->get()
                        ->sum('appointments_count');

                    // Sessão é a única do pacote?
                    if ($totalSessions == 1) {
                        Package::destroy($appointment->packages[0]->id);
                        $this->appointmentService->destroy($appointment);
                    } else {
                        $package = $appointment->packages()->first();
                        $this->removeSessionFromPackage($package, $appointment);
                    }
                }

                // Recalcula o lifeClock e exclui a sessão
                /** @phpstan-ignore-next-line */
                $this->lifeClockService->createOrUpdate([$appointment], 'decrease');
                $this->appointmentService->destroy($appointment);
            }

            $this->forgetCache($this->getCacheKeyPackagesByPatientId($user_id));

            return redirect()->back()->with('success', 'Sessões excluídas com sucesso!');
        } catch (\Throwable $th) {
            Log::channel('appointments')->error('Erro ao excluir sessões: ' . $th->getMessage());

            return redirect()->back()->with('error', 'Erro ao excluir sessões. Tente novamente.');
        }
    }
}
