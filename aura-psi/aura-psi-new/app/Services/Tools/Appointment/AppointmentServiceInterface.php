<?php

declare(strict_types = 1);

namespace App\Services\Tools\Appointment;

use App\Http\Requests\{AppointmentStoreRequest, AppointmentUpdateRequest};
use App\Models\Appointment;
use App\Models\Patients\Patient;
use App\Models\User;
use Illuminate\Http\Request;

interface AppointmentServiceInterface
{
    public function all();
    public function find(int|string $id);
    public function create(AppointmentStoreRequest $request);
    public function update(AppointmentUpdateRequest $request);
    public function destroy(Appointment $appointment);
    public function getAppointmentsByPatient(Patient|int|string $patient);
    public function getPackagesByPatient(Patient|int|string $patient);
    public function reschedule(Request $request, int $appointment_id);
    public function cancel(Request $request, int $appointment_id);
    public function rescheduleSessionInCalendarWeek(Request $request, int $appointment_id);
    public function toggleDone(Request $request, int $appointment_id);
    public function calendarAppointments($user);
    public function allAppointmentsOrderBy(string $column, string $direction);
    public function todayAppointments(User $user);
    public function todayAppointmentsInTodayPage($user_id, $date, $orderBy = 'start_time', $direction = 'asc');
    public function allAppointmentsInAllSessionsPage($user_id);
    public function createIndividualAppointments(AppointmentStoreRequest $request);
    public function createAppointments(array $data): bool;
}
