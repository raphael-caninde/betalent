<?php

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
        Schema::table('patient_payment_settings', function (Blueprint $table) {
            $table->renameColumn('send_reminder', 'send_billing');
            $table->renameColumn('send_reminder_at', 'send_billing_at');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('patient_payment_settings', function (Blueprint $table) {
            $table->renameColumn('send_billing', 'send_reminder');
            $table->renameColumn('send_billing_at', 'send_reminder_at');
        });
    }
};
