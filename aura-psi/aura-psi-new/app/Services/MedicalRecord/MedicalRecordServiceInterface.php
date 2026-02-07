<?php

namespace App\Services\MedicalRecord;

use Illuminate\Http\Request;

interface MedicalRecordServiceInterface
{
    //PRONTUARIO
    public function getAllMedicalRecords();

    public function getAllMedicalRecordsWithPatients();

    public function getAllMedicalRecordsWithPatientsAndAppointments();

    public function getMedicalRecordById(int $id);

    public function getAMedicalRecordByIdWithAppointment(int $id);

    public function createMedicalRecord(Request $data);

    public function updateMedicalRecord(int $id, array $data);

    public function deleteMedicalRecord(int $id);

    public function generateProntuarioWithAi(Request $request);

    // APPOINTMENT NOTE
    public function getAllAppointmentNotes();

    public function getAllAppointmentNotesWithPatients();

    public function getAllAppointmentNotesWithPatientsAndAppointments();

    public function getAppointmentNoteById(int $id);

    public function createAppointmentNote(Request $data);

    public function updateAppointmentNote(int $id, array $data);

    public function deleteAppointmentNote(int $id);

}
