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
            INNER JOIN patient_payment_settings pps
                ON ace.patient_id = pps.patient_id
            SET ace.value = pps.price
            WHERE ace.patient_id IS NOT NULL
        ");
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('patient_payment_settings', function (Blueprint $table) {
            //
        });
    }
};
