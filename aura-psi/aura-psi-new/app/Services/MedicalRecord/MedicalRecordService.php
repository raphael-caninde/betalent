<?php

namespace App\Services\MedicalRecord;

use App\Models\{AppointmentNote, MedicalRecord};
use Illuminate\Http\Request;
use Illuminate\Support\Facades\{Auth, Crypt, DB};

class MedicalRecordService implements MedicalRecordServiceInterface
{
    public function getAllMedicalRecords()
    {
        return MedicalRecord::where('user_id', Auth::user()->id)->get();
    }

    public function getAllMedicalRecordsWithPatients()
    {
        return MedicalRecord::with('patient')->where('user_id', Auth::user()->id)->get();
    }

    public function getAllMedicalRecordsWithPatientsAndAppointments()
    {
        return MedicalRecord::with('patient', 'appointment')->where('user_id', Auth::user()->id)->get();
    }

    public function getMedicalRecordById(int $id)
    {
        return MedicalRecord::with('patient')->where('user_id', Auth::user()->id)->findOrFail($id);
    }

    public function getAMedicalRecordByIdWithAppointment(int $id)
    {
        return MedicalRecord::with('patient', 'appointment')->where('user_id', Auth::user()->id)->findOrFail($id);
    }

    public function createMedicalRecord(Request $request)
    {
        $validateData = $request->validate([
            'patient_id'     => 'required',
            'appointment_id' => 'required',
            'title'          => 'required',
            'note_content'   => 'required',
        ]);

        $validateData['user_id']        = Auth::user()->id;
        $validateData['patient_id']     = $request->patient_id;
        $validateData['appointment_id'] = $request->appointment_id;
        $validateData['title']          = $request->title;
        $validateData['note_content']   = $request->note_content;

        //deve criptografar o conteúdo da nota ao inserir no banco de dados e descriptografa na model ao exibir.
        $validateData['note_content'] = Crypt::encryptString($validateData['note_content']);

        return MedicalRecord::create($validateData);
    }

    public function updateMedicalRecord(int $id, array $data)
    {
        DB::beginTransaction();

        try {
            $user_id    = Auth::user()->id;
            $prontuario = MedicalRecord::where('user_id', $user_id)->where('id', $id)->first();

            if ($prontuario) {
                $new_content          = $data['note_content'];
                $data['note_content'] = Crypt::encryptString($new_content);
                $prontuario->update($data);
            }

            DB::commit();
        } catch (\Exception $e) {
            DB::rollBack();

            throw $e;
        }

        return $prontuario;
    }

    public function deleteMedicalRecord(int $id)
    {
        $record = MedicalRecord::where('user_id', Auth::user()->id)->where('id', $id)->first();

        if ($record) {
            return $record->delete();
        }

        return null;
    }

    public function generateProntuarioWithAi(Request $request)
    {
        $notes = $request->validate([
            'note' => 'required',
        ], [
            'note.required' => 'Selecione uma anotação',
        ]);

        $noteId      = $notes['note']['id'];
        $note        = $notes['note']['note_content'];
        $patient     = $notes['note']['patient'];
        $appointment = $notes['note']['appointment'];

        // Despachar o job em vez de processar diretamente
        \App\Jobs\GenerateProntuarioJob::dispatch(
            Auth::user()->id,
            $noteId,
            $note,
            $patient,
            $appointment
        );
    }

    // APPOINTMENT NOTE
    public function getAllAppointmentNotes()
    {
        $user_id = Auth::user()->id;

        return AppointmentNote::where('user_id', $user_id)->get();
    }

    public function getAllAppointmentNotesWithPatients()
    {
        $user_id = Auth::user()->id;

        return AppointmentNote::with('patient')
            ->where('user_id', $user_id)
            ->get();
    }

    public function getAllAppointmentNotesWithPatientsAndAppointments()
    {
        $user_id = Auth::user()->id;

        return AppointmentNote::with('patient', 'appointment')
            ->where('user_id', $user_id)
            ->get();
    }

    public function getAppointmentNoteById(int $id)
    {
        $user_id = Auth::user()->id;

        return AppointmentNote::with('patient')
            ->where('user_id', $user_id)
            ->findOrFail($id);
    }

    public function createAppointmentNote(Request $request)
    {
        $validateData = $request->validate([
            'patient_id'     => 'required',
            'appointment_id' => 'required',
        ]);

        $validateData['user_id']        = Auth::user()->id;
        $validateData['patient_id']     = $request->patient_id;
        $validateData['appointment_id'] = $request->appointment_id;
        $validateData['title']          = $request->title;
        $validateData['note_content']   = $request->note_content;

        $validateData['note_content'] = Crypt::encryptString($validateData['note_content']);

        return AppointmentNote::create($validateData);
    }

    public function updateAppointmentNote(int $id, array $data)
    {

        $record = AppointmentNote::findOrFail($id);

        $data['note_content'] = Crypt::encryptString($data['note_content']);
        $record->update($data);
    }

    public function deleteAppointmentNote(int $id)
    {
        $record = AppointmentNote::findOrFail($id);
        $record->delete();
    }

}
