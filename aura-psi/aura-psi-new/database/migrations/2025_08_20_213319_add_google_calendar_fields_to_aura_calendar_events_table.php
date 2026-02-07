<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class () extends Migration {
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('aura_calendar_events', function (Blueprint $table) {
            $table->string('event_id')->nullable()->after('sync_google_calendar');
            $table->string('event_link')->nullable()->after('event_id');
            $table->string('meet_url')->nullable()->after('event_link');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('aura_calendar_events', function (Blueprint $table) {
            $table->dropColumn(['event_id', 'event_link', 'meet_url']);
        });
    }
};
