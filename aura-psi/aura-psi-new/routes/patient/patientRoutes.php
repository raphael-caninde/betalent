<?php

use App\Http\Controllers\Patients\PatientAllAppointmentsController;
use App\Http\Controllers\Patients\PatientAllPaymentsController;
use App\Http\Controllers\Patients\PatientController;
use App\Http\Controllers\Patients\PatientImportController;
use App\Http\Controllers\Patients\Settings\UpdateAppointmentController;
use App\Http\Controllers\Patients\Settings\UpdatePaymentController;
use Illuminate\Support\Facades\Route;

Route::prefix('patients')->group(function () {
    Route::get('/', [PatientController::class, 'index'])->name('patients.index');
    Route::get('/create', [PatientController::class, 'create'])->name('patients.create');
    Route::post('/', [PatientController::class, 'store'])->name('patients.store');
    Route::get('/{patient}', [PatientController::class, 'show'])->name('patients.show');

    Route::put('/{patient}', [PatientController::class, 'update'])->name('patients.update');

    Route::delete('/{patient}', [PatientController::class, 'destroy'])->name('patients.destroy');

    Route::post('/{patient}/contact', [PatientController::class, 'storeContact'])->name('patient.contact.store');
    Route::put('/contact/{contact}', [PatientController::class, 'updateContact'])->name('patient.contact.update');
    Route::delete('/contact/{contact}', [PatientController::class, 'destroyContact'])->name('patient.contact.destroy');
    Route::put('/{patient}/updateInfo', [PatientController::class, 'updateInfo'])->name('patient.update.info');

    Route::group(['prefix' => '{patient}/settings'], function () {
        Route::patch('toggle-reminder', [PatientController::class, 'toggleReminder'])->name('patients.settings.toggle-reminder');
        Route::patch('toggle-billing', [PatientController::class, 'toggleBilling'])->name('patients.settings.toggle-billing');
        Route::patch('appointments', UpdateAppointmentController::class)->name('patients.settings.appointments.update');
        Route::patch('payments', UpdatePaymentController::class)->name('patients.settings.payments.update');
    });

    Route::get('/{patient}/appointments', PatientAllAppointmentsController::class)->name('patient.appointments.all');
    Route::get('/{patient}/payments', PatientAllPaymentsController::class)->name('patient.payments.all');
});

Route::prefix('import/patients')->group(function () {
    Route::get('/', [PatientImportController::class, 'index'])->name('patients.import.index');
    Route::post('/', [PatientImportController::class, 'store'])->name('patients.import.store');
});
