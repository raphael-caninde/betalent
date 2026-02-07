<?php

use App\Http\Controllers\AgencyController;
use App\Http\Controllers\AboutController;
use App\Http\Controllers\AvailabilitieController;
use App\Http\Controllers\BrokerController;
use App\Http\Controllers\BrokerDashboardController;
use App\Http\Controllers\BrokerEmployeeController;
use App\Http\Controllers\BrokerLoginController;
use App\Http\Controllers\ConstructionCompanyStoreController;
use App\Http\Controllers\InstallmentSimulatorController;
use App\Http\Controllers\ShowEnterpriseController;
use App\Http\Controllers\ShowPropertiesController;
use App\Http\Controllers\SimulatorStoreController;
use App\Http\Middleware\CheckEnterpriseMiddleware;
use App\Http\Middleware\CheckSimulationMiddleware;
use App\Livewire\ExternalSimulatorComponent;
use App\Livewire\InternalSimulatorComponent;
use App\Livewire\SimulatorComplementComponent;
use App\Livewire\SimulatorDetailsComponent;
use App\Livewire\SimulatorDetailsSellerComponent;
use App\Livewire\SimulatorInformationComponent;
use App\Livewire\SimulatorInformationSellerComponent;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\ClientStoreController;
use App\Http\Controllers\ConstructionCompanyController;
use App\Http\Controllers\EnterpriseController;
use App\Http\Controllers\MediaController;
use App\Http\Controllers\PasswordResetController;
use App\Http\Controllers\ShowEnterpriseDetailsController;
use App\Http\Controllers\PropertyController;

Route::get('/', HomeController::class)->name('site');

Route::get('/properties', [PropertyController::class, 'index'])->name('site.properties');

Route::post('simulator', SimulatorStoreController::class)->name('simulator.store');

Route::post('client-store', ClientStoreController::class)->name('client.store');

Route::get('/construtora', ConstructionCompanyController::class)->name('construction-company');

Route::post('construction-company', ConstructionCompanyStoreController::class)->name('construction-company.store');

Route::get('empreendimento/{enterprise_slug}', ShowEnterpriseController::class)->name('enterprise.show');

Route::get('imovel/{property_slug}', ShowPropertiesController::class)->name('property.show');

Route::get('sobre', AboutController::class)->name('site.about');

Route::get('agenciamento', AgencyController::class)->name('site.agency');

Route::group(['prefix' => 'parceiro'], function() {
    Route::get('/login', [BrokerLoginController::class, 'create'])->name('site.broker.login.create');
    Route::post('/login', [BrokerLoginController::class, 'login'])->name('site.broker-login');
    Route::post('/logout', [BrokerLoginController::class, 'logout'])->name('site.broker-logout');

    Route::get('/forgot-password', [PasswordResetController::class, 'showForgotPasswordForm'])->name('password.request');
    Route::post('/forgot-password', [PasswordResetController::class, 'sendResetToken'])->name('password.email');

    Route::get('/verify-token', [PasswordResetController::class, 'showVerifyTokenForm'])->name('password.verify-token');
    Route::post('/verify-token', [PasswordResetController::class, 'verifyToken'])->name('password.verify');

    Route::get('/reset-password', [PasswordResetController::class, 'showResetForm'])->name('password.reset');
    Route::post('/reset-password', [PasswordResetController::class, 'resetPassword'])->name('password.update');

    Route::get('/cadastro', [BrokerController::class, 'create'])->name('site.broker-register');
    Route::post('/cadastro', [BrokerController::class, 'store'])->name('site.broker-register.store');

    Route::post('/check-email', [BrokerController::class, 'checkEmail'])->name('broker.check-email');

    Route::middleware(['broker.auth'])->group(function () {
        Route::get('/dashboard', [BrokerDashboardController::class, 'create'])->name('site.broker-panel');

        Route::post('/dashboard/imagem', [BrokerDashboardController::class, 'store'])->name('site.broker-dashboard.store');

        Route::post('/dashboard/trocar-senha', [BrokerDashboardController::class, 'changePassword'])->name('site.change-password');

        Route::get('/novo-agenciamento', [PropertyController::class, 'create'])->name('site.property-create');
        Route::post('/novo-agenciamento', [PropertyController::class, 'store'])->name('site.property-create.store');

        Route::get('/editar-agenciamento/{property}', [PropertyController::class, 'edit'])->name('site.property-edit');
        Route::post('/editar-agenciamento/{property}', [PropertyController::class, 'update'])->name('site.property-update');

        Route::delete('/deletar-media/{property}/{media}', [MediaController::class, 'destroy'])->name('site.media-delete');

        Route::delete('/deletar-agenciamento/{property}', [PropertyController::class, 'destroy'])->name('site.property-delete');

        Route::get('/novo-parceiro', [BrokerEmployeeController::class, 'create'])->name('site.broker-create');
        Route::post('/novo-parceiro', [BrokerEmployeeController::class, 'store'])->name('site.broker-create.store');

        Route::get('/editar-parceiro/{id}', [BrokerEmployeeController::class, 'edit'])->name('site.broker-edit');
        Route::put('/editar-parceiro/{id}', [BrokerEmployeeController::class, 'update'])->name('site.broker-edit.update');

        Route::delete('/remover-parceiro/{id}', [BrokerEmployeeController::class, 'destroy'])->name('site.broker-delete');

        Route::get('/empreendimento/criar', [EnterpriseController::class, 'create'])->name('site.enterprise-create.index');
        Route::post('/empreendimento/criar', [EnterpriseController::class, 'store'])->name('site.enterprise-create.store');
    });
});

Route::group(['prefix' => 'simulador'], function () {
    Route::get('/', ExternalSimulatorComponent::class)->name('simulator');
    Route::middleware(CheckSimulationMiddleware::class)->group(function () {
        Route::get('/c/{slug}', [InstallmentSimulatorController::class, 'client'])->name('simulator.client.slug');
        Route::get('/c/{slug}/informacoes', SimulatorInformationComponent::class)->name('simulator.client.information');
        Route::get('/c/{slug}/detalhes', SimulatorDetailsComponent::class)->name('simulator.client.details');
    });
});

Route::group(['prefix' => 'simulador/interno'], function () {
    Route::get('/', InternalSimulatorComponent::class)->name('simulator.internal');
    Route::middleware(CheckSimulationMiddleware::class)->group(function () {
        Route::get('/s/{slug}', [InstallmentSimulatorController::class, 'client'])->name('simulator.seller.slug');
        Route::get('/s/{slug}/complemento', SimulatorComplementComponent::class)->name('simulator.seller.complement');
        Route::get('/s/{slug}/informacoes', SimulatorInformationSellerComponent::class)->name('simulator.seller.information');
        Route::get('/s/{slug}/detalhes', SimulatorDetailsSellerComponent::class)->name('simulator.seller.details');
    });
});

Route::group(['prefix' => 'disponibilidades'], function () {
    Route::get('detalhes/{city_slug}-{state_slug}/{enterprise_slug}', ShowEnterpriseDetailsController::class)->name('enterprise-details.show');
    Route::get('{search?}/{city?}', AvailabilitieController::class)->name('availabilities');
});
