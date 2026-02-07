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
        Schema::table('aura_calendar_events', function (Blueprint $table) {
            $table->timestamp('reminder_sent_at')->nullable()->after('send_reminder_at');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('aura_calendar_events', function (Blueprint $table) {
            $table->dropColumn('reminder_sent_at');
        });
    }
};
