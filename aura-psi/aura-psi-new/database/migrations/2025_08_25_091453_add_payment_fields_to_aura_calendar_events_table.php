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
            $table->boolean('paid')->default(false)->after('meet_url');
            $table->timestamp('paid_at')->nullable()->after('paid');
            $table->string('payment_hash')->nullable()->after('paid_at');
            $table->string('payment_group_hash')->nullable()->after('payment_hash');
            $table->string('payment_proof_url')->nullable()->after('payment_group_hash');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('aura_calendar_events', function (Blueprint $table) {
            $table->dropColumn(['paid', 'paid_at', 'payment_hash', 'payment_group_hash', 'payment_proof_url']);
        });
    }
};
