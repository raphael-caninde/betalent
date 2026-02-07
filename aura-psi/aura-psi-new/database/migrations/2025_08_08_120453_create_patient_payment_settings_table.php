<?php

use App\Enums\Patients\Settings\Payment\RecurrenceCycle;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('patient_payment_settings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('patient_id')->nullable()->constrained()->onDelete('cascade');
            $table->string('recurrence');
            $table->string('recurrence_cycle')->nullable();
            $table->string('recurrence_duration')->nullable();
            $table->string('price');
            $table->boolean('send_reminder');
            $table->string('send_reminder_at');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('patient_payment_settings');
    }
};
