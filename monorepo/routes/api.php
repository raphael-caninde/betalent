<?php

use App\Http\Controllers\Api\VerifyPaymentController;
use App\Http\Controllers\Api\VerifyTransferController;
use App\Http\Controllers\RDStation\CallbackController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider within a group which
| is assigned the "api" middleware group. Enjoy building your API!
|
*/

Route::middleware('auth:sanctum')->get('/user', function (Request $request) {
    return $request->user();
});

Route::get('health-check', function () {
    return response()->json('api is health');
})->name('health-check');

Route::group([ 'prefix' => 'wh', 'middleware' => 'gateway.callback.asaas.token' ], function () {
    Route::post('verify-payment/asaas/57ms06OZW41GxX8x', [ VerifyPaymentController::class, '__invoke' ])
        ->name('verify-payment');

    Route::post('verify-transfer/asaas/43765f4h43u4d35469', [ VerifyTransferController::class, '__invoke' ])
        ->name('verify-transfer');
});

Route::group([ 'prefix' => 'rs'], function () {
    Route::post('callback', [ CallbackController::class, '__invoke' ])
        ->name('rd-callback');
});
