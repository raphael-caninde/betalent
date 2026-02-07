<?php

use App\Http\Controllers\Tools\NewFinance\{AnalyticsController, SeeMonthController, SendManualPaymentReminder, UpdateSessionPaymentStatusController};
use Illuminate\Support\Facades\Route;

Route::prefix('new-finance')->group(function () {
    Route::get('/{year}/{month}', SeeMonthController::class)->name('tool.finance.see-month');
    Route::get('/analytics', AnalyticsController::class)->name('tool.finance.analytics');

    Route::prefix('calendar_event')->group(function () {
        Route::patch('/{event}/status', UpdateSessionPaymentStatusController::class)->name('tool.new-finance.session.update-status');
        Route::post('/{event}/send-payment-reminder', SendManualPaymentReminder::class)->name('tool.new-finance.session.send-payment-reminder');
    });

});
