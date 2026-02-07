<?php

use App\Http\Controllers\{
    Admin\AdminController,
    AppController,
    BrainStormController,
    DashboardController,
    FrequenciesController,
    LandingPageController,
    PackageController,
    PatientController,
    ProfileController,
    SubscriptionController,
    Tools\AppointmentController,
    Tools\FinanceController,
    UserController
};
use App\Http\Controllers\AlertController;
use App\Http\Controllers\Tools\{DocumentController, GoogleCalendarController, IAController, NotificationController};
use Illuminate\Support\Facades\{Auth, Route};

/*
|--------------------------------------------------------------------------
| Web Routes
|--------------------------------------------------------------------------
|
| Here is where you can register web routes for your application. These
| routes are loaded by the RouteServiceProvider within a group which
| contains the "web" middleware group. Now create something great!
|
*/
Route::redirect('/', '/oi', 301);

Route::view('/offline', 'offline');

Route::get('/teste', function () {
    return view('test');
});

Route::get('/oi', [LandingPageController::class, 'index'])->name('landing-page');
Route::get('/valores', [LandingPageController::class, 'pricing'])->name('pricing');
Route::get('/contato', [LandingPageController::class, 'contact'])->name('contact');
Route::get('/baixe-o-app', [LandingPageController::class, 'downloadApp'])->name('download-app');
Route::get('/privacidade', [LandingPageController::class, 'privacy'])->name('privacy');

Route::put('users/{user}/update', [UserController::class, 'updatePreferences'])->name('users.update');

// ADMIN ROUTES
Route::middleware(['auth', 'admin'])->group(function () {
    Route::get('/admin/feedbacks', [AdminController::class, 'feedbacks'])->name('admin.feedbacks.index');
    Route::get('/admin/feedbacks/{feedback}', [AdminController::class, 'showFeedback'])->name('admin.feedbacks.show');
    Route::patch('/admin/feedbacks/{feedback}/approve', [AdminController::class, 'approveFeedback'])->name('admin.feedbacks.approve');
    Route::patch('/admin/feedbacks/{feedback}/reject', [AdminController::class, 'rejectFeedback'])->name('admin.feedbacks.reject');
    Route::patch('/admin/feedbacks/{feedback}/mark-winner', [AdminController::class, 'markAsWinner'])->name('admin.feedbacks.mark-winner');
    Route::patch('/admin/feedbacks/{feedback}/unmark-winner', [AdminController::class, 'unmarkAsWinner'])->name('admin.feedbacks.unmark-winner');
    Route::patch('/admin/feedbacks/{feedback}/how-to-use', [AdminController::class, 'updateHowToUse'])->name('admin.feedbacks.how-to-use');
    Route::delete('/admin/feedbacks/{feedback}', [AdminController::class, 'deleteFeedback'])->name('admin.feedbacks.destroy');
});

Route::middleware(['auth'])->group(function () {
    Route::post('send/notification/appointment', [DashboardController::class, 'sendNotificationOnOnboarding'])->name('send.onboarding.notification.appointment');
    Route::post('send/notification/finance', [DashboardController::class, 'sendNotificationOnFinance'])->name('send.onboarding.notification.finance');
});

