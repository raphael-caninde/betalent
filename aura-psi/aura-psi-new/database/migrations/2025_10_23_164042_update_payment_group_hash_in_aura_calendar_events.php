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
            UPDATE aura_calendar_events
            SET payment_group_hash = CONCAT('pkg_monthly_', patient_id, '_', YEAR(date), '-', LPAD(MONTH(date), 2, '0'))
            WHERE type = 'package'
            AND created_at < '2025-09-20'
        ");
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {

    }
};
