<?php

use App\Http\Controllers\Api\{AdminController, ZapiWebhookController, DddController};
use App\Http\Controllers\WebhookController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

// If needed, create UserController with a method to return authenticated user
// Route::get('/user', [UserController::class, 'show'])->middleware('auth:sanctum');

Route::post('/zapi-webhook/{token}', [ZapiWebhookController::class, 'handleReceivedMessage'])->middleware('verifyWebhookToken');

Route::get('/growth-percentage', [AdminController::class, 'growthPercentage'])->name('admin.growth-percentage');

/*
|--------------------------------------------------------------------------
| Webhooks Routes
|--------------------------------------------------------------------------
*/

Route::post('webhooks/google-calendar', [WebhookController::class, 'googleCalendarWebhook'])->name('webhooks.google-calendar');

require __DIR__ . '/whatsapp/whatsappRoutes.php';

Route::middleware('throttle:ddd')->get('/ddd', DddController::class)->name('api.ddd');