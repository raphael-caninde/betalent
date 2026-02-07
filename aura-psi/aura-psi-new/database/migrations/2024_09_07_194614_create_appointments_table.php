<?php

use App\Enums\Tools\Appointments\AppointmentNotifyStatus;
use App\Enums\Tools\Appointments\{AppointmentRecurrenceEnum, AppointmentStatusEnum};
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class () extends Migration {
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('appointments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained();
            $table->foreignId('patient_id')->constrained()->onDelete('cascade');
            $table->float('value')->nullable();
            $table->date('date');
            $table->string('start_time');
            $table->string('end_time');
            $table->boolean('automatic_reminder')->default(false);
            $table->string('recurrence')->default(AppointmentRecurrenceEnum::WEEKLY);
            $table->dateTime('notify_at')->nullable()->index();
            $table->string('notify_status')->default(AppointmentNotifyStatus::PROCESSING->value);
            $table->string('status')->default(AppointmentStatusEnum::PENDING);
            $table->boolean('confirmed')->default(false);
            $table->timestamp('confirmation_time')->nullable();
            $table->string('confirmation_token')->unique()->nullable()->index();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('appointments');
    }
};
