<?php

declare(strict_types = 1);

namespace App\Services\Patients;

use App\Models\Contact;
use App\Models\Patients\Patient;

interface PatientServiceInterface
{
    public function all();
    public function find(int $id): Patient|null;
    public function update(Patient $patient, array $data): ?Patient;
    public function create(array $data);
    public function destroy(Patient $patient);
    public function createOrUpdatePatientSetting(array $criteria, array $data);
    public function storeContact(Patient $patient, array $data);
    public function updateContact(Contact $contact, array $data);
    public function destroyContact(Contact $contact);
    public function updateInfo(Patient $patient, array $data);
    public function getPatientsWithAppointments();
}
