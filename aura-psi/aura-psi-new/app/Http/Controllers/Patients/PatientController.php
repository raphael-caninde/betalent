<?php

declare(strict_types = 1);

namespace App\Http\Controllers\Patients;

use App\Enums\Patients\Settings\Payment\SendBillingPeriod;
use App\Http\Controllers\Controller;
use App\Http\Requests\{PatientStoreRequest, PatientUpdateRequest};
use App\Models\Contact;
use App\Models\Patients\Patient;
use App\Services\Patients\PatientServiceInterface;
use App\Services\Tools\Appointment\AppointmentServiceInterface;
use App\Services\User\UserServiceInterface;
use App\Traits\CacheableTrait;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class PatientController extends Controller
{
    use CacheableTrait;

    public function __construct(
        protected PatientServiceInterface $patientService,
        protected UserServiceInterface $userService,
        protected AppointmentServiceInterface $appointmentService,
    ) {
    }

    public function index()
    {
        $patients = $this->patientService->all();

        return Inertia::render('Patients/Index', [
            'patients' => $patients,
        ]);
    }

    public function show(Patient $patient)
    {
        // Carrega os contatos em eager loading
        $patient->load(['contacts']);

        return Inertia::render('Patients/SeePatient', [
            'patient'                  => $patient,
            'patient_appointments'     => [
                'preferences' => $patient->appointmentSetting()->first(),
                'count_total_appointments' => $patient->countTotalAppointments(),
            ],
            'patient_payments'         => [
                'preferences' => $patient->paymentSetting()->first(),
                'count_total_pending'  => $patient->countTotalPending(),
            ],
        ]);
    }

    public function create()
    {
        return Inertia::render('Patients/Create');
    }

    public function store(PatientStoreRequest $request)
    {
        $user_id = Auth::id();

        $validated_data = $request->validated();
        $validated_data['patient_data']['user_id'] = $user_id;

        $patient_data = $this->patientService->create($validated_data);

        if ($patient_data) {
            return redirect()->route('patients.index')->with('success', 'Paciente cadastrado com sucesso ;))');
        }

        return redirect()->back()->withErrors('Não foi possivel cadastrar o paciente', 'error');
    }

    public function update(PatientUpdateRequest $request, Patient $patient)
    {
        $patient = $this->patientService->update($patient, $request->validated());

        if ($patient) {
            return redirect()->back()->with('success', __('Paciente atualizado com sucesso!'));
        }

        return redirect()->back()->withErrors('Não foi possivel atualizar o paciente', 'error');
    }

    public function toggleReminder(Request $request, Patient $patient)
    {
        // Valida se o campo 'send_reminder' foi enviado e é um booleano
        $validated = $request->validate([
            'send_reminder' => 'required|boolean',
        ]);

        $patient->appointmentSetting()->update([
            'send_reminder' => $validated['send_reminder'],
        ]);

        // O Inertia vai lidar com a atualização no frontend automaticamente
        return back()->with('success', 'Atualizei aqui ;)');
    }

    /**
     * Ativa ou desativa as cobranças automáticas para um paciente.
     */
    public function toggleBilling(Request $request, Patient $patient)
    {
        // 1. Valida se o campo 'send_billing' foi enviado e é um booleano
        $validated = $request->validate([
            'send_billing' => 'required|boolean',
            'send_billing_at' => ['nullable', 'string', Rule::enum(SendBillingPeriod::class)]
        ]);

        $patient->paymentSetting()->update([
            'send_billing' => $validated['send_billing']
        ]);

        // 3. Retorna para a página anterior com uma mensagem de sucesso
        return back()->with('success', 'Configuração de cobrança atualizada!');
    }

    public function destroy(Patient $patient)
    {
        $patient->load(['appointments:id,patient_id,event_id', 'user']);

        if ($this->patientService->destroy($patient)) {
            return redirect()->route('patients.index');
        }

        return redirect()
            ->back()
            ->withErrors('Não foi excluir o paciente', 'error');
    }

    public function storeContact(Request $request, Patient $patient)
    {
        $this->patientService->storeContact($patient, $request->all());
    }

    public function updateContact(Request $request, Contact $contact)
    {
        $contact = Contact::find($request->id);
        $this->patientService->updateContact($contact, $request->all());
    }

    public function destroyContact(Contact $contact)
    {
        $this->patientService->destroyContact($contact);
    }

    public function updateInfo(Request $request, Patient $patient)
    {
        $this->patientService->updateInfo($patient, $request->all());
    }
}
