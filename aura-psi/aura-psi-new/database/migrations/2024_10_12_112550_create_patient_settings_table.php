<?php

use App\Enums\Tools\Appointments\AppointmentRecurrenceEnum;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class () extends Migration {
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('patient_settings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('patient_id')->nullable()->constrained()->onDelete('cascade');
            $table->string('recurrence')->default(AppointmentRecurrenceEnum::WEEKLY);
            $table->float('value')->nullable();
            $table->string('appointment_start');
            $table->string('appointment_end');
            $table->boolean('automatic_reminder')->default(false);
            $table->boolean('automatic_billing')->default(false);
            $table->boolean('synchronize_with_finance')->default(false);
            $table->string('billing_type')->nullable();
            $table->string('billing_at')->nullable();
            $table->boolean('filled')->default(false);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('patient_settings');
    }
};
