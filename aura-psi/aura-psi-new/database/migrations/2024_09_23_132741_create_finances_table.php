<?php

use App\Enums\Tools\Appointments\AppointmentRecurrenceEnum;
use App\Enums\Tools\Finance\{ToolFinancePaymentRecurrence, ToolFinanceStatusEnum, ToolFinanceTypeEnum};
use App\Enums\Tools\Notifications\ToolNotificationStatusEnum;

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class () extends Migration {
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('finances', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->foreignId('patient_id')->constrained()->onDelete('cascade');
            $table->foreignId('appointment_id')->constrained()->onDelete('cascade');
            $table->date('date');
            $table->date('paid_at')->nullable();
            $table->string('description')->nullable();
            $table->float('value');
            $table->boolean('automatic_reminder')->default(true);
            $table->string('recurrence')->default(AppointmentRecurrenceEnum::WEEKLY);
            $table->string('payment_recurrence')->default(ToolFinancePaymentRecurrence::APPOINTMENT->value);
            $table->dateTime('notify_payment_at')->nullable()->index();
            $table->string('notify_status')->default(ToolNotificationStatusEnum::PENDING->value);
            $table->string('type')->default(ToolFinanceTypeEnum::INDIVIDUAL->value);
            $table->string('status')->default(ToolFinanceStatusEnum::PENDING->value);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('finances');
    }
};
