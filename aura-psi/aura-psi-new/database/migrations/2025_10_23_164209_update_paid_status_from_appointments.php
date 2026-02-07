<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        DB::statement("
            UPDATE aura_calendar_events ace
            INNER JOIN appointments a ON
                ace.date = a.date
                AND ace.user_id = a.user_id
                AND ace.patient_id = a.patient_id
            INNER JOIN finances f ON
                f.appointment_id = a.id
            SET
                ace.paid = 1,
                ace.paid_at = f.paid_at
            WHERE
                f.status = 'paid'
                AND ace.created_at < '2025-09-20 00:00:00'
        ");
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('appointments', function (Blueprint $table) {
            //
        });
    }
};
