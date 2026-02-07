<?php

use App\Http\Controllers\Tools\AuraCalendar\Events\IndexEventController;
use App\Http\Controllers\Tools\AuraCalendar\Events\AllEventsController;
use App\Http\Controllers\Tools\AuraCalendar\Events\MonthEventsController;
use App\Http\Controllers\Tools\AuraCalendar\Events\Multiple\{DeleteEventsController, StoreMultipleEventsController, ToggleEventStatusController, UpdateEventsController};
use App\Http\Controllers\Tools\AuraCalendar\Events\Single\{StoreSingleEventController, UpdateEventController};
use Illuminate\Support\Facades\Route;

Route::prefix('calendar')->group(function () {
    Route::get('/', IndexEventController::class)->name('tool.calendar.index');
    Route::get('/events/all', AllEventsController::class)->name('tool.calendar.events.all');
    Route::get('/events/month/{year}/{month}', MonthEventsController::class)->name('tool.calendar.events.month');

    Route::prefix('single-events')->group(function () {
        Route::post('/store', StoreSingleEventController::class)->name('tool.calendar.events.store.single');
        Route::put('/update/{event}', UpdateEventController::class)->name('tool.calendar.events.update.single');
    });

    Route::put('/toggle-status/{event}', ToggleEventStatusController::class)->name('tool.calendar.events.toggle-status');
    
    Route::prefix('multiple-events')->group(function () {
        Route::post('/store', StoreMultipleEventsController::class)->name('tool.calendar.events.store.multiple');
        Route::put('/update/{event}', UpdateEventsController::class)->name('tool.calendar.events.update.multiple');
        Route::post('/delete', DeleteEventsController::class)->name('tool.calendar.events.destroy.multiple');
    });
});
