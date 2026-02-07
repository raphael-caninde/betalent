<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Features\Whatsapp\WhatsappWebhookController;

// Match get and post
Route::get('/webhook/whatsapp/{token}', [WhatsappWebhookController::class, 'verify'])->middleware('verifyWebhookToken');
Route::post('/webhook/whatsapp/{token}', [WhatsappWebhookController::class, 'receive'])->middleware('verifyWebhookToken');