// LEVEL 1 ACCESS (SUPERFICIAL ACCESS)
Route::middleware(['auth'])->group(function () {
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');
    Route::get('/meu-plano', [SubscriptionController::class, 'index'])->name('myapps.index');

    // SUBSCRIPTION CHECKOUT
    Route::post('/subscription-checkout', [SubscriptionController::class, 'checkout'])->name('subscription.checkout');
    Route::post('/subscription/start-trial', [SubscriptionController::class, 'startTrial'])->name('subscription.start-trial');

    // SUBSCRIPTION BILLING PORTAL
    Route::get('/billing-portal', [SubscriptionController::class, 'billingPortal'])->name('subscription.billingPortal');

    // PROFILE ROUTES
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

// LEVEL 2 ACCESS (PLATFORM FULL ACCESS)
Route::middleware(['auth', 'verified', 'subscription.check'])->group(function () {
    
    // USER SETTINGS & PREFERENCES ROUTES
    Route::prefix('users')->group(function () {
        Route::put('/{user}/calendarTheme', [UserController::class, 'updateCalendarTheme'])->name('users.update.calendar_theme');
        Route::put('/{user}/financeSettings', [UserController::class, 'updateFinanceSettings'])->name('users.update.finance_settings');
        Route::put('/{user}/update/payment/ai', [UserController::class, 'updatePaymentWithAi'])->name('users.update.paymentWithAi');
        Route::put('/{user}/update/connect/google/calendar/later', [UserController::class, 'updateConnectGoogleCalendarLater'])->name('users.update.connectGoogleCalendarLater');
    });

    // PATIENT ROUTES
    require __DIR__ . '/patient/patientRoutes.php';

    // TOOL - AGILIDADE - ROUTES
    Route::resource('agilidade', NotificationController::class);

    // TOOL - NOTIFICATION - ROUTES
    Route::resource('notifications', NotificationController::class);
    Route::post('notification/{notification}/preview', [NotificationController::class, 'preview'])->name('notifications.preview');

    Route::get('alerts', [AlertController::class, 'index'])->name('alerts.index');
    Route::put('alerts/{alert}', [AlertController::class, 'read'])->name('alerts.read');
    Route::post('alerts/readAll', [AlertController::class, 'readAll'])->name('alerts.readAll');

    // TOOL - DIGITS - ROUTES
    require __DIR__ . '/new-finance/newFinanceRoutes.php';

    Route::resource('finances', FinanceController::class);
    Route::prefix('finance')->group(function () {
        Route::put('/status/{payment_id}', [FinanceController::class, 'updateStatus'])->name('finances.updateStatus');
        Route::get('/patient/{patient}', [FinanceController::class, 'show'])->name('finances.patient.show');
        Route::get('/patient/{patient}/finances', [FinanceController::class, 'seePatientFinances'])->name('finances.patient.finances');
        Route::put('/update/visibility', [FinanceController::class, 'updateDigitsValuesVisibility'])->name('finances.changeVisibility');
        Route::post('/notify', [FinanceController::class, 'notify'])->name('finances.notify');
        Route::get('/digits/month/{month}-{year}', [FinanceController::class, 'seeMonthPayments'])->name('finances.seeMonthPayments');
        Route::get('/digits/history', [FinanceController::class, 'paymentHistory'])->name('digits.history');
        Route::get('/digits/future', [FinanceController::class, 'seeAllFuturePayments'])->name('digits.future.all');
        Route::put('/update/payment', [FinanceController::class, 'updatePayment'])->name('finance.updatePayment');
        Route::delete('/delete/payment/{payment}', [FinanceController::class, 'destroyPayment'])->name('finance.destroyPayment');
        Route::post('/generate-payment', [FinanceController::class, 'generatePayment'])->name('finance.generatePayment');
    });

    // AURA CALENDAR
    require __DIR__ . '/aura-calendar/eventsRoute.php';

    // TOOL - APPOINTMENT - ROUTES
    Route::resource('sessions', AppointmentController::class);
    Route::prefix('session')->group(function () {
        Route::get('/sessions/create/manually', [AppointmentController::class, 'createManually'])->name('sessions.create.manually');
        Route::get('/session/create/{patient}', [AppointmentController::class, 'createWithPatient'])->name('patients.sessions.create');
        Route::get('/sessions/patient/{patient}', [AppointmentController::class, 'sessionsByPatient'])->name('patients.sessions');
        Route::post('sessions/notify/{appointment}', [AppointmentController::class, 'notify'])->name('sessions.notify');
        Route::get('/sessions-today', [AppointmentController::class, 'appointmentsToday'])->name('sessions.today');
        Route::get('/sessions-all', [AppointmentController::class, 'allAppointments'])->name('sessions.all');
        Route::get('/sessions/{year}/{month}', [AppointmentController::class, 'seeMonthAppointments'])->name('sessions.byMonth');
        Route::put('/sessions/{session}/reschedule', [AppointmentController::class, 'reschedule'])->name('sessions.reschedule');
        Route::put('/sessions/{session}/cancel', [AppointmentController::class, 'cancel'])->name('sessions.cancel');
        Route::put('/sessions/{session}/reschedule-in-calendar-week', [AppointmentController::class, 'rescheduleSessionInCalendarWeek'])->name('sessions.reschedule.calendar.week');
        Route::put('/sessions/{session}/toggleDone', [AppointmentController::class, 'toggleDone'])->name('sessions.toggleDone');
        Route::post('/sessions/bulk-destroy', [AppointmentController::class, 'bulkDestroy'])->name('sessions.bulkDestroy');
    });

    // TOOL - APPOINTMENTS - PACKAGES - ROUTES
    Route::get('package/{package}', [PackageController::class, 'index'])->name('package.show');
    Route::get('package/{package}/finance', [PackageController::class, 'finance'])->name('package.show.finance');
    Route::put('package/{package}/paid', [PackageController::class, 'paid'])->name('package.paid');
    Route::post('package/{package}/notify', [PackageController::class, 'notify'])->name('package.notify');
    Route::delete('package/{package}/destroy', [PackageController::class, 'destroy'])->name('package.destroy');
    Route::post('package/{package}/add-session', [PackageController::class, 'addSession'])->name('package.addSession');
    Route::put('package/{package}/update-payment-date', [PackageController::class, 'updatePaymentDate'])->name('package.updatePaymentDate');

    // FREQUENCIES ROUTES
    Route::put('frequencies', [FrequenciesController::class, 'update'])->name('frequencies.update');

    // AURA DRIVE
    require __DIR__ . '/drive/driveRoutes.php';

    // TOOL - DOCUMENTOS - ROUTES
    Route::get('/documentos/protected', [DocumentController::class, 'protectDocument'])->name('documents.protect');
    Route::post('/documentos/protected', [DocumentController::class, 'enableDocumentProtection'])->name('documents.enable.protect');
    Route::post('/documentos/verify-access', [DocumentController::class, 'verifyDocumentAccess'])->name('documents.verify.access');
    Route::put('/documentos/password/reset/{user}', [DocumentController::class, 'resetPassword'])->name('documents.reset.password');
    Route::get('/documentos/password/update', [DocumentController::class, 'updatePasswordView'])->name('documents.update.password.view');
    Route::put('/documentos/update-access-password/{user}', [DocumentController::class, 'updateAccessPassword'])->name('documents.update.accessPassword');

    Route::prefix('/documentos')->middleware('drive.access')->group(function () {
        Route::get('/', [DocumentController::class, 'index'])->name('documents.index');
        Route::post('/download', [DocumentController::class, 'download'])->name('documents.download');

        // APPOINTMENT NOTE - ROUTES
        Route::prefix('/anotacao')->group(function () {
            Route::get('/criar', [DocumentController::class, 'createAppointmentNote'])->name('documents.create.appointmentNote');
            Route::post('/salvar', [DocumentController::class, 'storeAppointmentNote'])->name('documents.store.appointmentNote');
            Route::get('/{appointment_note}', [DocumentController::class, 'showAppointmentNote'])->name('documents.show.appointmentNote');
            Route::get('/{appointment_note}/editar', [DocumentController::class, 'editAppointmentNote'])->name('documents.edit.appointmentNote');
            Route::put('/{appointment_note}/editar', [DocumentController::class, 'updateAppointmentNote'])->name('documents.update.appointmentNote');
            Route::delete('/{appointment_note}/delete', [DocumentController::class, 'destroyAppointmentNote'])->name('documents.destroy.appointmentNote');
        });

        // PRONTUARIO WITH AI - ROUTES
        Route::prefix('/prontuario')->group(function () {
            Route::get('/criar/com-ai', [DocumentController::class, 'createProntuarioWithAi'])->name('documents.create.prontuariowithAi');
            Route::post('/gerar/com-ai', [DocumentController::class, 'generateProntuarioWithAi'])->name('documents.generate.prontuariowithAi');
            Route::get('/{prontuario}', [DocumentController::class, 'showGeneratedProntuarioWithAi'])->name('documents.show.prontuarioGeneratedWithAi');
            Route::get('/{prontuario}/ver', [DocumentController::class, 'seeProntuario'])->name('documents.show.prontuario');
            Route::get('/{prontuario}/editar', [DocumentController::class, 'editProntuario'])->name('documents.edit.prontuario');
            Route::put('/{prontuario}/atualizar', [DocumentController::class, 'updateProntuario'])->name('documents.update.prontuario');
            Route::delete('/{prontuario}/deletar', [DocumentController::class, 'deleteProntuario'])->name('documents.destroy.prontuario');
        });
    });

    // TOOL - GOOGLE CALENDAR - ROUTES
    Route::get('/auth/google/calendar/redirect', [GoogleCalendarController::class, 'redirect'])->name('google.calendar.redirect');
    Route::get('/auth/google/calendar/callback', [GoogleCalendarController::class, 'callback'])->name('google.calendar.callback');
    Route::get('/google/calendar/events', [GoogleCalendarController::class, 'getCalendarEvents'])->name('google.calendar.events');
    Route::get('/google/calendar/create-event', [GoogleCalendarController::class, 'createEvent'])->name('google.calendar.createEvent');
    Route::get('/google/calendar/delete-event/{eventId}', [GoogleCalendarController::class, 'deleteEvent'])->name('google.calendar.deleteEvent');

    Route::get('create/with-ai', [IAController::class, 'createWithAi'])->name('create.withAi');
    Route::post('create/with-ai', [IAController::class, 'generateAppointmentData'])->name('generate.withAi');
    Route::post('cancel/review', [IAController::class, 'cancelReview'])->name('cancel.review');

    Route::get('brain-storm', [BrainStormController::class, 'index'])->name('brainstorm.index');
    Route::post('brain-storm', [BrainStormController::class, 'storeFeedbackAndSuggestion'])->name('brainstorm.FeedbackAndSuggestion');
    Route::post('brain-storm/vote/{ideaId}', [BrainStormController::class, 'voteIdea'])->name('brainstorm.voteIdea');
});

//Route::post('/webhook', [AssasWebhookController::class, 'handle']);
//Route::post('/evo-webhook', [EvolutionWebHookController::class, 'handle']);

// Moved to auth.php or create a LogoutController if needed
// Route::get('destroy', [LogoutController::class, 'destroy']);

require __DIR__ . '/auth.php';
